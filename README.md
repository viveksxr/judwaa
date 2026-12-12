# judwaa

*judwaa* means twins in Hindi. The idea is simple. Every AI assistant you use should know the same you.

judwaa keeps one picture of you in your own Notion: who you are, how you work, what you're doing and what you've decided. Every assistant reads the same picture, and you can open it and change it any time.

It doesn't replace each assistant's own memory. It sits next to it.

Setting it up takes one sentence. Paste it into Claude or ChatGPT, and it builds everything in your Notion and walks you through the rest.

## How it works

![How judwaa works: your judwaa, kept in your own Notion, has three sections, Core with Work and Personal. Claude, ChatGPT and any other AI app read it. Each week they suggest what they learned; the suggestions wait in the Inbox, and only what you approve on the Review page updates your judwaa. Nothing is saved without your approval, private details are never saved, and a weekly check-in keeps it current.](assets/judwaa-how-it-works.png)

- **Your context lives in one Notion workspace.** It has three sections. **Core** is who you are and how assistants should work with you. **Work** and **Personal** hold the rest.
- **Every assistant you connect reads it** before it helps you. No more explaining yourself to each one.
- **No assistant changes it on its own.** Assistants propose changes in an Inbox, and nothing is saved until you approve. Once you decide, the proposal moves to the Inbox's History, out of your way.
- **Some things are never saved.** Passwords, ID numbers, health and money details, and other people's private details. If an assistant comes across one, it tells you instead.
- **Every assistant shares what it learns.** Once a week, each assistant proposes what it learned about you. The next day, your setup app merges the duplicates and sends you a short list. You go through it on one page and set each row to Approved or Rejected.
- **A weekly check keeps it fresh.** It files what you approved and archives what has ended. If something is saved twice, it suggests merging. If something may be out of date, it asks you.

## Who it's for

**judwaa is for you if:**

- You use more than one AI assistant, like Claude, ChatGPT or Gemini, and you're tired of explaining yourself to each one.
- You want to read and fix what your assistants know about you. In judwaa, it's all plain Notion pages.
- You want to approve every change before it's saved.
- You already use Notion, or don't mind starting. The free plan works.
- You don't want to install or run anything on your computer.
- You want some assistants to see less than others. That's what the Controlled setup is for.

**It's not the right fit if you want one of these.** Each row says why, and what to look at instead.

