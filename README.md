# FitViber

FitViber is a personal workout tracker built with Next.js, Mantine, Auth.js, and MongoDB. Users get their own templates, settings, active sessions, and completed workout history.

## Set up

Use Node.js 26.15.0 (`nvm use` reads `.nvmrc`), install dependencies, then copy `.env.example` to `.env.local` and fill in the values:

```bash
npm install
npm run dev
```

In Google Cloud Console, add `http://localhost:3000/api/auth/callback/google` as an authorized redirect URI for the OAuth client.

## Included in phase 1

- Personalized, user-owned starter templates based on available equipment and weekly schedule.
- Shared exercise catalog based on the supplied movement list, with search and muscle/equipment filters; custom exercises are private to the account that created them.
- Per-set targets for templates.
- Blank or template-based workouts, editable set logging, previous set suggestions, rest timers, and pause/resume.
- Read-only completed workout history with session and exercise summaries.
- User settings for weight units, rest duration, age, height, body weight, equipment, and experience.

Charts and records are planned for a later phase.
