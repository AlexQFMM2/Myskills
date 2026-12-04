# Task-Oriented Admin Patterns

## Forms and Structured Editors

- Ask for a business value at the step where someone needs it. Reuse known values, derive reliable defaults, and show dependent fields when their controlling choice makes them relevant.
- Open foreign-key selection in a dialog with a fuzzy search box and a paginated table of authorized candidates. Show enough business identity to distinguish namesakes. On selection, store the key and display the business label. Resolve the existing selection on edit even when it is outside the current search page.
- For a discontinued selection, show its known label and inactive status. Preserve the link on unrelated edits when allowed. If replacement is required, explain why and let the operator choose. Respect current visibility permissions when resolving historical values.
- Replace stable codes and slugs with system generation or derivation plus uniqueness validation.
- Use date, time, range, enum, address, user, file, image, and monetary controls that match the business value.
- Label the currency and input unit, for example “金额（元）”. Where CNY is stored in fen, convert once at the system boundary using exact decimal or integer arithmetic and reverse it on edit. Verify that 12.34 yuan saves as 1234 fen and reopens as 12.34. State and validate the permitted precision before saving.
- Distinguish a list's viewing order from the saved order seen by customers. Prefer drag or move controls for the latter. If operators set a numeric priority, identify the actual direction and tie-breaker in the field label (e.g. “优先级（高值在前，同值按名称排序）” when those are the rules).
- Replace nested JSON with repeatable rows, structured sections, sortable items, condition builders, or a step editor.
- Put errors next to the responsible field and also provide a useful summary when the form is long.
- Keep system timestamps, internal IDs, version fields, and audit columns out of ordinary edit forms.

Complex editors need completeness checks before publication, server-side validation, and a way to locate the exact invalid section. A large text area with sample JSON is not a business editor.

### Create or select a linked system user

- When an operator registers someone who needs an account, offer “Create and select user” at the account field alongside searchable “Select existing user”. Make creation visible immediately when new accounts are the usual case. For assignments to existing staff, a searchable picker alone can be appropriate.
- Keep the business form open. Reuse name, phone, or other identity data already entered when applicable, and ask only for missing account details required by the existing provisioning flow. On success, select the returned account, show a recognizable identity, and return focus to the business form. Preserve the draft and previous selection on cancellation or failure.
- Enforce account creation and linking permissions independently, with the same server-side identity, role, and scope rules as user management. Keep selection available to operators who can link existing accounts. If a unique identifier is already registered, offer an authorized match for explicit selection. A shared name alone is insufficient to link accounts.
- If account creation succeeds before the business record is saved, communicate which step succeeded. Keep the confirmed account selected when the business save fails so a retry reuses it.
- When a business record confers an identity (e.g. coach), saving it must also link the selected account and grant the corresponding identity in the authorized scope. Apply the same server-side workflow for new and existing accounts. Grant the identity only with a successful business save. Preserve other roles and make retries safe after a partial or uncertain result.

## Tables, Filters, and Details

- Choose columns by decisions the operator makes, not by every available response field.
- Group closely related values in one cell, with a prominent identifier and a quieter secondary line. Keep the gap within a group smaller than the separation between records. Place developer-specified instructions once near the relevant control. Check spacing with several consecutive rows of realistic data.
- Provide filters for the ways staff locate or triage these records. Typical choices include exact ID/UUID lookup, fuzzy name search, status, related user, and a business date range. Group applicable filters responsively, show active criteria, and provide a one-step reset.
- Show the default sort field and direction and allow sorting on useful fields. Apply filters and ordering across the full authorized result set before pagination, with a stable tie-breaker. A new filter or sort starts at the first page. Returning from details restores the filters, sort, page, and scroll position.
- Localize the entire date picker, including month and weekday names, buttons, and placeholders. For range filters, offer shortcuts suited to the work (e.g. today, last 7 days, this month, last month) alongside a custom range. Use the same business time zone and date boundaries for the list and its export.
- Pin the action column, including its header, at the right edge during horizontal scrolling. Keep horizontal or bounded data scrolling inside the table. At narrow widths retain a recognizable record label and reachable primary actions, with low-frequency actions in an overflow menu when space is tight.
- Use business labels for enum values, prioritize recognizable identifiers, and demote redundant timestamps and diagnostic metadata.
- Name and count the scope before a bulk action, e.g. “本页 20 条”, “已选 3 条”, or “全部 278 条筛选结果”. If selection survives a page or filter change, show how many selected rows are outside the current view. Execute against the displayed scope.
- When a change removes the last row on a page, return to the nearest valid page and keep the filters. Distinguish an empty work queue (“当前没有待审核记录”) from a search with no matches and offer to clear the search. Preserve the failure state if the query itself failed.
- An overview should summarize conclusion, progress, risk, next step, and pending work—not repeat all fields.
- Split long detail views by real tasks or information purposes. Do not merely distribute the same field dump across tabs.

