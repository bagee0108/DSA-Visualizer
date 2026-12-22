# Accounts and a leaderboard: the options

A proposal. Nothing here is built. Today Treewidth is a static site: progress
is a small record in the browser, nothing is sent anywhere, and there is no
sign-in. This compares three ways to add accounts and a leaderboard, recommends
one, and lists what the owner has to decide first.

Prices and limits were read from the providers' own pages on 2026-12-22 (the
list is at the end). Check them again before choosing.

## What it has to do

1. Sign in, on any device, and see the same stars.
2. Take over the stars already earned in the browser.
3. A leaderboard that is worth reading.
4. Export and delete everything about a person, on request, by themselves.
5. The site keeps working, all of it, without an account and when the backend
   is down.

The data is tiny. A person is an id, a display name and at most 34 best
results. Ten thousand people who finished everything are 340,000 short rows, on
the order of tens of megabytes. **Size will not decide this; sign-in, trust and
upkeep will.**

## The options

### 1. Supabase

Postgres, sign-in and an HTTP API as one hosted service. The browser talks to it
directly, and row-level security rules in the database decide who may read and
write what. Checking quiz answers needs server code: its Edge Functions.

### 2. Vercel Functions with Neon Postgres

The site already runs on Vercel. A few functions under `/api` own every read and
write, sign-in goes through a library or Neon's managed one, and the browser
never sees the database.

### 3. Cloudflare Workers with D1

The same shape as option 2 on Cloudflare: a Worker for the API and a SQLite
database. It would be a second host beside Vercel, or a reason to move the
site. There is no built-in sign-in for a site's own users, so that is a library
to run.

Firebase was looked at and left out: sign-in and Firestore are free at this
size (50,000 monthly users; 50,000 reads and 20,000 writes a day), but checking
answers needs Cloud Functions, which need the paid Blaze plan, where a bill has
no built-in ceiling. It is also the largest browser SDK of the lot and the
hardest to leave.

## Compared

| | Supabase | Vercel + Neon | Cloudflare + D1 |
| --- | --- | --- | --- |
| **Free plan** | 50,000 monthly users, 500 MB, 2 projects | Vercel Hobby: 1,000,000 function calls and 4 CPU-hours a month. Neon: 1 GB and 100 compute-hours per project | 100,000 requests a day; 5,000,000 rows read and 100,000 written a day; 5 GB |
| **At the free limit** | **Paused after a week without use**; no backups | Vercel: the feature stops for up to 30 days. Neon: writes fail past 1 GB | Requests fail until midnight UTC |
| **Next step up** | from $25 a month: no pausing, daily backups for 7 days | Neon by use: $0.106 a compute-hour, $0.35 a GB-month. Vercel Pro is priced per seat, and needed if the site is ever commercial | from $5 a month |
| **New browser code** | its client library, or plain `fetch` to its API | none: `fetch` to `/api` | none: `fetch` |
| **New server dependencies** | none in the app; SQL rules and functions to keep | a Postgres driver and a sign-in library | a sign-in library |
| **Content-Security-Policy** | must allow the Supabase host | unchanged, same origin | unchanged only if the Worker is on the same domain |
| **Who handles sign-in** | Supabase | Neon's managed Better Auth (60,000 monthly users free), or the library run by us | us, with a library |
| **What a mistake looks like** | one wrong row-level rule exposes a table to anyone with the public key | one function that forgets to check who is asking | the same as Vercel + Neon |
| **Leaving** | plain Postgres dump; sign-in is harder to move | plain Postgres dump; functions are ordinary code | SQLite dump; Worker code needs small changes |
| **New companies holding data** | one | one (Neon); Vercel already serves the site | one (Cloudflare) |

## Privacy

This changes what `/about` can say. Today: nothing leaves the browser. With
accounts, a person's id, name and results are stored on a server, by a company
that has to be named.

- **Collect little.** A provider's user id, a display name the person types, and
  results. No real names, no avatars copied from the provider. An email address
  only if sign-in by email is offered, and then it is never shown.
- **Off by default.** Having an account does not put anyone on the leaderboard.
  Joining is a separate choice, under a name chosen for it.
- **Self-service.** Export and delete are buttons, not an email address. Delete
  removes the rows, and backups expire within their retention (7 days on
  Supabase Pro).
- **Cookies.** A session cookie that is strictly needed for sign-in normally
  needs no consent banner in the EU, but `/about` must stop saying "no cookies".
- **Children.** The audience includes students. Under-13s in the US (COPPA) and
  under-16s in parts of the EU (GDPR article 8) need a parent's consent. An age
  statement at sign-up is the least that is needed. This is a legal question,
  and this document is not legal advice.
- **Region.** Pick the database's region before the first user. Moving later is
  a migration.

## Security

- Sign-in by an outside provider (GitHub, Google) or by an emailed link. **No
  passwords**: nothing to leak, reset or stuff.
- The session is an `HttpOnly`, `Secure`, `SameSite=Lax` cookie, never a token
  in localStorage, which any injected script could read. This favours options 2
  and 3: Supabase's browser library keeps its session in localStorage unless
  the site puts a server in between.
