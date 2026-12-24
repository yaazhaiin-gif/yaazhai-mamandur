# v27 — Privacy, consent & login update

## Do this once (Supabase)
SQL Editor -> paste `supabase/schema_v4_privacy.sql` -> Run. (Needed for: account deletion, deleted-accounts list in admin,
consent dates, the online privacy request form.) Everything else works without it.

## What changed
- Consent gate "YAAZHAI – Privacy & Consent" (I Agree / I Do Not Agree) on home + login; Terms/Privacy open in a pop-up.
- privacy-centre.html: Personal information (+ Delete my account), My data, Consent preferences, Download my data (mail admin@yaazhai.in),
  Grievance Redressal & Privacy Contact (+ online request form). Button appears on home (top) and Mamandur page once logged in.
- Admin: new "Deleted Accounts" and "Privacy Requests" cards.
- Login now persists (localStorage) across home, Mamandur, VR and all tabs; login.html skips straight in if already signed in.
- privacy.html (and the copy in login.html): Right to Nominate, Consent withdrawal, full Children's Privacy (11.1–11.8), new grievance block; Last Updated 12 Dec 2026.
- Terms & Privacy wording added at pass pre-registration.
- "Hide/Show controls" smaller on mobile only.
Deploy with the Vercel CLI / Git as before (~450 MB).
