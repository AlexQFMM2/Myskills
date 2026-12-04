---
name: admin-ui-usability
description: Design, implement, or review admin and staff interfaces, including filterable tables, row actions, media previews, data entry, account linking, permissions, feedback, and auditability. Use for moderation, configuration, and other operational workflows.
---

# Admin UI Usability

Design an operational workspace around the target user's job, not around database columns or API shapes. A successful admin page makes the current situation, next action, result, and responsibility clear without developer explanation.

## Start From the Task

Identify:

- Target role and the job they came to complete.
- Current state, business conclusion, risk, and next responsible role.
- The one primary action available in each state.
- Required evidence, permissions, validation, confirmation, and audit trail.
- What belongs on the first screen versus details, history, or advanced settings.
- Whether the role needs to bring in spreadsheet records or take selected or filtered records out in bulk. Evaluate import and export separately.

If this task model is unclear, do not compensate by placing every field and endpoint action on one page.

## Page Hierarchy

- Lead with page purpose, current state, business conclusion, next step, and one primary action.
- Demote low-frequency actions; move raw source material, full history, diagnostics, and secondary configuration into clearly named detail areas.
- Use customer or operator language. Do not expose internal action names, schema terminology, stack traces, or transport errors.
- Add subtitles, translated taglines, step explanations, and standing usage hints only when the developer explicitly specifies them, in any language. Put units and input constraints in the relevant control or label.
- Keep one main vertical scroll owner. Bound independent scrolling for a large table, report, or code/data viewer rather than nesting uncontrolled same-direction scrolling.
- Use drawers and dialogs for focused tasks. Move long-running or multi-stage editing to a dedicated page or workspace.

For list pages, apply the [table, filter, and row action patterns](references/task-oriented-admin.md#tables-filters-and-details), including the image gallery when a field contains multiple images. For overlay choice, nested pickers, and dismissal behavior across desktop and mobile, use maintainable-ui-engineering when available.

## Actions and State

- Derive available actions from an explicit state machine. Show only legal actions for the current state, and validate the transition again on the server.
- Wire row actions such as “Set as primary contact” or “Approve” directly to the corresponding API action. Send the target ID and only the inputs that action requires. After a successful switch, refresh both the previous and new primary contact indicators.
- Emphasize one primary action per state. Explain why unavailable actions are hidden or disabled when that information helps the operator.
- Show the current business state and the available next action. Identify the next responsible role in cross-role workflows.
- Destructive or high-impact actions require clear confirmation, affected scope, and a reason when the business process needs one.
- Prevent duplicate submission and stale concurrent updates. Preserve actor, time, target, outcome, and necessary reason for auditable operations.

## Business-Friendly Input

For foreign-key pickers, amount and order fields, and creating a user from a business form, follow the [form patterns](references/task-oriented-admin.md#forms-and-structured-editors). For resource selection, image specifications, replacement, and pending uploads, follow the [upload patterns](references/task-oriented-admin.md#uploads-and-long-running-work). The same reference covers permissions, exports, and audit history.

For operator-facing spreadsheet imports, use the standard workflow for templates, row preview, correction, and confirmed import. When rows reference local images or documents, start with a batch upload of the related files. See the [spreadsheet import workflow](references/spreadsheet-import.md).

Never make ordinary operators type or edit:

- Foreign keys, UUIDs, resource keys, permission keys, idempotency keys, stable codes, or internal enum values.
- JSON, YAML, SQL, regular expressions, request bodies, templates, or database-shaped objects.
- Storage paths or minor currency units.

Generate these values, derive them from business input, or provide a constrained selector/editor. Advanced technical controls, when genuinely required, belong in a separately permissioned expert area with validation and risk explanation.

Prefer drag or move controls for ordering. When numeric priority is a business input, label its direction and how ties are resolved.

## Feedback and Recovery

Cover loading, empty, partial, error, retry, disabled, submitting, queued, processing, success, and failure states as applicable. Opening a page, filtering, changing pages, and successful automatic refreshes are silent by default. Update the affected controls and records as their state changes.

When an operator needs an outcome notification, prefer one popup per outcome. For example, after approval, show “审核成功” once and update the row status to “已通过”. Omit any additional success banner or inline message. Keep field validation beside the input. For an operation failure, explain the cause when known and the next step in the shared error notification.

When an operation fails or its outcome is uncertain, use the application-error-handling skill when available for shared notifications, diagnostic copying, and recovery that preserves the operator’s work.

## Acceptance

Test with the actual target role and permissions. The user must be able to find the entry, understand the state, complete the main task, confirm the result, and know the next responsible party without developer guidance. Also inspect density, scroll ownership, empty/error states, destructive flows, long content, and narrow-screen reachability.

Check new secondary copy against the developer's request. Exercise a routine list interaction and an action that needs feedback. Verify the list interaction is quiet, the action produces one popup, and the record shows the confirmed state.
