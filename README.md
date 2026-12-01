# Physiotherapy FTHG e-Library

A responsive digital library starter for the Physiotherapy Department, Federal Teaching Hospital, Gombe.

## Included
- Responsive catalogue and search
- Category filtering
- User registration and login (Supabase Auth)
- PDF upload and signed-link reading/downloading
- Admin-only resource upload dashboard
- Supabase database schema and row-level security policies

## 1. Publish with GitHub Pages
1. Upload all files in this folder to the root of the repository's `main` branch.
2. Open repository **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select `main` and `/(root)`, then save.
5. GitHub Pages will publish the static site after the deployment succeeds.

Official guide: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

## 2. Configure Supabase
GitHub Pages hosts the frontend only. Authentication, database records and PDF storage are provided by Supabase.
1. Create a Supabase project.
2. In **SQL Editor**, run `supabase/schema.sql`.
3. In **Storage**, create a **private** bucket named `library-pdfs`.
4. Copy your Project URL and anon/public key from the Supabase project API settings.
5. Paste them into `config.js` as `supabaseUrl` and `supabaseAnonKey`.
6. Commit the updated `config.js`.

The anon key is designed for browser use. Never put a Supabase `service_role` key in this repository.

## 3. Create the first administrator
Register an account through the website. Then run this in the Supabase SQL Editor, replacing the email:

```sql
update public.profiles
set role = 'admin'
where id = (select id from auth.users where email = 'admin@example.com');
```

Refresh the website. The **Admin dashboard** button should appear for that account.

## Notes
- Demo cards appear before Supabase is configured; they are placeholders, not downloadable books.
- Only upload material the department has permission to distribute.
- The upload form currently accepts PDF files up to 25 MB.
- This is a static frontend; GitHub Pages does not run server-side application code.
