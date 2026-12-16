# FreeLLMAPI and application AI credential checklist

This file names credentials only. Never place real values in this repository, issues, pull requests, screenshots, or chat messages.

## Required to run the local FreeLLMAPI gateway

1. `ENCRYPTION_KEY`
   - Purpose: encrypts provider API keys stored by FreeLLMAPI.
   - Generate locally as a 32-byte (64-character hexadecimal) value: `openssl rand -hex 32`.
   - Store only in `infra/freellmapi/.env` on the gateway host.
   - Keep the same value across restarts and backups. Losing it can make stored provider keys unreadable.

2. Provider API key(s)
   - Purpose: authenticate FreeLLMAPI to each upstream model provider.
   - Examples of supported providers include Google, Groq, Cerebras, OpenRouter, Mistral, Cloudflare, Cohere, NVIDIA and Hugging Face. Provider availability, eligibility and free quotas can change.
   - Add keys through the FreeLLMAPI dashboard; do not put them in this repo or the application browser.
   - One provider key is enough for a basic inference test. At least two independent provider routes are needed to test actual failover.

3. FreeLLMAPI unified API key
   - Purpose: Bearer credential used by OpenAI-compatible clients to call the local gateway.
   - Create it through the FreeLLMAPI dashboard after first-run account setup.
   - Store it only in the server-side secret store of the application that calls the gateway. Never use a `NEXT_PUBLIC_*` variable and never expose it to browser JavaScript.

## Application-side configuration (not yet wired into the app)

These are the intended server-side environment variable names for a future authenticated model-execution endpoint:

- `FREELLMAPI_BASE_URL` — non-secret URL ending in `/v1`; local development example: `http://127.0.0.1:3001/v1`. A deployed application cannot reach a developer laptop's localhost.
- `FREELLMAPI_API_KEY` — the unified API key from the FreeLLMAPI dashboard; secret.
- `FREELLMAPI_MODEL` — model or chain selector such as `auto`; non-secret.

The existing app has no model-execution endpoint at present. Do not add these to production until a reachable, secured gateway endpoint and authenticated server-side route have been implemented.

## Existing Supabase configuration

The current application code reads:

- `NEXT_PUBLIC_SUPABASE_URL` — public project URL.
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` — publishable client key.

These are existing Supabase app configuration, not FreeLLMAPI provider keys. Keep Supabase Row Level Security and server-side authorization correctly configured. Do not replace them with the FreeLLMAPI key.

## Not required for the first integration

- No OpenAI account or OpenAI API key is required when the client uses FreeLLMAPI's unified key.
- `WATCHTOWER_TOKEN` is optional and only relevant if the opt-in Docker auto-update profile is deliberately enabled. It is not enabled here.
- Outbound proxy credentials, budget alert webhooks and provider-specific quota overrides are optional.

## Safety and test order

1. Generate and store `ENCRYPTION_KEY` locally.
2. Start FreeLLMAPI bound to loopback.
3. Complete first-run dashboard account setup.
4. Add at least one provider key and test a harmless prompt.
5. Add a second independent provider and configure a fallback chain.
6. Test failover with synthetic prompts and a controlled provider outage/rate limit.
7. Only then configure the unified key in a private server-side secret store.
8. Do not route privileged legal communications, client documents, personal data or sensitive case information through free-tier providers.
