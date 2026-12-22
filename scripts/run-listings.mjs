/**
 * Compiles and runs the code panel's listings, in every language there is a
 * toolchain for, and compares what each program prints with what it must.
 *
 *   npm run listings                  every level
 *   npm run listings -- mergesort bfs only these
 *
 * Needs, on the PATH or in JAVA, PYTHON and CXX: a Java 21+ runtime that has
 * the jdk.compiler module, Python 3.10+, a C++20 GCC with gcov, and Node 22.18+
 * for the JavaScript. A language without its toolchain is reported as not run.
 *
 * For Python and C++ it also lists steps whose line never ran, by line counts:
 * a hint that a step is mapped to the wrong line, or that no sample reaches it.
 */

import { execFile } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { cpus, tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { createServer } from 'vite';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const TOOL = { java: process.env.JAVA ?? 'java', python: process.env.PYTHON ?? 'python', cxx: process.env.CXX ?? 'g++', gcov: process.env.GCOV ?? 'gcov' };
const LANGUAGES = ['js', 'java', 'python', 'cpp'];

function sh(command, args, cwd) {
  return new Promise((done) => {
    execFile(command, args, { cwd, timeout: 60_000, maxBuffer: 1 << 26, windowsHide: true }, (error, stdout, stderr) =>
      done({ ok: error === null, stdout: String(stdout), stderr: String(stderr) || (error?.message ?? '') }),
    );
  });
}

/** Counts how often each line of main.py runs, without changing what it prints. */
const PY_COUNT = `import json, runpy, sys
counts = {}
def tick(frame, event, arg):
    if frame.f_code.co_filename.endswith('main.py'):
        if event in ('line', 'call'):
            counts[frame.f_lineno] = counts.get(frame.f_lineno, 0) + 1
        return tick
sys.settrace(tick)
try:
    runpy.run_path('main.py', run_name='__main__')
finally:
    sys.settrace(None)
    json.dump(counts, open('counts.json', 'w'))
`;

/** Runs one program in its own directory; resolves to what it printed and, where counted, the lines that ran. */
async function execute(language, source, dir) {
  if (language === 'js') {
    writeFileSync(join(dir, 'main.ts'), source);
    return sh(process.execPath, ['--disable-warning=ExperimentalWarning', 'main.ts'], dir);
  }
  if (language === 'java') {
    writeFileSync(join(dir, 'Main.java'), source);
    return sh(TOOL.java, ['Main.java'], dir);
  }
  if (language === 'python') {
    writeFileSync(join(dir, 'main.py'), source);
    writeFileSync(join(dir, 'count.py'), PY_COUNT);
    const result = await sh(TOOL.python, ['count.py'], dir);
    if (!result.ok) return result;
    const counts = JSON.parse(readFileSync(join(dir, 'counts.json'), 'utf8'));
    return { ...result, ran: new Set(Object.keys(counts).map(Number)) };
  }
  writeFileSync(join(dir, 'main.cpp'), source);
  const built = await sh(TOOL.cxx, ['-std=c++20', '-Wall', '-Wextra', '-Werror', '-O0', '--coverage', 'main.cpp', '-o', 'main.exe'], dir);
  if (!built.ok) return built;
  const result = await sh(join(dir, 'main.exe'), [], dir);
  if (!result.ok) return result;
  const gcda = readdirSync(dir).find((name) => name.endsWith('.gcda'));
  const report = gcda === undefined ? { ok: false, stdout: '' } : await sh(TOOL.gcov, ['-t', gcda], dir);
  if (!report.ok) return result;
  const ran = new Set();
  for (const line of report.stdout.split('\n')) {
    const match = /^\s*(\d+)\*?:\s*(\d+):/.exec(line);
    if (match !== null) ran.add(Number(match[2]));
  }
  return { ...result, ran };
}

async function pool(jobs, limit) {
  const queue = [...jobs];
  await Promise.all(Array.from({ length: limit }, async () => {
    for (let job = queue.shift(); job !== undefined; job = queue.shift()) await job();
  }));
}

const only = process.argv.slice(2);
const vite = await createServer({ root: ROOT, configFile: false, logLevel: 'error', server: { middlewareMode: true, watch: null, ws: false, hmr: false }, appType: 'custom', optimizeDeps: { noDiscovery: true } });
const work = mkdtempSync(join(tmpdir(), 'treewidth-listings-'));
let failed = 0;
try {
  const available = new Set(['js']);
  const probe = [['java', TOOL.java, ['--list-modules'], /jdk\.compiler/], ['python', TOOL.python, ['--version'], /Python 3/], ['cpp', TOOL.cxx, ['--version'], /./]];
  await Promise.all(probe.map(async ([language, tool, args, sign]) => {
    const result = await sh(tool, args);
    if (result.ok && sign.test(result.stdout)) available.add(language);
  }));

  const { listAlgorithms } = await vite.ssrLoadModule('/src/algorithms/index.ts');
  const files = readdirSync(join(ROOT, 'src/algorithms'), { recursive: true }).map((path) => String(path).replaceAll('\\', '/')).filter((path) => path.endsWith('.run.ts'));
  const rows = [];
  const jobs = [];
  for (const path of files.sort()) {
    const id = path.replace(/^.*\/|\.run\.ts$/g, '');
    if (only.length > 0 && !only.includes(id)) continue;
    const algorithm = listAlgorithms().find((candidate) => candidate.meta.id === id);
    if (algorithm === undefined) throw new Error(`${path}: no level is called ${id}`);
    const { run } = await vite.ssrLoadModule(`/src/algorithms/${path}`);
    const { listings } = await vite.ssrLoadModule(`/src/algorithms/${path.replace('.run.ts', '.ts')}`);
    const row = { id };
    rows.push(row);
    for (const language of LANGUAGES) {
      const own = language === 'js' ? { code: algorithm.codeLines.join('\n'), stepLines: algorithm.meta.stepLines } : listings[language];
      if (own === undefined) { row[language] = 'skipped'; continue; }
      if (!available.has(language)) { row[language] = 'not run'; continue; }
      jobs.push(async () => {
        const dir = mkdtempSync(join(work, `${id}-${language}-`));
        const source = run[language](own.code);
        const at = source.indexOf(own.code);
        if (at < 0) { row[language] = 'FAIL'; failed += 1; console.error(`${id} ${language}: the program does not contain the listing as written`); return; }
        const result = await execute(language, source, dir);
        const printed = result.stdout.replaceAll('\r\n', '\n').replace(/\n$/, '');
        if (!result.ok || printed !== run.expected.join('\n')) {
          row[language] = 'FAIL';
          failed += 1;
          const got = printed.split('\n');
          const first = run.expected.findIndex((line, i) => line !== got[i]);
          console.error(`${id} ${language}: ${result.ok ? `line ${first + 1} should be ${JSON.stringify(run.expected[first])}, got ${JSON.stringify(got[first])}; ${run.expected.length} lines expected, ${got.length} printed` : result.stderr.slice(0, 3000)}`);
          return;
        }
        row[language] = 'ok';
        if (result.ran !== undefined) {
          const before = source.slice(0, at).split('\n').length - 1;
          const never = Object.entries(own.stepLines).filter(([, line]) => !result.ran.has(line + before)).map(([step]) => step);
          if (never.length > 0) (row.never ??= []).push(`${language}: ${never.join(' ')}`);
        }
      });
    }
  }
  await pool(jobs, Math.max(2, Math.min(6, Math.floor(cpus().length / 2))));
  for (const row of rows) console.log(`${row.id.padEnd(18)} ${LANGUAGES.map((language) => `${language} ${row[language]}`.padEnd(15)).join('')}${row.never === undefined ? '' : ` line never ran: ${row.never.join('; ')}`}`);
  console.log(`${rows.length} levels, ${failed} failures${available.size < 4 ? `; no toolchain for ${LANGUAGES.filter((language) => !available.has(language)).join(', ')}` : ''}`);
} finally {
  await vite.close();
  rmSync(work, { recursive: true, force: true });
}
process.exit(failed > 0 ? 1 : 0);
