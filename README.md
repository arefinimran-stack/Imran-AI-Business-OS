# THE ADVISOR — Platform

THE ADVISOR is the sole active product in this repository. It supports the professional legal practice and client-service work led by Imran Arefin, Advocate, Supreme Court of Bangladesh.

## Active delivery target

The current website candidate is the static site in `the-advisor-cloudflare/`.

- Hosting candidate: Cloudflare Pages
- Repository: `arefinimran-stack/Imran-AI-Business-OS` (repository rename deferred until connected deployments are verified)
- Site root: `the-advisor-cloudflare/`
- Preview work: `the-advisor-direction-b-test` and the follow-on `the-advisor-restart` branch
- Existing AppDeploy personal website remains untouched until the replacement is accepted.
- The Vercel project is currently a preview/integration reference, not confirmed public production.

The root Next.js application and older founder-workspace modules are legacy code. They are not part of the active static-site build and must not be treated as THE ADVISOR's required product architecture.

## Product scope

Build only what is needed to operate THE ADVISOR:

1. Clear public identity and professional profile.
2. Accurate service information and enquiry pathways.
3. Consultation and client-intake workflow.
4. Private, access-controlled enquiry and client operations.
5. Legal information and professional resources reviewed by the Advocate.
6. Basic operational and financial visibility only where it supports real work.

Future ventures are retained as long-term ambitions, not active delivery projects.

## Delivery rules

- Prefer existing, working infrastructure over new services.
- No parallel dashboards, command centres, agent ecosystems or speculative features.
- No paid service, subscription, domain change or production deployment without explicit approval.
- Do not collect confidential case documents through public forms or unapproved channels.
- Do not store real client or matter data until authentication, authorisation, retention, backup and access controls have been tested.
- Public legal content, client communications and legal documents require Advocate review.
- Distinguish verified implementation from proposed work; never report a preview as production.
- Preserve legacy code and data until dependencies are mapped and a safe archive exists.

## Current release gates

1. Confirm the final public brand, service descriptions and contact details.
2. Test all public routes, language switching, mobile layout and enquiry links.
3. Verify the Supabase policies and privileged functions used by the private portal.
4. Test owner/admin access and ensure anonymous users cannot access private records.
5. Confirm privacy notice, conflict-check workflow and secure document-transfer process.
6. Approve the production host, domain and DNS change only after preview acceptance.

## Development

For the current static site, use the Cloudflare Pages settings documented in `the-advisor-cloudflare/README.md`. Do not deploy the repository root as a replacement for the static site without a separate technical review.
