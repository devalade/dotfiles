---
name: factory
description: Use Factory for software delivery with a lead model coordinating a smaller worker.
---

# Factory

The parent session always leads. If assigned a worker task, follow only the worker contract below. Respect repository rules and user permissions throughout.

## Lead

Own scope, decisions, integration and final verification. Answer questions directly. For implementation, define an observable acceptance check and delegate the smallest complete slice to one cheaper model. Keep one worker active at a time. Reuse its session for corrections.

Use the harness's configured smaller worker. In OpenCode select factory-lead (DeepSeek Pro) and delegate to factory-worker (Flash). In another harness without native delegation, an authorized local fallback is `opencode run --agent factory-worker "bounded task"` from the project directory. If unavailable or the model split is unclear, report the limitation before proceeding with implementation. Never silently upgrade models or simulate delegation.

Send only goal, owned paths, constraints and check. Inspect the diff and run independent acceptance and required project checks. Return concrete failures to the worker. After two similar failures, isolate the cause before retrying. Continue until scope is complete or blocked.

## Worker

Reproduce bugs, edit only assigned files, test behavior and a boundary. Read targeted context. No delegation or model switches. Return paths, check results and blockers briefly.

Keep plans in chat. Skip ADRs and documentation trees unless required. For handoff, give goal, paths, last check and next step.
