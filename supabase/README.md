# supabase/ — the new backend (migration in progress)

Back To Eden is moving from its own NestJS + SQLite server (`backend/`) to
Supabase, so the web app can be hosted as plain files on Afrihost. The plan
and its phases: "Back To Eden — Supabase Migration Plan" (shared document).

**Status: phases 1-5 done. Every feature of the web app and the phone app runs on Supabase (tested locally); the NestJS server is no longer used by either.** Nothing here is live yet: phase 6 pushes it to the live project and puts the web app on Afrihost.

| Path | What it is |
|---|---|
| `config.jsonc` | Local Supabase settings (sign-in: passwords of 8+ characters) |
| `migrations/20261203100000_schema.sql` | The 15 tables, with the same field limits the server enforced |
| `migrations/20261203100100_security_rules.sql` | Row level security: who may read and write each table, rate limits, photo storage rules |
| `migrations/20261203100200_community_views.sql` | The feed with its counts, the moderators' reports desk and waiting counts |
| `migrations/20261203100300_photo_read_rule.sql` | Lets owners and moderators delete their photos |
| `migrations/20261203100400_fasting_totals.sql` | Fasting totals for the signed-in member |
| `migrations/20261203100500_ai_usage.sql` | Daily ceiling on paid AI calls; keeps new tables closed to the apps by default |
| `functions/export-my-data`, `functions/delete-account` | POPIA: download everything held about you; delete your account and photos |
| `functions/grocery-sync` | Grocery lists shared by code (guests too) |
| `functions/recipe-suggest` | Leftover Assistant: free daily allowance, Premium unlimited, daily cost cap; curated recipe without a Gemini key |
| `functions/translate` | Machine translation of missing interface text (needs GEMINI_API_KEY) |
| `functions/billing` | Premium for the signed-in member: status, PayFast checkout (signed form), cancel |
| `functions/payfast-notify` | PayFast's payment notifications: signature, merchant, amount and PayFast's own VALID check; each payment counted once |
| `tests/database/*.test.sql` | Automated tests of the rules and views (pgTAP) |

## Running it locally

Needs Docker Desktop running.

```bash
npx supabase start          # local Supabase (first run downloads images)
npx supabase db reset       # rebuild the local database from migrations/
npx supabase test db        # run the security tests
# (On a PC where Docker cannot mount the drive, run each file through psql:
#  docker exec -i supabase_db_BackToEden psql -U postgres < supabase/tests/database/<file>)
npx supabase stop
```

## The live project

- Project: **Back To Eden**, London (eu-west-2), owned by the client's
  Supabase organisation "Back To Eden".
- Project URL and publishable key are public by design and go into the apps.
- The **secret key** and **database password** are never stored in this
  repo, in documents or in chat. They live in the client's password manager
  and, for Edge Functions, in Supabase → Edge Functions → Secrets.

Migrations are applied to the live project only after their tests pass:
`npx supabase link --project-ref dktaexbiyeezozglslgk` then
`npx supabase db push` (asks for the database password; type it yourself).
