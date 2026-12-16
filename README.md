# FitViber

A minimal Next.js shell with Google OAuth sign-in and MongoDB account storage.

## Requirements

- Node.js 26.15.0 (see `.nvmrc`)
- A MongoDB connection string
- Google OAuth credentials

Set `MONGODB_URI`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and `AUTH_SECRET` in `.env.local`. Add `http://localhost:3000/api/auth/callback/google` as an authorized redirect URI in Google Cloud Console.

Install dependencies and start the development server:

```bash
npm install
npm run dev
```
