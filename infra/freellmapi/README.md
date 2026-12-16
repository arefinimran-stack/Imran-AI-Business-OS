# FreeLLMAPI gateway for THE ADVISOR

This folder runs FreeLLMAPI as a separate, local OpenAI-compatible gateway. It does **not** add provider credentials to the repository and does not expose the gateway to the public internet.

## Prerequisites

- Docker Engine and Docker Compose v2
- Node.js 20+ (only for generating the encryption key)
- A machine on which the gateway can remain running

## First-time setup

From this directory, create a local `.env` file with a fresh encryption key:

```bash
node -e "require('node:fs').writeFileSync('.env', 'ENCRYPTION_KEY=' + require('node:crypto').randomBytes(32).toString('hex') + '\\nPORT=3001\\nHOST_BIND=127.0.0.1\\n', { mode: 0o600 })"
```

Then start the gateway:

```bash
docker compose up -d
docker compose ps
docker compose logs --tail=100 freellmapi
```

Open http://127.0.0.1:3001, complete the first-run account setup, add provider keys in the FreeLLMAPI dashboard, configure the fallback chain, and copy the unified API key. Provider keys and the gateway database stay in the local Docker volume; the encryption key stays in the ignored local `.env` file.

Keep both the `.env` file and the `freellmapi-data` volume. Losing the encryption key can make the stored provider credentials unreadable.

## OpenAI-compatible endpoint

- Base URL: `http://127.0.0.1:3001/v1`
- Chat completions: `POST /v1/chat/completions`
- Models: `GET /v1/models`
- API documentation: http://127.0.0.1:3001/v1/docs
- Health check: http://127.0.0.1:3001/api/ping

Use the unified API key from the dashboard as the Bearer token. The model `auto` lets FreeLLMAPI choose from the configured fallback chain.

Example smoke request (run in a shell after copying the unified key into your local shell environment):

```bash
curl -fsS http://127.0.0.1:3001/v1/chat/completions \
  -H "Authorization: Bearer $FREELLMAPI_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"model":"auto","messages":[{"role":"user","content":"Reply only: gateway connected"}]}'
```

## Boundary with the current THE ADVISOR site

The current `the-advisor-cloudflare/` site is static HTML/CSS/JavaScript. It must **not** call this gateway directly or contain its unified key in browser code, HTML, `NEXT_PUBLIC_*` variables, or Cloudflare Pages build variables.

For a future AI feature, place a small authenticated server-side API between the browser and FreeLLMAPI. Store these values only in that server's private secret store:

- `FREELLMAPI_BASE_URL` — private gateway URL ending in `/v1`
- `FREELLMAPI_API_KEY` — unified key copied from the FreeLLMAPI dashboard
- `FREELLMAPI_MODEL` — `auto` or an explicitly selected model

Do not point a public Cloudflare Worker at a laptop's localhost address. A remote deployment needs a private/restricted network path, authentication, rate limits, origin checks, and request-size/time limits before it can safely reach the gateway.

FreeLLMAPI is single-user and intended for personal experimentation. Do not send confidential client documents, privileged communications, personal data, or sensitive legal matter details through free-tier providers.

## Operations

```bash
docker compose logs -f freellmapi
docker compose pull
docker compose up -d
docker compose down
```

Do not use `docker compose down -v` unless you deliberately intend to delete the persistent database volume and all configured provider keys.
