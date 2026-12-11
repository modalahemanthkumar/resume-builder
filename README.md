# ResumeAI — AI Resume Builder

An intermediate-level resume builder made with HTML, CSS, vanilla JavaScript, Node.js, Express.js, Supabase and Google Gemini.

## Features

- Responsive resume editor and live preview
- AI-generated professional summary
- AI-assisted project/experience rewriting
- AI skill suggestions (review suggestions before claiming them)
- Save, load and delete resumes in Supabase
- Print / Save as PDF using the browser
- Light and dark theme
- Server-side API key handling

## Requirements

- Node.js 18+ (Node 20 LTS or newer recommended)
- VS Code
- Supabase project
- Gemini API key for AI features

## 1. Install

Open this folder in VS Code, then open Terminal > New Terminal:

```bash
npm install
```

## 2. Configure Supabase

1. Create a project at https://supabase.com.
2. Open SQL Editor > New query.
3. Copy and run all SQL from `supabase.sql`.
4. Open Project Settings and find the project URL and server-side secret/service-role key.
5. Copy `.env.example` to a new file named `.env`.
6. Fill in `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`.

Never put the service-role key in frontend JavaScript or commit `.env` to GitHub.

## 3. Configure Gemini AI

1. Get an API key from https://aistudio.google.com/app/apikey.
2. Add it to `GEMINI_API_KEY` in `.env`.
3. The default model is `gemini-2.5-flash`; change `GEMINI_MODEL` if that model is unavailable to your account.

The app can save and preview resumes without a Gemini key, but AI buttons require a valid key.

## 4. Run in VS Code

```bash
npm run dev
```

Open http://localhost:5000

For normal start:

```bash
npm start
```

Health check: http://localhost:5000/api/health

## Windows commands

If PowerShell blocks `npm.ps1`, use:

```powershell
npm.cmd install
npm.cmd run dev
```

If `npm` reports `package.json` not found, check that the terminal is inside the `AI-Resume-Builder` folder:

```powershell
cd "$HOME\Downloads\AI-Resume-Builder"
dir
```

## API routes

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/health` | Backend status |
| POST | `/api/ai/generate` | Generate AI content |
| GET | `/api/resumes` | List saved resumes |
| GET | `/api/resumes/:id` | Load one resume |
| POST | `/api/resumes` | Save a resume |
| DELETE | `/api/resumes/:id` | Delete a resume |

## Important security and production notes

This is a local-learning starter, not a production multi-user service. The resume routes currently use the Supabase service-role key and do not implement user authentication or per-user ownership. Do not deploy this starter publicly as-is. Before deployment:

- Add Supabase Auth and verify the user's access token on every API route.
- Add a `user_id` UUID column referencing `auth.users`.
- Restrict every read, insert and delete to the authenticated user's ID.
- Create and test Row Level Security policies for `authenticated`.
- Add rate limiting to AI endpoints, request validation, HTTPS and appropriate logging.
- Never send the service-role key to the browser.

AI-generated content may be inaccurate. Review every statement and only include genuine qualifications, skills and achievements.

## Project structure

```text
AI-Resume-Builder/
├── config/
│   └── supabase.js
├── public/
│   ├── index.html
│   ├── style.css
│   └── app.js
├── routes/
│   ├── aiRoutes.js
│   └── resumeRoutes.js
├── .env.example
├── .gitignore
├── package.json
├── server.js
├── supabase.sql
└── README.md
```
