# AimDSA

**Live:** https://aimdsa.me · **API:** https://api.aimdsa.me/health

AimDSA helps people prepare for coding interviews at a specific company. It takes a public dataset of which LeetCode problems each company has asked, and how often and how recently, and builds three things on top of it:

- **Company question lists.** 667 companies, each with its problems tagged by difficulty, frequency and recency. Signed-in users can tick off what they've solved and keep notes.
- **Mock interviews.** You pick a company and the server picks two problems, weighted toward what that company asks most often and most recently. You solve them on LeetCode against a timer. AimDSA then checks your recent LeetCode submissions to confirm you actually solved them, and saves the result.
- **Target Track.** You make a study plan (for example "Google in 6 weeks") with targets and deadlines, and track your progress against it.

Public pages (home, company pages, curated sheets) are prerendered to static HTML so search engines can index them. The app pages (profile, interviews, plans) stay client-rendered behind login.

---

## Architecture

```
 Browser ── React 19 SPA (Vite, Tailwind) ── hosted on Vercel
   │          public routes prerendered to static HTML at build time
   │
   │  fetch, JWT in cookie / Bearer header
   ▼
 Express 5 API (Node, ES modules) ── api.aimdsa.me
   │
   ├── MongoDB (Mongoose) ............ users, questions, statuses, interviews, plans, targets
   ├── LeetCode GraphQL .............. public profile + recent submissions (solve verification)
   ├── Clerk ......................... Google/GitHub SSO; svix-signed webhook creates the user record
   └── Resend ........................ OTP, password-reset and welcome emails
```

### Backend ([backend/src](backend/src))

The usual Express layering: `routes/` → `controllers/` → `services/` → `models/`. `utils/` holds the shared `ApiError`, `ApiResponse` and `asyncHandler`. Every route is mounted under `/api/v1` in [app.js](backend/src/app.js).

| Mount | What it does |
|---|---|
| `/users` | Email/password signup with an emailed OTP, login, refresh token, logout, forgot/reset password, Clerk SSO login, LeetCode username |
| `/questions` | Companies list and trending companies, questions by company, full question detail, admin CRUD and bulk insert |
| `/status` | Per-user solved toggle, notes, completion stats per company and overall, activity log |
| `/picker` | Picks interview questions (see below) |
| `/verification` | Checks LeetCode that a problem appears in the user's latest submissions |
| `/interviews` | Saves and lists mock interview results |
| `/targettrack` | CRUD for plans, and for the targets inside each plan |
| `/sheets` | Curated problem sheets, plus the user's progress on them |
| `/webhooks/clerk` | Clerk `user.created` event, verified with svix |

**Data model** ([models/](backend/src/models)):

- `Question` holds one document per LeetCode problem, with an embedded `companies[]` array of `{name, frequency, timePeriod, acceptanceRate}`. A compound index on `companies.name + difficulty + companies.timePeriod` serves the company pages and the picker.
- `QuestionStatus` is the join between a user and a question. It has a unique index on `{user, questionId}`, so toggling a question is an upsert.
- `Interview` stores a snapshot of the questions that were asked, so a past result still reads correctly if the question data changes later.
- `Plan` belongs to a user, and each `Target` belongs to a plan.

**Auth.** Access and refresh JWTs, sent as httpOnly cookies or as a `Bearer` header. `verifyJWT` rejects a request with no valid token. `optionalVerifyJWT` accepts anonymous requests and attaches the user when a token is present; public routes use it so they can show personal progress to signed-in users. Google and GitHub sign-in go through Clerk. Clerk's webhook creates the Mongo user, and `/users/clerk-login` exchanges that identity for the app's own JWTs.

The webhook router is mounted with `bodyParser.raw` **before** `express.json()`. svix computes its signature over the exact raw bytes, so the request body must not be parsed first.

### Question picker ([questionPicker.service.js](backend/src/services/questionPicker.service.js), [questionWeightUtils.js](backend/src/utils/questionWeightUtils.js))

1. Take up to 50 candidates that match the company and difficulty, excluding problems the user has already solved.
2. Give each candidate a weight of `frequency × recency`. For example, a problem asked 45% of the time gets `1.45`, and one asked in the last 30 days gets another `×2`.
3. Pick one using weighted random sampling. If a candidate shares a topic with a problem already picked, its weight is multiplied by `0.25`, which keeps a session from being two array problems.
4. If the company doesn't have enough problems, fall back to random Medium/Hard problems from across the whole dataset.

### Frontend ([Frontend/src](Frontend/src))

React 19, React Router 7, Tailwind 4 and Clerk. There are three React contexts: `Auth`, `Data` and `Interview`. One fetch wrapper in [services/api.js](Frontend/src/services/api.js) handles every API call.

