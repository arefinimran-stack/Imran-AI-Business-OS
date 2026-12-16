# Remote VPS deployment using Cloudflare Tunnel

This is the recommended remote pattern for a small private gateway when the application is hosted on Vercel:

- Run FreeLLMAPI on a Linux VPS with Docker Compose.
- Keep FreeLLMAPI bound to the Docker network / loopback; do not publish port 3001 to the public internet.
- Run `cloudflared` as an outbound-only tunnel connector.
- Put Cloudflare Access in front of a dedicated hostname and require a Service Token.
- Store the Access Service Token and FreeLLMAPI unified key only in the Vercel server-side environment.
- The browser never receives either credential.

This guide does not create a VPS, Cloudflare account, DNS record, Access policy, or paid subscription. Confirm provider pricing before provisioning. Do not paste tokens into GitHub or chat.

## 1. VPS requirements

Use a supported Ubuntu LTS VPS with Docker Engine and the Docker Compose plugin. For a single-user test gateway, start with at least 1 vCPU and 1 GB RAM; 2 GB is preferable if the provider/model workflow or dashboard needs more headroom. Choose a region with reliable connectivity to your app and model providers. Enable provider firewall rules and SSH-key-only administration.

The VPS is a separate server from Vercel. Do not assume the existing `fly.toml` deploys this gateway.

## 2. Create a Cloudflare Tunnel and Access policy

In Cloudflare Zero Trust:

1. Create a named tunnel, for example `advisor-freellmapi`.
2. Add a public hostname such as `llm-gateway.example.com` (replace with a domain you control).
3. Set its service target to `http://freellmapi:3001` when the tunnel connector runs in the same Compose network.
4. Create a Cloudflare Access application for that hostname.
5. Create a Service Auth policy that requires a Cloudflare Access Service Token. Do not create an allow-everyone policy.
6. Create a Service Token and copy its client ID and secret directly into the Vercel server-side secret store. The secret is shown only at creation time.

Do not expose the FreeLLMAPI dashboard on this hostname. If dashboard access is needed, use a separate hostname protected by a human identity policy and MFA, or use an SSH tunnel.

## 3. Prepare the gateway on the VPS

Clone this repository and check out the reviewed gateway branch. From `infra/freellmapi`, create `.env` with a new 32-byte encryption key. Keep the file mode at 600 and back it up securely. Add the Cloudflare Tunnel token as `CLOUDFLARE_TUNNEL_TOKEN` in the same local `.env` file. Neither value belongs in Git.

Start the gateway and tunnel with:

```bash
docker compose -f docker-compose.yml -f docker-compose.tunnel.yml up -d
docker compose ps
docker compose logs --tail=100 freellmapi cloudflared
```

The overlay keeps the tunnel connector on the internal Compose network. Do not open TCP 3001 on the VPS firewall. Keep SSH restricted to your management IP where practical.

## 4. Configure the Vercel application (server-side only)

After the hostname is protected by Access, add these environment variables to the actual Vercel project that will host the authenticated API route:

- `FREELLMAPI_BASE_URL=https://llm-gateway.example.com/v1`
- `FREELLMAPI_API_KEY` = the unified API key generated in the FreeLLMAPI dashboard
- `FREELLMAPI_MODEL=auto`
- `CLOUDFLARE_ACCESS_CLIENT_ID` = Service Token client ID
- `CLOUDFLARE_ACCESS_CLIENT_SECRET` = Service Token secret

All five values must be server-side environment variables. Never prefix them with `NEXT_PUBLIC_`. Never place them in static HTML, browser JavaScript, client-side configuration, logs, or GitHub Actions output.

The server route must send the Cloudflare Access headers (`CF-Access-Client-Id` and `CF-Access-Client-Secret`) as well as the FreeLLMAPI Bearer token. It must independently authenticate the signed-in user, apply an explicit user/org allowlist, validate request size and message structure, set a short timeout, and enforce durable per-user quotas before forwarding a request.

## 5. Validation sequence

1. Confirm tunnel connector is healthy.
2. Confirm the public hostname returns an Access challenge without Service Token headers.
3. Confirm a request with the Service Token reaches the gateway but cannot access the dashboard.
4. Add one provider key in the FreeLLMAPI dashboard and test a harmless synthetic prompt.
5. Add a second independent provider before testing failover.
6. Test invalid credentials, oversized input, timeouts, provider rate limits, and fallback.
7. Only then enable the application API route for an allowlisted test user.

Do not use confidential client files, privileged communications, personal data, or sensitive case facts in testing. Free-tier model providers may retain or process submitted prompts under their own terms.

## 6. Cost and approval boundary

The repository change is free. A VPS may incur recurring charges, and provider API quotas or paid tiers may apply. No server has been purchased or provisioned by this guide. Obtain explicit approval for any paid VPS, domain, upgrade, or provider spend before activating it.