- Every write checks the session on the server, checks the origin, and
  validates the body: a known level id, five answers, each one of four.
- Keys live in the host's environment settings, never in the repository or the
  bundle. Preview deployments get their own database, not production's.
- Rate limits per account and per address on sign-in and on submitting.

## Cheating and abuse

**A score worked out in the browser proves nothing.** Anyone can open the
console and send "five of five". Three levels of answer:

1. *Trust the browser.* Fine for a person's own stars. Useless for a ranking.
2. *Check on the server.* The server picks a seed, the browser shows the quiz
   for it and sends back the picks, and the server marks them. The quiz format
   already allows this: `askQuiz()` is a pure function of the level and a random
   source, and frame questions are answered by running the generator, which runs
   in Node as it is. This stops invented scores.
3. *Make copying pointless.* The questions are in a public repository, and
   anyone can take a quiz twice. Nothing stops a person who wants to look the
   answers up. So the ranking must not be worth cheating for.

What to rank follows from that:

- **Not speed.** It rewards scripts and punishes people who use a keyboard or a
  screen reader.
- **Not attempts.** Retakes are unlimited on purpose.
- **Suggested:** stars, marked by the server, with ties shown as ties, and a
  board for a group (a class or some friends, by invitation link) before a
  world-wide one. In a group people know each other, which does more against
  cheating than any code.

Public names bring their own work: a length limit, a blocklist, a way to report
a name and a way to hide one. Someone has to look at the reports. With group
boards only, that nearly disappears.

## Moving local progress into an account

Progress is `treewidth.progress.v1`: `{ "<level id>": best right answers, 0 to 5 }`.

1. Sign-in never touches it. Afterwards the page asks once: "Add the stars from
   this browser to your account?"
2. Yes merges by level and keeps the better result, which is what the browser
   already does between two tabs. Merging twice changes nothing, so a retry is
   safe.
3. The browser keeps its copy, so signing out or the backend being down loses
   nothing.
4. On a shared computer the stars may be someone else's. That is why it asks,
   and why No leaves them alone.
5. Imported results count as the person's stars and are marked *imported*. They
   do not count on a leaderboard, because nobody marked them. Taking the quiz
   again while signed in does.

## Recommendation

**Option 2, Vercel Functions with Neon, in three steps, stopping after any of
them.**

It adds no code to the browser, keeps the same origin, so the
Content-Security-Policy and the cookie stay strict, and can mark answers with
the code already in the repository. The database is ordinary Postgres, and it
adds one company, not a second platform. A project that is quiet for a week
does not go to sleep until someone presses a button, which rules out Supabase's
free plan for a site like this.

Supabase is the better choice if owning server code is the thing to avoid: it
does more by itself, for $25 a month once pausing matters. Cloudflare is the
cheapest at scale and worth it only if the whole site moves there.

1. **Accounts and synced stars.** Sign-in, merge, export, delete. Results are
   trusted, because only their owner sees them.
2. **Marked quizzes.** The server picks the seed and marks the picks.
3. **Group leaderboards**, by invitation. World-wide only if people ask for it.

Before step 1, ask whether it is needed. If the wish behind it is "I don't want
to lose my stars", a "save to file" and "load from file" pair does that with no
backend, no account and no privacy change.

## What the owner has to decide

1. Is an account wanted at all, or is export and import of progress enough?
2. Which provider. Everything else follows from it.
3. How people sign in: GitHub, Google, emailed link, or several. GitHub alone is
   the least work and leaves out many beginners. Emailed links need a mail
   service, which is one more company and one more bill.
4. The dependencies. Each option but Supabase over plain `fetch` needs at least
   a sign-in library, and the standing rule is to ask first.
5. A monthly budget, and what happens at the limit: stop, or pay.
6. Whether Treewidth is or will be commercial. Vercel's Hobby plan is for
   personal, non-commercial use.
7. Whether there is a public leaderboard, group ones, or none, and who handles
   reported names.
8. The lowest age allowed, and who writes the privacy policy.
9. Where the data is stored.
10. How long an unused account is kept.

## Not checked

Nothing was signed up for or tried. Function start-up time against a sleeping
database, the size of Supabase's browser library, and the price of a mail
service were not measured. The daily limits of D1, Vercel's non-commercial
rule and the statement that Firebase's SDK is the largest come from search
results and general knowledge, not from a page read in full.

## Sources

- Supabase pricing: <https://supabase.com/pricing>
- Neon pricing: <https://neon.com/pricing>
- Vercel Hobby plan: <https://vercel.com/docs/plans/hobby>
- Vercel fair use: <https://vercel.com/docs/limits/fair-use-guidelines>
- Firebase pricing: <https://firebase.google.com/pricing>
- Cloudflare Workers pricing: <https://developers.cloudflare.com/workers/platform/pricing/>
- Cloudflare D1 pricing: <https://developers.cloudflare.com/d1/platform/pricing/>
