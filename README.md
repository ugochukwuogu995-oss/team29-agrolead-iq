# AgroLead IQ - Team 29
Live URL: https://team29-agrolead-iq.vercel.app
Demo video: https://youtu.be/aDhpZIdhG4k
Repository: https://github.com/ugochukwuogu995-oss/team29-agrolead-iq
Brief: Lead Generation & Scoring for Agricultural B2B Sales (Amo), ATF IA Challenge

## What Was Built
Secure web app for Amo sales teams. It delivers ranked agricultural B2B leads by region, scored 0-100 with grade A/B/C and score reasons. 568 total leads, including 47 real public leads imported with live phone numbers across 4 regions, plus demo leads for scale. across South-West, North-West, North-Central, and South-East, 130 per region.
Features: login/signup, dashboard totals, search, filter by region and grade, export CSV, update lead status (New, Contacted, Meeting, Converted, Not Interested, Bad Data), exclude existing customers by phone to avoid redundant outreach, restore demo, add a public lead and auto-score it by business type, region, and contactability.

## Scoring Model
Business type fit 25, size/purchase potential 25, target region 15, public activity 15, contactability 10, growth signals 10. Grade A 75-100 contact first, B 50-74 nurture, C below 50 low priority. Transparent reasons shown on every lead. Planned AI: NLP classification, fuzzy deduplication, LLM score explanations on public text only, retraining on rep conversion feedback.

## Stack and Hosting
Next.js, React, TypeScript, Tailwind CSS, Supabase Auth and PostgreSQL with Row Level Security, Vercel HTTPS, GitHub. Secrets in environment variables, never committed. Amo proprietary data stays internal and is never sent to external AI.

## How to Run Locally
1. git clone https://github.com/ugochukwuogu995-oss/team29-agrolead-iq.git
2. cd team29-agrolead-iq
3. npm install
4. Create Supabase project, create leads and existing_customers tables, enable RLS, grant authenticated access, turn off email confirmation for demo.
5. Create .env.local with NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY (publishable key only, never secret key).
6. npm run dev, open http://localhost:3000

## Deployment
Deployed on Vercel from main branch. Add the two NEXT_PUBLIC_ environment variables in Vercel project settings for Production, then redeploy. Pushing to main triggers production deployment.

## Test Account
Email: judge@test.com
Password: Judge123!

## Known Issues
Demo leads are public-style sample data for judging; live collectors for approved public sources are next milestone. Email confirmation off for demo. No automated bulk outreach by design, to prevent spam.