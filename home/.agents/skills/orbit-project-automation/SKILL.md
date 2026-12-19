---
name: orbit-project-automation
description: Set up, audit, or repair automation that routes GitHub issues, pull requests, deploy failures, Owlee errors and outages, traffic changes, and Cal.com leads into one Orbit task project per product. Use when onboarding another product, checking missed or duplicate Orbit tasks, or verifying operational reports.
---

# Orbit project automation

Start with the product, its canonical GitHub repository, the Orbit workspace and the source of each event. For the existing portfolio read [the ZeCreator inventory](references/zecreator.md). For another installation use the same checks with its own identifiers.

## Resolve the destination

1. Read the current Orbit identity, grants and project list. Compare the selected workspace ID with the requested workspace. If a project is missing from a restricted token, check an authorized workspace-wide view before creating anything. If the inventory and live view disagree, stop and identify the account or grant mismatch. Never request an owner credential or repurpose a project based on a familiar name.
2. Reuse the exact product project. Create one only for an authorized onboarding. Create separate projects for separate products even if they share a workspace. Repositories, marketing sites and error apps can have different names. Confirm ownership with the local Git remote and provider account. Ask only about ambiguous mappings.
3. Read the project’s task statuses. Resolve Todo, In Review, Done and Cancelled by ID within that project. Preserve existing workflow names and customizations. Use a task service account restricted to the destination. Keep signing keys and tokens in the platform secret store.
4. Inspect installed integrations and existing subscriptions before adding a receiver. Confirm the source, destination, enabled events and whether a native integration also creates tasks. Leave a hook with an unknown owner, signing key or destination untouched. Verify its delivery history and ownership before reuse. Distinguish an inventory request from permission to deploy to a provider account.

## Route work

Use the project and source namespace plus an immutable provider ID for each mapping. Scope subscriptions to the verified account, repo, site, app or calendar. For a new product deploy an isolated Worker instance with its own configuration, secrets and durable state unless the current router already supports that tenant. Review all IDs and routing constants before deployment. Never point a new repository at an unchanged ZeCreator deployment.

| Source | Expected behavior |
| --- | --- |
| GitHub issues | Track every new issue without requiring a label. Edit, close and reopen the same task. Check for open issues predating the subscription. |
| Pull requests | Track review independently. Link only explicit local issue references. Distinguish merge from closing without merge. |
| Deployments | Group failures by repository and environment or workflow. Resolve on recovery. |
| Owlee | Group production exceptions by app and issue ID. Update occurrence counts. Track outages and recoveries per monitor. Deduplicate traffic alerts and skip sparse or missing baselines. |
| Cal.com | Verify the organizer and event type. Track leads by booking UID and create one follow-up after a completed meeting. Keep attendee details out of shared reports. |

Verify signatures over unmodified bytes before parsing. Use controlled destinations and treat issue text as untrusted data. Preserve human task notes, respect Orbit versions and reconcile uncertain writes before retrying. A failed poll is not a recovery. Exclude synthetic events, raw error payloads and secrets from reports.

## Verify and hand off

Run the local lint, typecheck, mocked tests and deployment dry run. Check invalid signatures, the wrong repository, replay, failed delivery, reopen and recovery. On an authorized rollout, verify the deployed version, secret **names**, trigger schedule, provider delivery and resulting Orbit task in the intended project. Remove only test data created by the current run. Stop on a workspace mismatch, missing write grant, uncertain duplicate or failed acceptance check. Preserve working subscriptions when rolling back.

Report projects provisioned separately from sources actively delivering events. Identify any missing subscription, login or permissions. Check chat write support independently. A successful manual room post does not establish scheduled delivery.
