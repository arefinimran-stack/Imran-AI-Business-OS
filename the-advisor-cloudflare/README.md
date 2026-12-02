# THE ADVISOR — Cloudflare Pages migration

This directory contains the first static-site migration of THE ADVISOR, separated from the existing AppDeploy-hosted site.

## Deployment target
- Platform: Cloudflare Pages (Git integration)
- Git repository: `arefinimran-stack/Imran-AI-Business-OS`
- Branch: `the-advisor-cloudflare-migration`
- Root directory: `the-advisor-cloudflare`
- Build command: leave blank (static HTML/CSS/JS)
- Build output directory: `.`

## Included
- Responsive, mobile-first landing page
- English/Bangla content toggle
- Light/dark theme toggle (local preference)
- Six advisory service areas
- Messenger and email enquiry links
- General-information disclaimer and no-client-relationship notice

## Deliberately not migrated yet
The old AppDeploy site uses AppDeploy-only backend services for its visitor counter and AI document generator. These are not copied as broken placeholders. They require a separate backend design and secure provider integration before reintroduction.

## Safety / launch checklist
1. Keep the existing AppDeploy site live during preview testing.
2. Verify all English and Bangla content, responsive layouts, accessibility and outbound contact links.
3. Confirm the intended hero/banner artwork and official brand assets are supplied and licensed for publication.
4. Confirm privacy notice, retention policy and any analytics before adding tracking or collecting form submissions.
5. Only switch a custom domain after explicit production acceptance and DNS review.

No production domain or AppDeploy deployment is changed by this migration branch.