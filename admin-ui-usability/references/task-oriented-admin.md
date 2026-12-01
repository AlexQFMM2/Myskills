# Task-Oriented Admin Patterns

## Forms and Structured Editors

- Ask for a business value at the step where someone needs it. Reuse known values, derive reliable defaults, and show dependent fields when their controlling choice makes them relevant.
- Replace foreign-key input with a searchable selector showing recognizable business identity.
- Replace stable codes and slugs with system generation or derivation plus uniqueness validation.
- Use date, time, range, enum, address, user, file, image, and monetary controls that match the business value.
- Display money in the operator's normal major unit while converting safely at the system boundary.
- Replace nested JSON with repeatable rows, structured sections, sortable items, condition builders, or a step editor.
- Put errors next to the responsible field and also provide a useful summary when the form is long.
- Keep system timestamps, internal IDs, version fields, and audit columns out of ordinary edit forms.

Complex editors need completeness checks before publication, server-side validation, and a way to locate the exact invalid section. A large text area with sample JSON is not a business editor.

### Create or select a linked system user

- When an operator registers someone who needs an account, offer “Create and select user” at the account field alongside searchable “Select existing user”. Make creation visible immediately when new accounts are the usual case. For assignments to existing staff, a searchable picker alone can be appropriate.
- Keep the business form open. Reuse name, phone, or other identity data already entered when applicable, and ask only for missing account details required by the existing provisioning flow. On success, select the returned account, show a recognizable identity, and return focus to the business form. Preserve the draft and previous selection on cancellation or failure.
- Enforce account creation and linking permissions independently, with the same server-side identity, role, and scope rules as user management. Keep selection available to operators who can link existing accounts. If a unique identifier is already registered, offer an authorized match for explicit selection. A shared name alone is insufficient to link accounts.
- If account creation succeeds before the business record is saved, communicate which step succeeded. Keep the confirmed account selected when the business save fails so a retry reuses it.

## Tables, Filters, and Details

- Choose columns by decisions the operator makes, not by every available response field.
- Group closely related values in one cell, with a prominent identifier and a quieter secondary line. Keep the gap within a group smaller than the separation between records. Put shared instructions once near the relevant control. Check spacing with several consecutive rows of realistic data.
- Keep filters grouped, spaced, and responsive; preserve active filters and make clearing them obvious.
- Localize the entire date picker, including month and weekday names, buttons, and placeholders. For range filters, offer shortcuts suited to the work (e.g. today, last 7 days, this month, last month) alongside a custom range. Use the same business time zone and date boundaries for the list and its export.
- Let the table own horizontal or bounded data scrolling without creating an extra whole-page horizontal scroll.
- Use recognizable customer labels and values. Hide or demote UUIDs, raw enums, redundant timestamps, and diagnostic metadata.
- An overview should summarize conclusion, progress, risk, next step, and pending work—not repeat all fields.
- Split long detail views by real tasks or information purposes. Do not merely distribute the same field dump across tabs.

### Editing from a table row

- Put frequent, focused edits next to the value being changed. For example, a stage badge with a chevron opens a selector, while a pencil beside the tags opens a searchable multi-select with existing choices checked. Show a plain value for read-only records. Keep managing the shared tag catalog separately permissioned from tagging a record.
- Let the operator save or cancel the change in context. Use the same transition rules, record permissions, and version checks as the detail view. Ask for a reason on transitions that require one. After saving, show the confirmed value and preserve filters, page, and scroll position where possible. If the row leaves the current filter, explain where it went. On failure, keep the edit available and explain how to retry or refresh a conflicting change.

## Permissions and Data Scope

- Group permissions by business page and show its view and action permissions together.
- Grant import and export independently. On the server, enforce the permitted records and fields for each operation, including update permission when an import changes existing records. Name the export scope in the action, such as “Export selected (12)” or “Export filtered results”, and apply that scope across pagination.
- Basic page loading must depend only on the page's declared base access; missing optional action permission should not break the whole page.
- Keep navigation visibility, button availability, API authorization, and server enforcement aligned to one permission source.
- Treat permission and data scope separately: permission answers which action is allowed; scope answers which records are accessible.
- Return and display only fields needed by this role and task. Frontend hiding is not sensitive-data protection.

## Uploads and Long-Running Work

- Explain accepted types, count, per-file size, and total size before selection.
- Validate obvious problems client-side and enforce limits server-side.
- For batches, show per-item progress and failure; do not roll back unrelated successful items unless the operation is truly atomic.
- Represent asynchronous work as queued, running, succeeded, or failed, with controlled retry and a stable operation identity.

## Audit and Change History

Summaries should answer “who did what, when, to which object, and with what result?” Use business field names. Put before/after values in a focused comparison view and mask sensitive fields by default. Do not expose internal action names, raw snapshots, or JSON as the primary customer-facing history.

## Review Scenarios

- Role can open the page with only its documented base permission.
- Missing optional permissions affect only the corresponding operations.
- Each state exposes only its legal primary and secondary actions.
- From a filtered list, change a stage and edit tags without opening the record detail. Check the saved result, a required-reason transition, and the read-only view with the corresponding role.
- Destructive action communicates impact and creates an audit record.
- Searchable selectors handle large candidate sets and show recognizable labels.
- Start a new worker profile, enter contact details, create the account from that form, then save the profile. Verify the account is preselected, the draft survives, and retry produces one linked account. Repeat with an existing account and with a role that can only select.
- Empty, failed, partial, duplicate-submit, stale-update, and success flows remain understandable.
- Long tables, long labels, and narrow viewports preserve access to the main action.
