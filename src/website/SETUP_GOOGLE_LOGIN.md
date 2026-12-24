# YAAZHAI — Google sign-in (about 10 minutes)

Visitors tap **Continue with Google**, pick their Google account, and are in. Google has already verified the email, so there is no confirmation email. Email + password still works (keep "Confirm email" ON for those).

1. **Google Cloud Console** (console.cloud.google.com) → create/select a project.
2. **APIs & Services → OAuth consent screen**: External, app name *YAAZHAI*, support email `yaazhai.in@gmail.com`. Later press **Publish app** (otherwise only test users can sign in).
3. **Credentials → Create credentials → OAuth client ID → Web application**.
   - Authorised JavaScript origins: your site, e.g. `https://yaazhai.in`
   - Authorised redirect URI: `https://qvzntskbxyjgmiitlrwz.supabase.co/auth/v1/callback`
   - Copy the **Client ID** and **Client secret**.
4. **Supabase → Authentication → Providers → Google**: enable, paste Client ID + secret, Save.
5. **Supabase → Authentication → URL Configuration**: Site URL = your site; add `https://YOUR-SITE/login.html` to Redirect URLs (add your Vercel URL too while testing).
6. **Supabase → SQL Editor**: run `supabase/schema_v3_google.sql`.
7. Deploy, open `login.html`, press **Continue with Google**.

The admin dashboard has a new **Sign-in Insights** card (Google vs email accounts, new accounts per day, sign-ins today) and shows each user's Google name, photo and sign-in method.
If you sign in with `yaazhai.in@gmail.com` through Google, it joins your existing admin account (same email) and opens `admin.html`.
