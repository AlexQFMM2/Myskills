# Overlay interactions

## Choose by task

| Surface | Use and behavior |
| --- | --- |
| Tooltip | Use sparingly for short supplemental button or icon hints. Show after 300 ms of pointer hover and on keyboard focus. Keep it open as the pointer moves onto it and allow Escape to dismiss it. Give touch users a visible or tappable way to obtain essential information. |
| Toast | When an action needs brief feedback, show one slide-in notification (e.g. “已复制” after copying a table value). Omit duplicate inline announcements. Preserve typing focus and the current task. Field validation belongs beside the field. For operation or API failures, use the shared, persistent error card with copy and dismiss controls as specified by application-error-handling when available. |
| Popover | Anchor a few choices or short inputs to the triggering control, e.g. a share destination or a rejection reason. Flip when the preferred side lacks space, then shift or constrain the panel to the visible area. Reposition on scroll or resize. Preserve a typed reason or confirm discard on dismissal. A subtle spring suits entry. |
| Drawer | Use for a focused task that benefits from seeing the source page or for a long, single-stage form. When the user must also interact with the source page, use a non-modal drawer. Let long content scroll while save and cancel remain reachable. A subtle spring suits entry. Use a dedicated workspace for multi-stage editing. |
| Modal dialog | Use for a short decision that must be resolved before continuing, including an explicit cancel path when appropriate. For a consequential action, name the target, impact, and confirming action even if only one field is required. A focused image gallery can also use a modal. Prefer an entry scale from 0.95 to 1.0 with duration set separately. |

Use the project's shared motion settings and honor reduced-motion preferences across all surfaces. On mobile, account for safe areas and the soft keyboard so the active field and primary controls stay reachable.

## Stack, focus, and dismissal

- Use the design system's overlay host, portal container, or native presentation facility. Place a newly opened dialog above the previously active dialog and its backdrop, even if their components mount in separate branches. For a nested modal, the intended order from back to front is parent backdrop, parent dialog, child backdrop, child dialog. Its own select menu, calendar, popover, or image viewer must open above it.
- Verify pointer hit testing and focus scope as well as paint order. If a picker is clipped, hidden behind a backdrop, or visible but unclickable, check its portal target, stacking context, native top-layer placement, and which layer owns the focus trap. Raising a local CSS z-index alone cannot lift a child out of its stacking context.
- Opening a modal moves focus inside and makes the background inert. Treat its portaled controls as part of the active interaction for focus and outside-click handling. A child modal takes over the focus trap while open. Non-modal drawers keep the intended background controls reachable. A tooltip, toast, or background failure announcement preserves the editing focus.
- Route Escape or dismissal to the active top layer only. If it needs a discard decision, keep its parent open throughout. Consume the event that dismisses a child before it can close the parent or activate a control underneath. A click inside a child picker counts as inside its parent workflow. Restore focus to the trigger, or to the next logical control if it disappeared. Keep the parent's input, selection, and scroll position.
- Bind a record editor or confirmation to the record identity captured when opened. A sorted, refreshed, or virtualized row may now represent a different record. An anchored popover follows its original trigger or closes if the trigger disappears. For asynchronous loads, accept a result only while it still belongs to the current open instance, target, and search. A late result for an old record or query must not overwrite the current view.

## Interaction checks

Exercise the checks that match the changed path using real pointer, touch, or keyboard input.

- Open a user picker from a partially filled drawer. Actually click its search field, type, and tab through its controls. Press Escape once. Verify that only the picker closes, focus returns to its trigger, and the drawer retains input and scroll. On a narrow screen, open the soft keyboard and complete selection and save.
- With a rejection popover open, dismiss it by tapping over the underlying “通过” action. Verify that dismissal performs no approval, preserves the reason or prompts to discard it, and leaves the parent open. While typing a reason, trigger a background error and continue typing in the same field.
- Open record A, close it, and open B before A's read completes. Deliver A's response last and verify B's title, fields, and save target. Repeat with two search terms returned out of order. Refresh or reorder the list under an open action and verify that it never switches targets.
