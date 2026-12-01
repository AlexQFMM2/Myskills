# Spreadsheet imports

Use this workflow for operator-facing bulk imports from Excel or another supported spreadsheet format. Keep the review table, issue counts, and confirmation reachable together. Give wide previews a spacious workspace with bounded table scrolling and room to expand.

## Prepare the input

- Offer a downloadable template next to the file picker. Include business column names, required values, and an example row. Before upload, show the accepted format, file and row limits, and what happens to duplicates and existing values. Where a batch default such as owner is relevant, explain which rows it affects.
- When a record can reference local images or documents, offer two input steps in order. First upload related files in bulk and show each filename and upload result. Then upload the spreadsheet. Let a sheet with no file references go straight to spreadsheet upload.
- Let the operator put an ordinary filename such as `产品1.png` in the product image column. Match it to a unique uploaded file in the current batch. Preview the image thumbnail or document name beside the product. For a missing or ambiguous match, identify the spreadsheet row, column, and filename. Let the operator upload the missing file or explicitly choose the intended one, then recheck affected rows. Commit each association with its confirmed record.

## Preview and correct

- Read and validate automatically after spreadsheet upload. The preview can stage data, but writing business records requires explicit confirmation. Show the original sheet row number, recognizable record identity, planned action, and plain-language issue or outcome.
- Give counts and filters for all rows, rows needing correction, and rows with warnings. Distinguish blocking errors, decisions requiring review, and informational warnings with text. For a possible merge, show the candidate and which values would change or be kept. Require an explicit decision when the match is ambiguous.
- Let the operator edit a row in the preview, skip it, and restore it. Preserve the uploaded sheet and unaffected work. Revalidate the changed row and any dependent rows or groups when a correction, attachment choice, merge decision, or batch default affects the plan.

## Confirm and recover

- Show how many records are eligible and which rows will be excluded. Enable confirmation for a current validated plan with eligible records and all required decisions resolved. Apply the business rule for atomic imports. Where independent rows may succeed, clearly offer to import the eligible subset.
- At commit, enforce permissions, data scope, and current business rules on the server. For large imports, show progress and continue from unfinished work after an interruption. Repeating a submission or retrying failed rows must preserve confirmed records and attachment associations without duplicating them.
- Report actual counts for the applicable outcomes, such as created, updated, merged, skipped, or failed. Keep the row-level results available so the operator can fix a failure and verify the imported records in the list.

## Acceptance examples

- Import a valid sheet without attachments. Verify that preview leaves business records untouched and confirmation creates exactly the eligible records.
- Import a product sheet with a valid image, a missing document, and two candidate files with the same name. Verify the preview identifies the correct row and field, permits repair in place, and links the chosen files to the intended products after confirmation.
- Correct one invalid row and skip another, then recheck. Verify unaffected choices survive, the eligible count updates, and retrying an interrupted import does not duplicate a completed row.
