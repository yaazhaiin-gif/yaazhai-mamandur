# YAAZHAI — Supabase setup (10 minutes)

1. **Create a project** at supabase.com.
2. **SQL Editor → paste `supabase/schema.sql` → Run.** (Creates tables, auto-profile trigger, and Row Level Security.)
3. **Project Settings → API:** copy the *Project URL* and *anon public* key into `assets/supabase-config.js`. Never use the service_role key.
4. **Authentication → URL Configuration:** set *Site URL* to your deployed site and add `https://YOUR-SITE/login.html` to *Redirect URLs* (needed for password-reset emails).
5. **Authentication → Providers → Email:** keep "Confirm email" ON for production (users must verify before signing in).
6. **Deploy**, open `login.html`, **create an account with `yaazhai.in@gmail.com`**, confirm the email.
7. **Make yourself admin (once)** — SQL Editor:
   `update public.profiles set is_admin = true where email = 'yaazhai.in@gmail.com';`
8. Sign in → you land on `admin.html` with live data from every device.

## Notes
- There is **no default admin password** anywhere in the code. Admin rights live only in the database.
- Admin data is protected by Row Level Security: even if someone fakes the browser session, the database returns nothing without an admin token.
- The heritage/VR pages are static files, so their login gate is a *soft* gate (it keeps casual visitors out and powers analytics). If the content itself must be unreachable without payment, serve it behind Netlify/Vercel edge auth or Supabase Storage signed URLs.
- "Remove" in the dashboard disables the account and erases its analytics. To delete the login itself: Supabase → Authentication → Users.
- Analytics are written by each visitor's browser (every ~20 s and on leaving a page), so a technical user could inflate their own numbers.
- Run `python3 tools/localize_external_assets.py` once (needs internet) to host model-viewer and the flag images yourself.
