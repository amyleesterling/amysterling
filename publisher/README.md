# Google-authenticated blog publishing

The static editor stays on amysterling.org. This separate Vercel project uses the `publisher/` root and a private Blob store. It verifies Google ID tokens and the exact owner email before any write. The browser never receives GitHub credentials.

Required environment: `GOOGLE_CLIENT_ID`, `OWNER_EMAIL`, private-store `BLOB_READ_WRITE_TOKEN` (set by Vercel), and trusted Vercel `VERCEL_PROJECT_PRODUCTION_URL` or explicit `PUBLISHER_ORIGIN`.

One-time setup uses GitHub's App Manifest flow. A private GitHub App requests Contents read/write, installed on **amyleesterling/amysterling only**. Its private key is saved in private Blob storage. Short-lived installation tokens are minted server-side, explicitly restricted to this one repository. No personal access tokens are used.

The server accepts only existing catalogue posts, validates image uploads, preserves the original page head and scripts, derives blog index/catalogue updates itself, and publishes all changes in one non-forced commit. An expected file SHA blocks stale edits; unrelated concurrent changes are rebased. A unique editor version makes retries after interrupted responses idempotent. Read/write requests require the exact site Origin and an owner Google bearer credential. Nothing sensitive is logged or cached.

Run `npm ci && npm test`. GitHub App access can be revoked in GitHub Settings → Applications → Installed GitHub Apps. The site's Google OAuth client is separate from Soph & Coco and HQ.
