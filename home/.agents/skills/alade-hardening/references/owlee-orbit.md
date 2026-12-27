# Logs and alerts on Owlee and Orbit

Default tools for Alade's own apps. For a client's app, use what they already
run. Facts checked on 2026-12-27 against the Owlee 0.1.0 and Orbit docs; check
again after an upgrade.

| Job | Tool | Address |
|---|---|---|
| Store and search security logs | Owlee | `https://metrics.devalade.me` |
| Let an agent query logs | Owlee MCP | `https://metrics.devalade.me/api/mcp` |
| Team alert | Orbit chat webhook | `https://orbit.devalade.me/api/v1/hooks/chat/<id>/<secret>` |
| Follow-up work | Orbit task | Orbit MCP or API |
| Wake someone up | ntfy | A protected topic |

## Send logs

Create one telemetry source per app in Owlee, then set:

```bash
OTEL_EXPORTER_OTLP_ENDPOINT=https://metrics.devalade.me/otlp
OTEL_EXPORTER_OTLP_HEADERS="Authorization=Bearer <source token>"
```

- OTLP over HTTP only, protobuf or JSON. No gRPC.
- Put event fields in attributes (`security.event`, `user.id`, `tenant.id`,
  `client.address`, `http.route`), so `security.event:tenant_denied` is
  searchable. A record keeps at most 64 attributes and a 16 KiB body.
- Send from the server only. On Workers, send in `waitUntil` with a timeout. A
  logging failure must never fail the user's request.
- The default quota is 1,000,000 records a day per source. Past it Owlee returns
  429 and the logs are lost, so an attacker can drown them. Use a separate source
  for security events, and aggregate repeated rate-limit hits.
- **Retention is 7 days by default.** That is short for an investigation. Suggest
  `OWLEE_LOG_RETENTION_DAYS=30` after checking disk space. It applies to the whole
  server, so ask first. One search covers at most 7 days.

## Alert

Owlee 0.1.0 has no alerts on log queries; its design spec lists them as later
work. It does alert on uptime, heartbeats and new or returning errors. Use two
paths:

1. **Immediate.** When the app itself detects something critical, such as a
   cross-tenant attempt, it writes the log and queues an alert to the Orbit
   webhook, plus ntfy if someone must wake up.
2. **Scheduled.** A Worker cron runs every 5 minutes, searches Owlee with a
   read-only token, compares counts with thresholds in code, and posts to Orbit.
   Start from the `orbit-project-automation` skill, which already polls Owlee.

Rules for both:

- Send one alert per event type and tenant per time window. Later hits update the
  count. Orbit accepts 60 messages a minute per webhook, then returns 429.
- Create an Orbit task only for something a person must act on.
- An Orbit webhook message makes no Inbox item, so do not rely on it alone at
  night. Send critical alerts to ntfy too.
- Escape log values before posting. A user agent containing `<!channel>` would
  otherwise notify everyone. Leave out secrets and customer data.
- Add an Owlee heartbeat for the cron, so a dead checker raises an alert. Also
  add an outside uptime check for Owlee itself, because it cannot report its own
  outage.

## Agent access

```bash
claude mcp add --transport http owlee https://metrics.devalade.me/api/mcp \
  --header "Authorization: Bearer <read-only token>"
```

- Give the agent a token with only `telemetry:read` (add `errors:read` for error
  issues), limited to the app's project, with an expiry.
- The operation is `search_logs`. It covers the last 15 minutes unless `from` and
  `to` are set, in Unix milliseconds.
- The Orbit MCP connection can create tasks but only read chat. Chat alerts need
  the webhook.
- The Orbit webhook URL is a secret. Keep it, the Owlee tokens and the ntfy token
  in the platform secret store, never in the repo, logs or a chat.

## If the host is the target

Owlee and Orbit are self-hosted, so harden them as well: keep them updated,
require strong sign-in, and back them up. Do not run them on the same server as
the app they watch. If that is the case today, tell the owner: whoever takes the
server can also erase the evidence.

## Proof

- [ ] A test event is found in Owlee by its `security.event` attribute
- [ ] A test cross-tenant attempt reaches Orbit and ntfy
- [ ] A repeated event sends one alert, not hundreds
- [ ] Stopping the cron raises the heartbeat alert
- [ ] The app still answers when Owlee and Orbit are unreachable