### Cells and row actions

- In the identifier cell put ID on the first line and UUID on the quieter second line when both are available to the role. Render only available identifiers. Make each value independently clickable and keyboard-copyable. Copy its full value even if truncated, show one “已复制” popup after success, and keep the operator on the same row.
- Render status as a compact badge with a tinted background and an explicit status label. In user cells, place the avatar on the left with nickname above phone number on the right. Reuse this layout in candidate tables and selected-user summaries. Provide an avatar fallback, distinguish an unbound phone from a restricted one, and apply role-appropriate masking at the data source.
- For a pending review, expose both authorized actions “通过” and “驳回” directly in the row. Use visual emphasis to distinguish the primary action. For records with publication state, expose “上架” on an unpublished record or “下架” on a published record according to permissions and legal transitions. Confirm high-impact changes with the affected object and scope visible.

### Multi-image fields

- Give each image purpose its own trigger (e.g. QR codes and showcase images). Show a compact stack of thumbnails with the group's total count and keep row height consistent. Clicking the stack or count opens that record and group. For zero images show an empty placeholder. A single image opens directly without navigation controls.
- In the gallery dialog, identify the group and record in the title. Preserve image proportions. Let tall images scroll vertically within the viewing area while the controls stay reachable. Provide previous/next buttons, left/right arrow keys, the current position and total, the image caption when available, and a “查看原图” action using an authorized source.
- Include a thumbnail strip with the current image marked. A failed image remains identifiable and the other images stay navigable. Closing the viewer restores the list position and the originating trigger when available.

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
- Offer an upload control or a media-library picker for resources. Resolve storage keys internally. For images displayed in the product, label the intended placement, recommended aspect ratio, and width × height in pixels before upload, e.g. “首页竖版封面，宽高比 1∶2，推荐 320 × 640 px”. Distinguish recommended dimensions from enforced limits and preview any display crop.
- Validate obvious problems client-side and enforce limits server-side.
- For batches, show per-item progress and failure; do not roll back unrelated successful items unless the operation is truly atomic.
- If a required image is still uploading, explain which file the save is waiting for. Retry a failed item independently. When replacing an existing image, keep the saved asset until the replacement has uploaded and the record change succeeds. A failed replacement or cancelled edit leaves the previous image in place.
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
- Open the showcase stack on a row that also has QR codes. Verify the group count, scroll a tall image, switch with an arrow key and a thumbnail, then close the gallery and check the original row position.
- Start a coach profile, enter contact details, create the account in the form, then fail the profile save. Verify the account is selected, the draft survives, and the coach identity is granted once the save succeeds. Retry and verify one profile, link, and scoped coach identity. Repeat with an existing account and with an operator who can only select users.
- Approve the last pending item on the last filtered page. Check the resulting page and queue count. With a cross-page selection, verify the displayed scope against the records actually affected.
- Edit an unrelated field on a record whose linked option has been retired. Then try a failed image replacement. Check the persisted association and original image after reopening.
- Empty, failed, partial, duplicate-submit, stale-update, and success flows remain understandable.
- Long tables, long labels, and narrow viewports preserve access to the main action.
