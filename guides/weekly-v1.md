# judwaa weekly check, v1

The person's setup app runs this once a week, on a schedule or when the person pastes the one-liner. Read through saved views (Active, Needs attention, To review) rather than running queries: on Notion's free plan, every connected app shares one query allowance.

You must be connected to judwaa with write access. If you aren't, tell the person and stop. Never approve anything on their behalf.

## Steps

1. **Read the rules.** Find **judwaa · Core**, then read Start Here and the Agent Operating Guide.
2. **File approved proposals.** In each Inbox's **To review** view, file every Approved proposal, following section 5 of `guides/import-v1.md`.
3. **Archive expired items.** In each Items table's **Needs attention** view, set Status to Archived on Ends on a date items whose Expires on date has passed.
4. **Find items due for review.** From the same views, take Changes often items whose Last confirmed date plus Review every (days) has passed. The view uses a one-month window, so check each item's own interval.
5. **Look for duplicates.** Go through each Items table's **Active** view, all three tables together, and look for items about the same thing: the same person, project or preference under different titles, or one fact kept in Core and also in Work or Personal. For each one you find, propose a merge in the Inbox of the section that should keep it:
   - an **Update** to the item you'd keep, adding anything the other one has that it lacks;
   - a **Retire** for the other one. In the same table, set it to Superseded with Superseded by pointing at the one you keep; across tables, set it to Archived and name the kept item in the Reason.

   Items that overlap but answer different questions (a taste and a playbook, an interest and a record of what happened) aren't duplicates. Never merge anything yourself.
6. **Write the check-in.** Keep it short:
   - **Waiting for you:** pending proposals, as a count per section plus their titles.
   - **Still true?** Up to ten items due for review, oldest first, one line each: the item's summary, then "still true, changed, or drop?"
   - **Archived:** what you archived this week.
   - **Possible duplicates:** the merges you proposed, one line each, so the person can approve or reject them in the Inbox.
7. **Deliver it.**
   - Create a page inside judwaa · Core titled "Check-in" followed by today's date, holding the check-in text.
   - If you can send the person an email or a message, send them the same text with the subject "judwaa weekly check-in".
   - If you can't, tell them in your reply that the check-in is on that page.
8. **Act on their answers**, whenever they reply:
   - **Still true:** set Last confirmed to today on that item. Their answer counts as approval for this change only.
   - **Changed:** propose an Update in the right Inbox with what they told you.
   - **Drop:** propose a Retire.

   Then tell them what you did.

## Through the gatekeeper (Controlled setup)

If you reach judwaa through the "judwaa" connector instead of Notion, do the same steps with its tools:

1. **Rules:** call `get_context` for Core, Work and Personal. The connector's own instructions stand in for Start Here and the Agent Operating Guide.
2. **File:** the gatekeeper files most approved proposals by itself every ten minutes. Call `read_inbox` (view `to_review`) for each section and file any Approved proposal still there with `file_proposal`, following section 5 of `guides/import-v1.md`. If its Change isn't in judwaa's format, pass the approved change rewritten in that format as `change`. For an Add about something that already has an item, pass that item's id as `target_item_id`.
3. **Archive:** for items whose Lifespan is Ends on a date and whose expiry date has passed, call `update_item` with `archive`.
4. **Due for review:** items whose Lifespan is Changes often and whose Last confirmed plus review interval has passed.
5. **Duplicates:** propose merges with `suggest_change`, as above. After the person approves a merge within one section, set the retired one to Superseded with `update_item` (`supersede`, with `superseded_by`).
6. **Check-in:** save it with `post_check_in`, and send it by email or message too if you can.
7. **Answers:** "still true" is `update_item` with `confirm`; "changed" and "drop" are `suggest_change` proposals.
