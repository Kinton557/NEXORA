# NEXORA
Setup: `npm install`, copy `.env.example` to `.env.local`, fill Supabase keys, run `supabase/schema.sql` in the Supabase SQL editor, then `npm run dev`.
Without Supabase keys the app runs in demo mode (sample listings, read-only).
First admin: after signing up, run in the SQL editor: `insert into user_roles values('<your-user-uuid>','admin');`

## Built (also: lessons with video, progress, certificates with public verification, CV builder with print/PDF)
Dark responsive website design (splash, onboarding, sidebar on desktop, bottom bar on phones), auth, roles, manual verification, universal search, six divisions, post/edit/delete, messaging, saved items, applications, enrolments (free), bookings, reviews, in-app notifications, reports, admin dashboard (overview, users, verification, listings, reports, payments, plans and settings), plans page, payment abstraction with Paynow web checkout, signed webhook, receipts.

## Needs credentials or testing
Paynow merchant ID/key + public HTTPS APP_URL (payment code is untested until then). Supabase project. Firebase for push. Smile ID or Sumsub for automated KYC.

## Not built yet
Category editor (categories live in lib/divisions.ts), FCM push notifications, quizzes, direct video upload, automated KYC.

## Notes
Paid courses are collected by the platform's Paynow merchant account. There is no wallet or escrow, so instructor payouts are handled manually outside the app. The commission percent setting is recorded on each payment for your reporting only.
