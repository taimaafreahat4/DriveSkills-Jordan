# DriveSkills — AI-Based Driving Evaluation System

DriveSkills is a Yarmouk University graduation project for Jordanian driving exam preparation and practical evaluation. It brings theory resources, a driving simulator, appointment booking, and video-based assessment together in one web app.

## Quick start

1. Install [Node.js](https://nodejs.org/) **20.9 or newer**. The installer includes npm.
2. [Download the project ZIP](https://github.com/taimaafreahat4/DriveSkills-Jordan/archive/refs/heads/main.zip) and extract it. You can also use **Code → Download ZIP** on GitHub.
3. Open the extracted `DriveSkills-Jordan-main` folder in VS Code. Select **Terminal → New Terminal** and check that the terminal is in the folder that contains `package.json`.
4. Run these commands in order. Wait for the first command to finish before running the second.

   ```bash
   npm ci
   npm run dev
   ```

5. Keep the terminal open and visit [http://localhost:3000](http://localhost:3000). If Next.js prints a different local address, open the address shown in the terminal.

The dashboard opens in **demo mode**. You can explore appointments, the driving game, the practical exam walkthrough, and the documented chat answers without creating an account or entering API keys. Use **Driving Analysis** to submit a real clip to the corresponding Hugging Face model. Use [live mode](#configure-live-mode) to set up sign-in, persistent data, real video analysis, and Groq chat.

On Windows, if PowerShell blocks `npm.ps1`, run `npm.cmd ci` and `npm.cmd run dev` instead. To stop the server, press **Ctrl+C** in the terminal.

## Features

| Feature | What it does |
| --- | --- |
| Driver dashboard | Shows theory and practical scores, progress, and evaluation history. |
| Exam appointments | Lets drivers view available dates and book or cancel an appointment. |
| Practical evaluation | Collects videos for driver behavior and seatbelt use, parking, and road driving. The examiner adds the manual assessment. |
| Driving analysis | Shows a breakdown of the AI and examiner scores by criterion. |
| Theory training and simulator | Provides practice materials, learning resources, and an interactive driving game. |
| Chat assistant | Answers supported project questions with source links. With a Groq key, the API can also classify questions that do not match the built-in keywords. |

## Practical scoring

| Assessment | Marks |
| --- | ---: |
| Driver behavior and seatbelt use | 4 |
| Parking | 5 |
| Road driving | 56 |
| Manual examiner assessment | 35 |
| **Total** | **100** |

The AI scores support the examiner's assessment. The hosted models receive the videos selected for live evaluation. The demo uses sample scores and keeps selected videos in the browser.

## Architecture

```mermaid
flowchart LR
    Browser --> Next[Next.js application]
    Next --> Supabase[Supabase Auth and PostgreSQL]
    Next --> Video[Gradio client and Hugging Face Spaces]
    Next --> Groq[Groq chat API]
```

The app uses **Next.js, React, TypeScript, and Tailwind CSS**. Authentication and data storage use **Supabase**. The practical workflow uses three Gradio endpoints through an authenticated Next.js API route.

| External service | Purpose |
| --- | --- |
| [Driver behavior and seatbelt](https://huggingface.co/spaces/taimaa47/behavior-seatbelt) | In-cabin video analysis |
| [Parking](https://huggingface.co/spaces/shahednazzal/parking) | Parking alignment and stability |
| [Road driving](https://huggingface.co/spaces/shahednazzal/road_model) | Road-driving criteria |
| [Groq](https://console.groq.com/docs/quickstart) | Chat responses |

## Configure live mode

1. Create a Supabase project. In its SQL Editor, run [001_create_tables.sql](scripts/001_create_tables.sql), then [002_complete_application_schema.sql](scripts/002_complete_application_schema.sql).
2. Copy [.env.example](.env.example) to `.env.local`. Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (a publishable or legacy anon key), and `NEXT_PUBLIC_SITE_URL`. Set `GROQ_API_KEY` for live chat.
3. Set the Site URL in Supabase Auth and allow the app's `/auth/callback` URL for confirmation and password recovery. Use the deployed URL when configuring production.
4. For development appointments, optionally run [003_demo_test_dates.sql](scripts/003_demo_test_dates.sql). Open [the local sign-up page](http://localhost:3000/auth/sign-up), create an account, and confirm the email.

Keep `.env.local` on your machine. Configure the same environment variables in the hosting service before deploying. The database isolates results per signed-in driver. Official exam scores would require server-enforced scoring and an authorized examiner workflow.

## Host the demo on Vercel

Import this repository in [Vercel](https://vercel.com/new), keep the **Next.js** preset, and add `DRIVESKILLS_PUBLIC_DEMO=1` in the project's environment variables before deploying. Open the domain Vercel assigns after the build. The hosted demo can answer documented questions and run on-demand video analysis without Supabase or Groq keys. The practical exam walkthrough uses sample scores.

## Production

```bash
npm run build
npm start
```

Production opens the public homepage by default. With `DRIVESKILLS_PUBLIC_DEMO=1`, it opens the public demo instead. Account pages and real dashboard data still require Supabase. Live video analysis depends on the availability and upload limits of the configured services. The practical exam walkthrough uses sample data. For a real model estimate, open **Driving Analysis**, choose a check, and upload a matching clip under 4 MB. The app sends the clip to Hugging Face and shows a message if the Space is unavailable or does not return a usable result.

## Repository structure

| Folder | Contents |
| --- | --- |
| `app/` | Public pages, authentication, dashboard routes, local demo, and API handlers |
| `components/` | Dashboard, exam screens, and chat UI |
| `lib/supabase/` | Browser, server, and middleware clients |
| `scripts/` | Supabase schema, policies, and optional demo appointments |
| `public/` | Media and teaching assets |

## Credits

Graduation project for the Data Science and Artificial Intelligence program at Yarmouk University. Project documentation structure follows the [team's reference repository](https://github.com/ShahdNazzal/Ai-Based-Driving-Evaluation-System).
