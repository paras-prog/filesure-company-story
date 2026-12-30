# Phase 7 submission checklist

This checklist separates work completed in the repository from manual actions
that require the project owner's review and approval.

## 1. Implemented in the repository

- [x] JSON download button for the original source dataset
- [x] Download handler preserves raw `filings.json` text and metadata
- [x] Unit tests for source download payload and data preservation
- [x] Skip-to-main-content link
- [x] Responsive in-page section navigation
- [x] Section scroll offsets for the sticky header
- [x] Page meta description
- [x] `README.md` with setup, architecture, data rules, deployment, and limitations
- [x] Updated `.gitignore` for local environment and Vercel files
- [x] `vercel.json` build configuration
- [x] Demo script for a 5–10 minute recording
- [x] Verbatim OpenCode conversation export in `ai-chats/`
- [x] `ai-chats/README.md` provenance and limitations note
- [x] `AGENTS.md` updated for Phase 7
- [x] Typecheck passes
- [x] All Vitest tests pass
- [x] Production build passes
- [x] `filings.json` SHA-256 unchanged

## 2. Manual review before publishing

- [ ] Review `ai-chats/` transcripts for any private or sensitive information.
- [ ] Confirm the OpenCode transcript does not claim to represent conversations
      from ChatGPT or other tools.
- [ ] Add exports of any other AI conversations separately if required, using
      the original platform's export feature. Do not reconstruct or invent
      missing conversations.
- [ ] Refresh the OpenCode transcript after the final assistant response if the
      final turn must appear in the public record.
- [ ] Check that no `.env`, API key, token, `node_modules`, `dist`, `.vercel`,
      or local tool state is tracked.

## 3. Manual GitHub publication

The project is not currently a Git repository and nothing has been published.

- [ ] Initialize Git locally if starting from this folder: `git init`
- [ ] Review status and ignore rules: `git status --ignored`
- [ ] Add files explicitly and confirm no generated or secret files are staged:
      `git add .` then `git status`
- [ ] Create an initial commit.
- [ ] Create a public GitHub repository using your account.
- [ ] Add the remote and push only after reviewing the staged file list.
- [ ] Open the repository on GitHub and verify `README.md`, `vercel.json`,
      `ai-chats/`, and `docs/` render correctly.

## 4. Manual Vercel deployment

- [ ] Log in to Vercel or install the Vercel CLI.
- [ ] Import the GitHub repository or link the local project.
- [ ] Confirm the Vite framework preset, build command `npm run build`, and
      output directory `dist`.
- [ ] Confirm no environment variables or secrets are required.
- [ ] Deploy a preview first and test:
  - dashboard loading
  - charts and tooltips
  - timeline filters, search, and expanded details
  - data-quality cards and methodology
  - JSON download returns the original 19-record dataset
  - mobile layout
- [ ] Approve and promote to production with `vercel --prod` or the Vercel
      dashboard only when ready.
- [ ] Add the final live URL to your submission platform or README if required.

## 5. Manual demo recording

- [ ] Follow `docs/DEMO_SCRIPT.md`.
- [ ] Record screen and camera for 5–10 minutes.
- [ ] Confirm the recording covers dashboard, charts, timeline,
      data-quality explanations, interactions, and JSON download.
- [ ] Watch the recording once to check audio, camera framing, and factual
      accuracy.
- [ ] Do not claim the synthetic data is real or unsupported causal/date claims.

## 6. Final submission checks

- [ ] Confirm the original `filings.json` SHA-256 is still:
      `BA2E47F2F4185975D3F34483F1397BAF8E0A6DB06C57D84D1BADDD862DADFF1C`
- [ ] Run `npm.cmd run typecheck`, `npm.cmd run test`, and
      `npm.cmd run build` after any final edits.
- [ ] Confirm GitHub repository is public if required.
- [ ] Confirm Vercel deployment is live if required.
- [ ] Submit repository link, live demo link, demo video, and AI conversation
      files according to the assignment instructions.
