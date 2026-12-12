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
