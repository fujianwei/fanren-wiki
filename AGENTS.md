<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Shared development records (user requirement)

- Before work, read `docs/CONTINUATION.md`, `docs/DEVELOPMENT_LOG.md`, and `docs/REMOTE_DEVELOPMENT.md`.
- Every commit, including fixes and deployment receipts, must update `docs/DEVELOPMENT_LOG.md` in that same commit. Record the problem, changes, checks actually performed, deployment state, and remaining work. Never mark pending checks or deployments complete.
- Before committing run `node scripts/check-change-record.mjs --staged`. CI also checks each new commit. Do not skip the record to make the check pass.
- Keep the handoff and deployment documents current when architecture, hosting, asset rules, or workflow changes. GitHub must contain everything needed to continue on another computer; local QA outputs are supplementary evidence, never the sole specification.
- Every shipped scene requires an explicit entry in `content/game/scene-audio.json`; new assets require provenance and hashes in `public/audio/manifest.json` and credits. Do not import copyrighted soundtrack melodies or unlicensed clips.
- Never commit SSH keys, credentials, or environment secrets. Deploy the exact committed Git archive using the documented release script; retain the prior release and verify `/version.json` after publication.