**Build pipeline** (`npm run build`):

1. [generate-sitemap.mjs](Frontend/scripts/generate-sitemap.mjs) writes a sitemap index.
2. `vite build` builds the client bundle.
3. `vite build --ssr src/entry-ssg.jsx` builds a server-side render bundle.
4. [prerender.mjs](Frontend/scripts/prerender.mjs) renders every public route into `dist/`.

Both the sitemap generator and the prerenderer read their route list from [site-routes.mjs](Frontend/scripts/site-routes.mjs), so they can't fall out of sync. Each page sets its own title, description, canonical URL and JSON-LD.

---

## Running it locally

**You need** Node 20+, plus a MongoDB connection string (a local `mongod` or a free Atlas cluster).

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env      # then fill in MONGODB_URI and the two token secrets
npm run seed              # loads ~3.2k questions from the bundled company CSVs into Mongo
npm run dev               # http://localhost:3000, check http://localhost:3000/health
```

| Variable | Required | Notes |
|---|---|---|
| `MONGODB_URI` | yes | |
| `ACCESS_TOKEN_SECRET`, `REFRESH_TOKEN_SECRET` | yes | Any long random strings |
| `ACCESS_TOKEN_EXPIRY`, `REFRESH_TOKEN_EXPIRY` | yes | e.g. `1d`, `7d` |
| `PORT` | no | Defaults to `3000` |
| `RESEND_API_KEY` | for email | Signup OTP and password reset won't send emails without it |
| `CLERK_WEBHOOK_SECRET` | for SSO | Only needed if you test SSO sign-in with a Clerk webhook |

`npm run seed` reads the company CSVs in `Frontend/public/leetcode-companywise-interview-questions-master/` and upserts the questions with `bulkWrite`, so running it twice is safe. Topic tags come from an optional `backend/public/leetcode_problems.csv`. That file is gitignored, so without it the questions load with no topics, and the picker's topic-diversity step does nothing.

### 2. Frontend

```bash
cd Frontend
npm install
cp .env.example .env      # VITE_API_URL defaults to http://localhost:3000/api/v1
npm run dev               # http://localhost:5173
```

| Variable | Notes |
|---|---|
| `VITE_API_URL` | Defaults to `http://localhost:3000/api/v1` |
| `VITE_CLERK_PUBLISHABLE_KEY` | Needed for the Google and GitHub sign-in buttons. Email/password login works without it |
| `VITE_SITE_ORIGIN` | Used for canonical URLs. Defaults to `https://aimdsa.me` |

`localhost:5173` and `localhost:3000` are already allowed by the CORS rules in [app.js](backend/src/app.js).

---

## Who built what

- **Priyanshu Raj** ([@priyanshuraj27](https://github.com/priyanshuraj27)): everything not listed below. That covers the backend structure, auth (JWT, email OTP, Google/GitHub SSO through Clerk, and the webhook), the question data model and seed script, the question picker, LeetCode verification, mock interviews, sheets, profile, the frontend, the SEO and prerendering pipeline, and deployment.
- **Tanmay** ([@Tanmay5454](https://github.com/Tanmay5454)): most of **Target Track**, meaning the plan and target models, their controllers and routes, `TargetTrack.jsx`, and `cleanupOrphanedPlans.js` (commits `cf9a0db`, `eeef2e5`, `71642e2`). Priyanshu later reworked the UI (`3098017`).
- **Dataset:** the company-wise question CSVs come from [snehasishroy/leetcode-companywise-interview-questions](https://github.com/snehasishroy/leetcode-companywise-interview-questions) (snapshot of 22 Nov 2025).
- **AI-assisted:** _fill in which parts were written with AI help, and how you checked them._

---

## Known gaps

I know about these and would fix them next:

- **No automated tests.** [testQuestionPicker.js](backend/testQuestionPicker.js) is a manual script, and the other `check*.js` files in `backend/` are one-off scripts I used to debug the database.
- **The interview score is computed on the client.** `/interviews` accepts the `score` and `outcome` the client sends. The server should work them out from the questions it has verified.
- **Verification only looks at the last 2 LeetCode submissions.** If you submit something else afterwards, the check fails. It also relies on LeetCode's unofficial GraphQL endpoint, which has no rate-limit handling.
- **CORS origins are hardcoded** in `app.js`, not read from config.
- **Unused dependencies.** `groq-sdk`, `@google/generative-ai` and `openai` are still installed from a drafted AI-interviewer feature (`8ffbe96`), and both `bcrypt` and `bcryptjs` are listed. `body-parser` is imported but only resolves because Express 5 installs it.
