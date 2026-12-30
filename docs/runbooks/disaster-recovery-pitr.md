# Disaster Recovery & Point-in-Time Recovery (PITR) Runbook (`F-24`)

## 1. Recovery Objectives
- **Database (`nhmarliyovmucuqryceg` — Postgres 17, `ap-south-1`):**
  - **RPO:** `<= 2 minutes` via **Supabase Pro + 7-Day Point-in-Time Recovery (PITR)** (`WAL-G` continuous log archiving).
  - **RTO:** `< 30 minutes` for staging verification + Cloudflare Workers secret cutover.
- **Object Storage (`product-media`, `gst-invoices`, `gi-certificates`):**
  - Supabase PITR backs up `storage.objects` Postgres rows only—**never** binary files in Storage buckets.
  - `.github/workflows/storage-offsite-backup.yml` runs nightly at `02:00 IST` via `rclone` over Supabase Storage's S3-compatible endpoint into an independent Cloudflare R2 / S3 off-site vault.

## 2. Enabling PITR & Auth Leaked-Password Protection in Supabase Dashboard
1. Open `https://supabase.com/dashboard/project/nhmarliyovmucuqryceg/settings/addons` and enable **Point in Time Recovery (7 days)**.
2. Open `https://supabase.com/dashboard/project/nhmarliyovmucuqryceg/auth/providers` → **Security** and enable **Leaked Password Protection (HaveIBeenPwned)** (`0030` advisor item).
3. Configure Storage S3 credentials under **Project Settings → Storage → S3 Connection** and store `SUPABASE_STORAGE_S3_*` + `OFFSITE_DR_*` in GitHub Actions Secrets, then set repository variable `ENABLE_STORAGE_BACKUP=true`.

## 3. Quarterly Non-Destructive Restore Drill
1. **Never overwrite production in-place** during a drill. Restore a PITR timestamp into a new temporary Supabase project (`fabriclicious-dr-drill-YYYYQ#`).
2. Run `supabase test db` (`supabase/tests/database_security_proof.sql`) against the restored project to confirm RLS, `fabric_bolts` balances, `swatch_credit_wallets`, and `orders` checksums.
3. Verify sample `gst-invoices` and `gi-certificates` objects from `offsite_vault` via `rclone check`.
4. Record measured RTO/RPO and tear down the temporary drill project.
