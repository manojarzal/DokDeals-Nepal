# DokoDeals Backend Setup

## Recommended stack

- Backend platform: Supabase
- Database: PostgreSQL
- Auth: Supabase Auth

## 1. Create a Supabase project

1. Go to https://supabase.com
2. Create a new project
3. Open your project dashboard

## 2. Access the backend and database

- Project dashboard: Supabase project home
- Database tables: `Database` -> `Table Editor`
- SQL editor: `SQL Editor`
- Auth users: `Authentication` -> `Users`
- API keys: `Project Settings` -> `API`

## 3. Create the deals table

1. Open `SQL Editor`
2. Paste the contents of [supabase-schema.sql](C:\Users\manoj\Documents\New%20project\supabase-schema.sql)
3. Run the SQL

## 4. Create the community tables

1. Open `SQL Editor`
2. Paste the contents of [supabase-community.sql](C:\Users\manoj\Documents\New%20project\supabase-community.sql)
3. Run the SQL

## 4a. Refresh schema after moderation updates

After rerunning the SQL files above, run this in Supabase SQL Editor:

```sql
NOTIFY pgrst, 'reload schema';
```

## 5. Connect the app

1. Copy [.env.example](C:\Users\manoj\Documents\New%20project\.env.example) to `.env`
2. Fill in:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`

## 6. Start the app

```powershell
cd "C:\Users\manoj\Documents\New project"
npm run dev
```

## Notes

- Without Supabase keys, the app falls back to local browser storage
- With Supabase keys, signup/login, user deal management, comments, votes, and moderation use the real backend
- Public seed deals still come from local app data for now
