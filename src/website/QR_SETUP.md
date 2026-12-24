# YAAZHAI — QR sign-in to the Mamandur experience

Flow: scan QR -> `qr.html` (YAAZHAI branded) -> Continue with Google -> Mamandur experience (`heritage.html`).
It reuses your existing Supabase login, so QR visitors are normal accounts and are tracked (time, VR launches, progress)
exactly like people who sign up on the website. Nothing in the old login flow was changed except one added line after each sign-in.

## Install (5 minutes)
1. Copy these into your site folder, replacing the old copies: `qr.html` (new), `admin.html`, `assets/yaazhai-backend.js`, `supabase/schema_v5_qr.sql` (new).
2. Supabase -> SQL Editor -> run `supabase/schema_v5_qr.sql`.
3. Netlify (yaazhaizipp.netlify.app) setup, once:
   - Google Cloud -> your OAuth client -> Authorised JavaScript origins: add `https://yaazhaizipp.netlify.app`.
   - Supabase -> Authentication -> URL Configuration -> Redirect URLs: add `https://yaazhaizipp.netlify.app/login.html`.
4. Deploy. Make QR codes in QR Studio for: `https://yaazhaizipp.netlify.app/qr?c=brochure` (use a different `c=` name per place: poster, brochure, event...).
5. Open `admin.html` -> new **QR Code Entries** card: scans per QR name, and a table of every person who signed in via QR (name, email, method, new or existing account, time spent, VR launches) with CSV download.

## Moving to yaazhai.in after launch
1. Netlify -> Domain management -> add `yaazhai.in` (and `www`) to the SAME site. The netlify.app address keeps working, so QR codes already printed still work.
2. Google OAuth client: add `https://yaazhai.in` and `https://www.yaazhai.in` to Authorised JavaScript origins.
3. Supabase -> URL Configuration: set Site URL to `https://yaazhai.in`; add `https://yaazhai.in/login.html` and the www version to Redirect URLs.
4. Accounts and data live in Supabase, so everyone carries over. Browsers keep sessions per domain, so people sign in once again on the new domain.
5. Update the `canonical`/`og:url` tags (currently yaazhaisite.vercel.app) to `https://yaazhai.in`. New QR codes can use `https://yaazhai.in/qr?c=...`.

## What is and isn't tracked
- Anyone who opens the QR page is counted anonymously (QR name, device type, per-visit id; no name, no IP).
- Only people who sign in are identified (Google name + verified email). Someone who scans and leaves stays anonymous.
- Privacy: this adds QR source to account activity, so mention it in privacy.html (source of sign-up, e.g. "which QR code you used").
