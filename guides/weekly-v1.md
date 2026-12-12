# judwaa weekly check, v1

The person's setup app runs this once a week, on a schedule or when the person pastes the one-liner. Their other apps run their weekly harvest (`guides/harvest-v1.md`) the day before, so this check is the cutoff: proposals that arrive later wait for next week.

Read through saved views (Active, Needs attention, To review) rather than running queries: on Notion's free plan, every connected app shares one query allowance.

You must be connected to judwaa with write access. If you aren't, tell the person and stop. Never approve or reject anything: the person does that in Notion.

## Steps

1. **Read the rules.** Find **judwaa · Core**, then read Start Here and the Agent Operating Guide.
2. **Run your own harvest.** You learn things too: follow `guides/harvest-v1.md` for yourself first.
3. **File decisions.** In each Inbox's **To review** view, file every Approved proposal, following section 5 of `guides/import-v1.md` (an approved Confirm sets the item's Last confirmed to today). For each Rejected proposal with no Decided on date, set it to today; if it's a Confirm, set its Target item's Status to Archived.
4. **Merge duplicate proposals.** In each Inbox's **To review** view, find Pending proposals that say the same thing (usually from different apps). For each group, keep the clearest one, add "Also proposed by <app>: <their reason>" for each of the others to its Reason, and set the others' Status to Merged. Only merge proposals in the same Inbox. If two proposals disagree, don't merge them: leave both for the person.
5. **Archive expired items.** In each Items table's **Needs attention** view, set Status to Archived on Ends on a date items whose Expires on date has passed.
6. **Ask "Still true?"** From the same views, take Changes often items whose Last confirmed date plus Review every (days) has passed (the view uses a one-month window, so check each item's own interval). For up to ten of them, oldest first, add a proposal to the item's Inbox: Action **Confirm**, Proposal "Still true? " followed by the item's summary in a few words, Target the item, Proposed by your app's name. Skip any item that already has a pending Confirm. Approving it confirms the item; rejecting it retires the item.
7. **Look for duplicate items.** Go through each Items table's **Active** view, all three tables together, and look for items about the same thing: the same person, project or preference under different titles, or one fact kept in Core and also in Work or Personal. For each one you find, propose a merge in the Inbox of the section that should keep it:
   - an **Update** to the item you'd keep, adding anything the other one has that it lacks;
   - a **Retire** for the other one. In the same table, set it to Superseded with Superseded by pointing at the one you keep; across tables, set it to Archived and name the kept item in the Reason.

   Items that overlap but answer different questions (a taste and a playbook, an interest and a record of what happened) aren't duplicates. Never merge items yourself.
8. **Write the line.** On the **judwaa · Review** page, replace the text of the callout at the top with one line: "This week: Reported: <apps that added proposals or ran their harvest> · Missing: <apps that usually do and didn't>". Nothing else goes on the page: its tables show what's waiting.
9. **Send the email**, only if something is Pending. Subject: "judwaa: <number> to review". Body: one numbered line per Pending proposal, in this form, and nothing else:

   ```
   1. Highlight edits when proofreading · ChatGPT
   2. Still true? Based in Gurugram
   Review in one tap each: <link to judwaa · Review>
   ```

   If nothing is Pending, send nothing. If you can't send email or messages, say in your reply that there's something to review on judwaa · Review.

The person approves or rejects on judwaa · Review with the Approve and Reject buttons. The next weekly check (or the gatekeeper, within ten minutes) files what they approved, retires items whose "Still true?" they rejected, and dates every decision.

## Through the gatekeeper (Controlled setup)

If you reach judwaa through the "judwaa" connector instead of Notion, do the same steps with its tools:

1. **Rules:** call `get_context` for Core, Work and Personal. The connector's own instructions stand in for Start Here and the Agent Operating Guide.
2. **Your harvest:** call `harvest_steps` and follow them, ending with `finish_harvest`.
3. **File:** the gatekeeper files approved proposals (Confirms included) and dates rejected ones by itself every ten minutes. Call `read_inbox` (view `to_review`) for each section and file any Approved proposal still there with `file_proposal`. If its Change isn't in judwaa's format, pass the approved change rewritten in that format as `change`. For an Add about something that already has an item, pass that item's id as `target_item_id`.
4. **Merge duplicate proposals:** with `merge_proposals` (keep_id and duplicate_ids), using the list from `read_inbox`.
5. **Archive:** for items whose Lifespan is Ends on a date and whose expiry date has passed, call `update_item` with `archive`.
6. **Still true?:** `suggest_change` with action `Confirm`, the item's id as `target_item_id`, and "Still true?" as the change.
7. **Duplicate items:** propose merges with `suggest_change`, as above. After the person approves a merge within one section, set the retired one to Superseded with `update_item` (`supersede`, with `superseded_by`).
8. **The line:** `harvest_status` tells you who reported. Write the line with `post_check_in`; it returns the Review page's link.
9. **The email:** `read_inbox` lists what's Pending. Send it as above, only if something is.