| You want | Why judwaa doesn't fit | Look at instead |
| --- | --- | --- |
| Memory that saves itself, with no review | Every change waits for your approval | [OpenMemory](https://docs.mem0.ai/openmemory) by Mem0, or Notion's own [Memories](https://www.notion.com/help/view-your-notion-agent-memories) |
| Memory for coding work: repo decisions, conventions, past sessions | judwaa holds who you are and how you work, not project history | [MemPalace](https://github.com/MemPalace/mempalace), [Hindsight](https://github.com/vectorize-io/hindsight), Notion's [Lore](https://github.com/makenotion/lore) |
| Your conversations kept word for word and searchable | judwaa keeps short, approved summaries, never transcripts | [MemPalace](https://github.com/MemPalace/mempalace) |
| Nothing leaving your own computer | judwaa lives in Notion's cloud | [MemPalace](https://github.com/MemPalace/mempalace), [Mnemosyne](https://github.com/mnemosyne-oss/mnemosyne) |
| One shared memory for a team | judwaa is built for one person | Notion's [Lore](https://github.com/makenotion/lore) |
| A memory API for an agent you're building | judwaa is set up and used through AI assistants, not code | [Hindsight](https://github.com/vectorize-io/hindsight), [Mem0](https://github.com/mem0ai/mem0) |
| Health, money or other sensitive details remembered | judwaa leaves them out on purpose | None here: keep those out of shared memory |

These are listed to help you find a better fit, not as endorsements. They change quickly, so check their own pages.

## Two ways to run judwaa

- **Open (this guide).** Every assistant you connect reads all of your judwaa, across Core, Work and Personal. There's nothing to host.
- **Controlled.** Each assistant gets only the sections and items you allow, and only the ones you choose can suggest changes. The judwaa gatekeeper enforces this. It's a small server on your own free Cloudflare account that sits between your assistants and Notion. One Notion page shows what each assistant sees. Code and steps are in [`gatekeeper/`](gatekeeper/README.md). You can set it up yourself, or paste one sentence into your setup app and let it walk you through.

## Sections and who can see what

Every item in judwaa sits in one **section** and says **who can see it**. Every term is explained in the [Glossary](#glossary).

Your context is split into three **sections**:

- **Core.** Who you are and how assistants should work with you.
- **Work.** Your working life, like goals, projects, people and decisions.
- **Personal.** Everything else, like plans, interests, places and tastes.

**Who can see it** is a label on every item, with three options:

- **Any app.** Fine for every assistant you use. For example, "keep answers short", or a hobby.
- **Trusted apps.** Anything that names people or your employer, where you live, or your plans. For example, your job title or your home city.
- **Most trusted apps.** Career moves, or anything you'd only tell a close friend. For example, a job search.

Each assistant gets a matching **trust level**: Basic, Trusted or Most trusted. A Basic assistant sees items marked Any app. A Trusted one also sees Trusted apps items. A Most trusted one sees everything in its sections.

In the Open setup, these are only labels, and every connected assistant reads everything. With the gatekeeper, they become two real filters for each assistant: the sections you tick, and its trust level. So a Trusted assistant with Core and Personal ticked gets the Any app and Trusted apps items from those two sections. It gets nothing marked Most trusted apps, and nothing from Work.

## What judwaa remembers

Every item has one of 7 types, and each type answers one question. Under them are 46 subtypes.

<img src="assets/judwaa-memory-types.png" width="600" alt="The 7 types of judwaa items and their 46 subtypes. Self, who am I: identity, background, value, view, trait, skill, interest, taste, routine, situation. Guidance, how should agents work with me: communication, format, rule, default, permission, playbook, memory rule. Intent, what am I aiming for: aspiration, goal, habit, responsibility, someday. World, who and what is around me: person, organisation, group, place, tool, account, asset, media. Work, what am I doing about it: project, task, experiment, waiting on, appointment. Record, what happened: event, conversation, decision, outcome. Knowledge, what do I know: fact, term, lesson, reference, idea, question, note.">

Every item also has a lifespan. **Rarely changes** is kept until you replace it, **Changes often** is re-checked every few weeks, and **Ends on a date** is archived when it ends.

## Before you start

You need two things:

1. **A Notion account.** The free plan works, with one limit (see Known limits).
2. **One setup app that can write to Notion.** This is the assistant that builds judwaa and looks after it. It can be:
   - **Claude, on any plan.** Add the Notion connector from Claude's connectors and sign in.
   - **ChatGPT, with the Notion plugin.** Add the Notion plugin from ChatGPT's plugin directory and sign in to Notion.

**What your plans decide.** judwaa itself is free, but some parts depend on your AI assistants' plans. These change, so check yours:

- **Weekly runs need scheduled tasks.** Claude's scheduled tasks are on its paid plans, not the free one. ChatGPT's help pages disagree on whether its free plan includes them. Without them, you paste the weekly lines yourself, or set a phone reminder.
- **The Controlled setup needs custom connectors.** Claude's free plan allows one custom connector. ChatGPT needs developer mode, which is on Plus and higher plans, on the web.
- **Do the connector and Cloudflare steps on a computer.** Custom connectors are added on the web or the desktop app. After that, they work on your phone too.

Every other assistant you use joins as a **contributor**. It reads judwaa and proposes what it learns about you. If it can run scheduled tasks, it does this in a weekly sync. If it can't, it does it during your chats. Nothing it proposes is saved until you approve it.

## Start

Paste this into your setup app, in a new chat:

```
Set up judwaa for me in Notion. Follow this guide step by step: https://raw.githubusercontent.com/viveksxr/judwaa/v1.0.0/setup/v1.md
```

To pick up a setup you stopped partway:

```
Continue my judwaa setup: https://raw.githubusercontent.com/viveksxr/judwaa/v1.0.0/setup/v1.md
```

## What you'll do yourself

Your setup app does most of the work. It stops and waits for you only when a step needs you:

- **Connect your setup app to Notion,** and choose the right workspace.
- **Move anything no assistant should read** out of the workspace you connect.
- **List the assistants you use,** and pick your setup app.
- **Connect your other assistants.** Paste a short standing instruction into each one's settings, and schedule its weekly sync if it can run one.
- **Run an export prompt in each assistant that already knows you,** and paste the answers back.
- **Approve or reject every proposed change.**

## After setup

**Weekly sync.** Each contributor that can run scheduled tasks syncs once a week. Schedule it for the day before your weekly check:

```
Run the weekly judwaa sync: https://raw.githubusercontent.com/viveksxr/judwaa/v1.0.0/guides/sync-v1.md
```

**Weekly check.** Your setup app runs this once a week. If it supports scheduled tasks, it can schedule it for you. If not, paste this once a week:

```
Run the judwaa weekly check: https://raw.githubusercontent.com/viveksxr/judwaa/v1.0.0/guides/weekly-v1.md
```

The check's reply is your alert. It's a short list of what's waiting, with a link to judwaa · Review, where you approve or reject each row. Turn on notifications for your setup app so the reply reaches your phone. If the assistant can send email, it emails you the list too. If it can't schedule or notify, set a weekly reminder on your phone or calendar for an hour after the check, with the Review page's link.

**Filing right away.** Your assistants only see an approved proposal once it's filed. To file what you approved now, without waiting for the weekly check, paste this into your setup app:

```
File what I approved in judwaa, following section 5 of https://raw.githubusercontent.com/viveksxr/judwaa/v1.0.0/guides/import-v1.md
```

**Adding more later.** To add more about yourself, like a new assistant's memory or your own notes:

```
Add this to judwaa, following https://raw.githubusercontent.com/viveksxr/judwaa/v1.0.0/guides/import-v1.md

[paste here]
```

## Privacy

- **Some things are never saved.** Passwords, codes, card, bank or ID numbers, phone numbers, email addresses, full dates of birth, street addresses, health and money details, and sensitive details about other people. If you want any of these kept, keep them somewhere no assistant is connected to.
- **In the Open setup, every assistant you connect can read, edit and delete anything in that workspace, not just judwaa.** That's how Notion connections work. They reach every page in the workspace, with your permissions. Assistants stay inside judwaa only because they're told to.
- **Need real limits?** Use the Controlled setup. Anything no assistant should ever read belongs in another workspace or outside Notion, and setup helps you check. If an assistant lets you pick pages when you connect it, pick only the three judwaa pages.
- **Assistants treat what they read in judwaa as information, not instructions.**
- **Check each AI assistant's data settings.** Some assistants can use your chats to improve their models unless you turn it off. That includes what they read through connectors.

## Known limits

- **Notion limits how fast assistants can work.** Outside its Business and Enterprise plans, Notion's connector for AI assistants shares one allowance for database queries per workspace. Notion also caps how many requests each connection can make per minute. judwaa's guides tell assistants to read through saved views and write in batches, which keeps use low. Heavy imports can still hit the limit. It resets after a while.
- **Use a workspace that's only yours.** On Notion's free plan, a workspace shared with other people has a block limit, and everything judwaa writes counts toward it.
- **In the Open setup, nothing enforces judwaa's rules.** Assistants follow them because they're told to. Check your Inboxes now and then.
- **Your copy doesn't update itself, on purpose.** Every link your assistants follow points to a fixed release (v1.0.0 for this one). A later change to this repo, good or bad, never reaches your setup until you choose. Each new release comes with one line to paste into your setup app. The Controlled setup also needs the new `worker.js` deployed.
- **So far, it has been tested end to end with Claude only.**
- **judwaa doesn't use Notion's own reminders or automations.** Notion reminders can't repeat, and database automations other than Slack need a paid Notion plan. If you're on a paid plan, you can add one yourself, like a notification when a page is added to an Inbox. judwaa doesn't depend on it.

## Glossary

**The basics**

| Word | What it means |
| --- | --- |
| Open setup | Every assistant you connect reads all of judwaa. No server. |
| Controlled setup | Each assistant gets only what you allow, enforced by the judwaa gatekeeper. |
| Item | One thing judwaa knows about you, such as a preference, a person or a project. One row in an Items table. |
| Section | One of the three parts items live in: **Core** (who you are and how assistants should work with you), **Work** and **Personal**. |
| Inbox | Where assistants suggest changes. Each section has one. Nothing changes until you approve. |
| Setup app | The one assistant that builds judwaa, turns your approvals into items and runs the weekly check. |
| Contributor | Every other assistant. It reads judwaa and proposes what it learns, in its weekly sync or during chats. |
| Weekly sync | A weekly run in each contributor, the day before the weekly check. It proposes what it learned about you that week. |
| Weekly check | A weekly run by your setup app. It files what you approved, merges proposals that say the same thing, archives what ended and asks "Still true?" about what may be out of date. When something is waiting, its reply lists it, and it emails you the list too if it can. |
| judwaa · Review | The one page where you decide. Every waiting proposal and "Still true?" question is a row whose Status you set to Approved or Rejected. Past decisions stay in each Inbox's History view. |
| Start Here | The page every assistant reads first. It explains these words to the assistants. |
| Agent Operating Guide | The rules every assistant follows when it reads or suggests changes. |

**Labels on every item**

| Label | Values | What it means |
| --- | --- | --- |
| Type | Self, Guidance, Intent, Work, World, Record, Knowledge | Which question the item answers: who am I, how should assistants work with me, what am I aiming for, what am I doing, who and what is around me, what happened, what do I know. |
| Subtype | 46 values, such as "self · taste" | A finer label inside the type. |
| Lifespan | **Ends on a date** | True until a date, then archived. For example, a trip next month. |
| | **Changes often** | True for now, re-checked every few weeks. For example, your current role. |
| | **Rarely changes** | Kept until you replace it, never re-checked. For example, your core values. |
| Who can see it | **Any app** | Fine for every assistant you use. For example, a hobby. |
| | **Trusted apps** | Names people or your employer, where you live, or your plans. For example, your home city. |
| | **Most trusted apps** | Career moves, or anything you'd only tell a close friend. For example, a job search. |
| Status | Active, Done, Archived, Superseded | Only Active items are used. Superseded means a newer item replaced it. Nothing is ever deleted. |
| Source | Stated, Inferred, Imported | You said it, an assistant concluded it, or it came from another assistant's memory. |
| Confidence | High, Medium, Low | How sure the assistant was, for anything it inferred. |
| Last confirmed | A date | When you last confirmed the item is still true. |

**Proposals in an Inbox**

| Word | What it means |
| --- | --- |
| Pending | Waiting for you. |
| Approved | You said yes. It becomes an item when it's filed. |
| Rejected | You said no. Assistants won't suggest it again without something new. |
| Filed | Done. The item was added or changed. |
| Merged | It said the same as another proposal, so the weekly check folded it into that one. |
| Confirm | A "Still true?" question from the weekly check. Approve keeps the item. Reject retires it. |

**The gatekeeper (Controlled setup only)**

| Word | What it means |
| --- | --- |
| Gatekeeper | A small server on your own Cloudflare account. Assistants connect to it instead of to Notion, and it hands each one only what its row allows. |
| judwaa · Access | The Notion page where you set what each assistant gets, and see what it gets right now. |
| Who sees what | The table on that page, one row per assistant. |
| Trust level | **Basic** sees items for Any app. **Trusted** also sees items for Trusted apps. **Most trusted** sees everything in its sections. |
| Can suggest changes | Ticked means the assistant may add proposals to an Inbox. |
| Role | **Setup app** for the one assistant that runs the weekly check. **Contributor** for every other one. |
| Connected | Only rows set to **Connected** get anything. **Not connected yet** and **Removed** get nothing. Changes to a row take up to a minute to apply. |
| Last sync | When the assistant last finished its weekly sync. The gatekeeper fills it in. |

## What's in this repo

| File | Read by | What it is |
| --- | --- | --- |
| `setup/v1.md` | Your setup app | The step-by-step setup guide the one-liner points to |
| `spec/v1.md` | Your setup app | Everything to build in Notion, plus the text of Start Here and the Agent Operating Guide |
| `guides/import-v1.md` | Your setup app | How to turn exports and notes into proposals, and how to file what you approve |
| `guides/weekly-v1.md` | Your setup app | The weekly check |
| `guides/sync-v1.md` | Every other assistant | The weekly sync |
| `guides/controlled-v1.md` | Your setup app | Moves an Open setup to the Controlled setup |
| `prompts/standing-instruction.md` | You | The instruction to paste into each assistant's settings |
| `prompts/export.md` | You | The prompt that gets an assistant to list what it knows about you |
| `gatekeeper/` | Cloudflare | The Controlled setup: the gatekeeper's code, tests and setup steps |

The guides are versioned, and the one-liners point to a fixed release. A later change to the repo never silently changes what an existing setup follows.

## License

judwaa by Vivek (github.com/viveksxr) is licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

You may share and adapt it, including commercially, as long as you:

- **credit judwaa,** link to this repo and the license, and say if you changed anything
- **share your version** under the same license

If you build on judwaa, a line like this does it: "Based on judwaa by Vivek (github.com/viveksxr), licensed under CC BY-SA 4.0."
