# judwaa weekly check, v1

The person's setup app runs this once a week, on a schedule or when the person pastes the one-liner. Their other apps run their weekly harvest (`guides/harvest-v1.md`) the day before, so this check is the cutoff: proposals that arrive later wait for next week.

Read through saved views (Active, Needs attention, To review) rather than running queries: on Notion's free plan, every connected app shares one query allowance.

You must be connected to judwaa with write access. If you aren't, tell the person and stop. Never approve or reject anything: the person does that in Notion.

## Steps

1. **Read the rules.** Find **judwaa · Core**, then read Start Here and the Agent Operating Guide.
2. **Run your own harvest.** You learn things too: follow `guides/harvest-v1.md` for yourself first.
3. **File approved proposals.** In each Inbox's **To review** view, file every Approved proposal, following section 5 of `guides/import-v1.md`.
4. **Merge duplicate proposals.** In each Inbox's **To review** view, find Pending proposals that say the same thing (usually from different apps). For each group, keep the clearest one, add "Also proposed by <app>: <their reason>" for each of the others to its Reason, and set the others' Status to Merged. Only merge proposals in the same Inbox. If two proposals disagree, don't merge them: list both in the check-in.
5. **Archive expired items.** In each Items table's **Needs attention** view, set Status to Archived on Ends on a date items whose Expires on date has passed.
6. **Find items due for review.** From the same views, take Changes often items whose Last confirmed date plus Review every (days) has passed. The view uses a one-month window, so check each item's own interval.
7. **Look for duplicate items.** Go through each Items table's **Active** view, all three tables together, and look for items about the same thing: the same person, project or preference under different titles, or one fact kept in Core and also in Work or Personal. For each one you find, propose a merge in the Inbox of the section that should keep it:
   - an **Update** to the item you'd keep, adding anything the other one has that it lacks;
   - a **Retire** for the other one. In the same table, set it to Superseded with Superseded by pointing at the one you keep; across tables, set it to Archived and name the kept item in the Reason.

   Items that overlap but answer different questions (a taste and a playbook, an interest and a record of what happened) aren't duplicates. Never merge items yourself.
8. **Write the check-in.** Keep it short, and make it work without opening Notion until the person wants to decide:
   - **Waiting for you:** every Pending proposal, numbered, one line each: what it would add or change, who proposed it, and a link to the proposal's page, where the person sets Status to Approved or Rejected. End with a link to each Inbox's To review view.
   - **Who reported:** which apps added proposals since the last check, and how many. Name any app that usually does and didn't.
   - **Still true?** Up to ten items due for review, oldest first, one line each: the item's summary, then "still true, changed, or drop?"
   - **Archived:** what you archived this week.
   - **Possible duplicates:** the item merges you proposed, one line each.
9. **Deliver it.**
   - Create a page inside judwaa · Core titled "Check-in" followed by today's date, holding the check-in text.
   - If you can send the person an email or a message, send them the same text with the subject "judwaa weekly check-in". This is how they hear about it, so do it whenever you can.
   - If you can't, tell them in your reply that the check-in is on that page.
10. **Act on their answers** to "Still true?", whenever they reply:
    - **Still true:** set Last confirmed to today on that item. Their answer counts as approval for this change only.
    - **Changed:** propose an Update in the right Inbox with what they told you.
    - **Drop:** propose a Retire.

    Then tell them what you did. Proposals are still approved or rejected only by the person, in Notion.

## Through the gatekeeper (Controlled setup)

If you reach judwaa through the "judwaa" connector instead of Notion, do the same steps with its tools:

1. **Rules:** call `get_context` for Core, Work and Personal. The connector's own instructions stand in for Start Here and the Agent Operating Guide.
2. **Your harvest:** as in `guides/harvest-v1.md`, ending with `finish_harvest`.
3. **File:** the gatekeeper files most approved proposals by itself every ten minutes. Call `read_inbox` (view `to_review`) for each section and file any Approved proposal still there with `file_proposal`, following section 5 of `guides/import-v1.md`. If its Change isn't in judwaa's format, pass the approved change rewritten in that format as `change`. For an Add about something that already has an item, pass that item's id as `target_item_id`.
4. **Merge duplicate proposals:** with `merge_proposals` (keep_id and duplicate_ids), using the list from `read_inbox`.
5. **Archive:** for items whose Lifespan is Ends on a date and whose expiry date has passed, call `update_item` with `archive`.
6. **Due for review:** items whose Lifespan is Changes often and whose Last confirmed plus review interval has passed.
7. **Duplicate items:** propose merges with `suggest_change`, as above. After the person approves a merge within one section, set the retired one to Superseded with `update_item` (`supersede`, with `superseded_by`).
8. **Check-in:** `read_inbox` gives each proposal's link. For "Who reported", call `harvest_status`: it shows each app's last harvest, including apps that found nothing new.
9. **Deliver:** save it with `post_check_in`, and send it by email or message too if you can.
10. **Answers:** "still true" is `update_item` with `confirm`; "changed" and "drop" are `suggest_change` proposals.
