# judwaa import and filing rules, v1

Use this when the person gives you a memory export (from `https://raw.githubusercontent.com/viveksxr/judwaa/v1.0.0/prompts/export.md`) or any notes about themselves, and whenever you file proposals they've approved. You must be their setup app, connected to judwaa with write access. If you aren't, tell them and stop.

## Before you start

- Find **judwaa · Core** and read Start Here (for how much work detail goes in Work) and the Agent Operating Guide.
- Open each section's **Active** view, and each Inbox's **To review** and **History** views, once, and keep what's there in mind. Don't run a query per line: on Notion's free plan, every connected app shares one query allowance.

## 1. Sort each line

**Leave out**, and list it in your summary under "Left out", with the reason:

- secrets and identifiers: passwords, codes, card, bank or ID numbers, phone numbers, email addresses, full dates of birth (keep only the year, if useful), street addresses
- health details: conditions, symptoms, medicines, test results, allergies, intolerances
- money details: balances, income, debts, investments, cards, accounts, subscriptions and what they cost
- sensitive details about other people, such as their health, conflicts, deaths or other hard times
- one-off questions and finished errands, such as a fact-check, a product return or a parking charge
- plans whose dates have passed, unless they show something lasting; then keep only the lasting part
- advice the assistant gave, unless the person adopted it as their own (ask if unsure)
- work detail beyond what the person chose for Work

**Keep everything else**, and decide for each:

- **Type and subtype:** see the structure spec, section 7, and the tie-breakers in the Agent Operating Guide.
- **Section:** Core for who the person is and how agents should work with them (Self and Guidance). Work for their working life. Personal for the rest.
- **Lifespan:**
  - Rarely changes: identity, values, rules.
  - Changes often: current situation, projects, tastes and routines. Set Review every (days) between 30 and 365, by how fast the thing changes.
  - Ends on a date: a single piece of work in progress or a dated plan. Expires on the end date, or 30 days from today.
- **Who can see it:**
  - Any app by default.
  - Trusted apps if it names people, employers, where they live or their plans.
  - Most trusted apps for career moves or anything they'd only tell a close friend.
- **Source:** Imported for exports, Stated if the person told you directly, Inferred for your own conclusions (with Confidence Medium or Low).

**Group the lines.** Make one proposal per thing (a person, a project, a set of related preferences), not one per line. Several lines about the same thing become one proposal.

## 2. Check against what's already there

- **Already an Active item, nothing new:** no proposal. Count it as "already known".
- **Already an Active item, with new details:** one Update proposal, with Target set to the item. The Change says "New summary: ..." (or the field that changes) and ends with "Everything else unchanged".
- **Already a Pending proposal:** edit that proposal's Change and Reason in place instead of adding a row. Never edit a proposal the person has already marked Approved or Rejected.
- **Values disagree** (two dates, two job titles, two numbers): don't pick quietly. Put both in the proposal, say which you'd use and why, and list it under "Needs your call".
- **Matches a Rejected proposal:** skip it. If the new source adds something genuinely new, ask the person rather than proposing it again.

## 3. Write the proposals

Fill in these columns:

- **Proposal:** a short title naming the thing.
- **Action:** Add, Update, Retire or Link.
- **Status:** Pending.
- **Proposed type** and **Proposed subtype.**
- **Proposed by:** the app the export came from.
- **Target:** for Update, Retire and Link.
- **Change:** for Add, the whole item: Title, Summary, Lifespan, Review every (days) or Expires on, Who can see it, Domain, Source, Confidence, Details.
- **Reason:** where it came from, when it was last mentioned, and anything the person should check before approving.

Write summaries in plain language, in the third person ("Prefers quiet places"), without em dashes. Create proposals in batches, one batch per Inbox.

## 4. Tell the person

After each export, give a short summary:

- **Counts:** new proposals, updates to existing items, details merged into pending proposals, and lines already known.
- **Left out:** one line per reason.
- **Needs your call:** conflicts and unknown statuses, as short questions.

## 5. File what the person approved

1. Open each Inbox's **To review** view again first. The person may have edited proposals, so file exactly what they approved, including their edits. If an edit contradicts itself (for example, two different values), file the more explicit one and tell them.
2. **Add:** first check the section's **Active** view for an item about the same thing (the same person, project or preference, even under a different title).
   - **Already there:** apply the proposal as an Update to that item instead of creating a second one, and tell the person.
   - **Two approved Adds about the same thing:** file them as one item.
   - **The same thing in another section:** file it, and ask the person which section should keep it.

   Otherwise, create the item in the section's Items table from the Change text, with Status Active and Last confirmed today. Fill Related if the proposal names related items.
3. **Update:** change only the fields the proposal names on the Target item, and set Last confirmed to today.
4. **Retire:** set the Target's Status to Archived, or to Superseded with Superseded by set to the item named in the Change ("New superseded by: <item id>").
5. **Link:** add the named items to each other's Related.
6. Set each filed proposal's Status to Filed, Decided on to today, and Target to the item.
7. Never file proposals that are Pending or Rejected.

## Through the gatekeeper (Controlled setup)

If you reach judwaa through the "judwaa" connector instead of Notion:

- **Check what's there** with `search` and `get_context`, and check Pending and Rejected proposals with `read_inbox` (`to_review` and `history`).
- **Write each proposal** with `suggest_change`, one call per proposal, with the Change in the format above. You can't edit a pending proposal through the gatekeeper: when you'd merge into one, add a new proposal that names it in the Reason, and tell the person.
- **File** what the person approved with `file_proposal`, following section 5. The gatekeeper also files clear proposals by itself every ten minutes.
