# NEXORA: deploy and test

## 1. Supabase (free tier is fine to start)
1. Create a project at supabase.com. Note the Project URL and the anon key (Settings, API). Also note the service_role key (keep it secret).
2. SQL Editor: paste all of `supabase/schema.sql` and run it once.
3. Authentication, URL Configuration: set Site URL to your deployed address and add `http://localhost:3000` as a redirect URL for local work.
4. Authentication, Providers, Email: keep "Confirm email" on for production.
5. The storage buckets `listing-images` (public) and `cvs` (private) are created by the SQL.

## 2. Run locally
```
npm install
cp .env.example .env.local   # fill the Supabase values
npm run dev
npm test
```

## 3. Deploy on Vercel
1. Push the project to GitHub, import it in Vercel.
2. Add environment variables from `.env.example` (Supabase URL, anon key, service role key, APP_URL = your final https address).
3. Deploy. Open the site on your phone: Android Chrome menu, "Install app"; iPhone Safari, Share, "Add to Home Screen".

## 4. First admin
Sign up in the app, copy your user id (Supabase, Authentication, Users), then in the SQL editor:
`insert into user_roles values('<your-user-uuid>','admin');`

## 5. Turn on payments (when ready)
1. Register as a Paynow merchant and get the Integration ID and Key.
2. Add `PAYNOW_INTEGRATION_ID`, `PAYNOW_INTEGRATION_KEY`, and a public https `APP_URL` in Vercel.
3. In /admin/config set plan prices.
4. Test with a small real transaction before announcing. The Paynow code has not been run against the live service yet.

## 6. Pre-launch checklist
- Sign up, sign in, forgot password all work with real email.
- Post a listing in each division, with an image, from a second account; confirm it cannot edit the first account's listings.
- Apply for a job with a PDF CV; open it as the employer.
- Send messages between two accounts.
- Install the app on an Android phone and an iPhone.
- Review /admin as admin and confirm a normal account gets redirected away.
