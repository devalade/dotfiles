# ZeCreator installation

Use the live project list to confirm this inventory. The workspace name and the ZeCreator task project name are identical. Compare IDs before writing. A token limited to one project can hide the other five.

Workspace `01a28e6c-578b-7e85-9d2b-89fbaa02a9a3` on [Orbit](https://orbit.devalade.me).

| Product | Orbit project ID |
| --- | --- |
| ZeCreator | 01a28e6c-578b-7e87-b78a-c82789bfa0af |
| Shipnode | 01a28eb1-6bc2-74d1-92f4-3bbc4030477f |
| Onpair | 01a28eb1-9271-7c7e-9026-5afdbf364c7c |
| Freestack | 01a28eb1-9ba7-747d-928a-9d2860a45f21 |
| ZeAssistant | 01a28eb1-a46a-7340-902e-89b7e3f7c08e |
| Biormin | 01a28eb1-ad18-7b82-9355-438379919018 |

## ZeCreator sources

- Repository `devalade/zecreator`. Resolve its checkout using the Git remote. The Orbit project was renamed from General and retains its original ID and GEN issue prefix.
- Deployment entry point `workers/bookings/wrangler.jsonc`. The Cloudflare Worker is still called `zecreator-bookings` to preserve existing routes and storage. Use the worker config explicitly from the repository root. The root config deploys the website.
- GitHub endpoint `https://zecreator-bookings.devalade.workers.dev/github`. Inspect hooks with `gh api repos/devalade/zecreator/hooks --jq '.[] | {id,active,events}'`. Verify actual deliveries separately. The native GitHub App and the signed event receiver are distinct.
- Cal.com endpoint `https://zecreator-bookings.devalade.workers.dev/cal`. Check the subscription for `devalade/15min` in Cal.com. A synthetic delivery only tests the receiver.
- Owlee MCP `https://metrics.devalade.me/api/mcp`. Site `01a28e02-c5e8-7bf6-be35-f445003ad6dc`, error app `2`, environment `production`. Verify all three monitor IDs against the Worker. The Owlee project called Default includes unrelated sites.
- Orbit MCP `https://orbit.devalade.me/mcp`. Check get_me for the current workspace and project restrictions. The global OAuth session may point elsewhere. Chat rooms are metrics, errors, engineering and sales. Verify write support before promising chat delivery.

## Local validation

Run from the ZeCreator root.

```sh
pnpm lint
pnpm typecheck
pnpm exec oxlint workers/bookings
pnpm exec tsc --noEmit -p workers/bookings
node --test workers/bookings/tests/*.test.ts
pnpm exec wrangler deploy --dry-run --config workers/bookings/wrangler.jsonc
```
