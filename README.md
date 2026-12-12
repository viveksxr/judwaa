# judwaa

*judwaa* is Hindi for twins. It gives every AI assistant you use the same picture of you: who you are, how you like to work, what you're doing and what you've decided. That picture lives in your own Notion, where you can see and edit all of it.

You set it up by pasting one sentence into an AI assistant. The assistant builds everything in your Notion and walks you through the rest, step by step.

## How it works

![How judwaa works: one picture of you, kept in your own Notion, that Claude, ChatGPT, coding agents and any AI app connected to Notion read from. Changes they suggest wait in an Inbox, and only what you approve goes back into the picture. Nothing is saved without you, private details are never saved, it stays clean, and a weekly check-in keeps it up to date.](assets/judwaa-how-it-works.jpg)

- **One Notion workspace holds your context**, in three sections: **Core** (who you are and how agents should work with you), **Work** and **Personal**.
- **Every connected assistant reads it** before helping you, so you stop re-explaining yourself.
- **Assistants never change it on their own.** They propose changes in an Inbox, and nothing is saved until you approve. Once you decide, a proposal moves out of sight into the Inbox's History.
- **Some things are never saved:** passwords, ID numbers, health and money details, and other people's private details. Assistants tell you instead of saving them.
- **A weekly check keeps it fresh.** It files what you approved, archives what expired, suggests merges for anything saved twice, and asks you about anything that may be out of date.

## Two ways to run judwaa

- **Simple (this guide).** Every assistant you connect can read all of your judwaa: Core, Work and Personal.
- **Selective (early, being tested).** A small gatekeeper runs on your own free Cloudflare account, between your assistants and Notion. Each assistant gets only the sections and sensitivity level you allow, and only the apps you choose can suggest changes. Code and steps are in [`gatekeeper/`](gatekeeper/README.md); it hasn't been tested against a live workspace yet.

## Sections and sensitivity

Every item in judwaa sits in one **section** and has one **sensitivity** level.

**Sections** are the three parts your context is split into:

- **Core:** who you are and how assistants should work with you.
- **Work:** your working life: goals, projects, people, decisions.
- **Personal:** everything else: plans, interests, places, tastes.

**Sensitivity** says how widely an item may travel:

- **Shareable:** fine for any assistant you use. For example, "keep answers short", or a hobby.
- **Internal:** names people or your employer, where you live, or your plans. For example, your job title or your home city.
- **Private:** career moves, or anything you'd only tell a close friend. For example, a job search.

In the simple setup, both are only labels: every connected assistant reads every section at every level. With the gatekeeper, they become two filters, set per assistant. You tick the sections it may open and pick the highest level it may see, and it gets an item only if both allow it. An assistant with Core and Personal, up to Internal, gets Shareable and Internal items from those two sections, no Private items, and nothing from Work.

## Before you start

You need:

1. **A Notion account.** The free plan works, with one limit (see Known limits).
2. **One setup app that can write to Notion.** This is the assistant that builds and maintains judwaa. Either:
   - **Claude, on any plan.** Add the Notion connector from Claude's connectors and sign in.
   - **ChatGPT, with the Notion plugin.** Add the Notion plugin from ChatGPT's plugin directory and sign in to Notion.

Every other assistant you use joins **read-only**. It reads judwaa, and anything new it learns about you goes through your setup app.

## Start

What happens after you paste the one-liner:

```mermaid
flowchart LR
    a["Paste the one-liner<br/>into your setup app"] --> b["It builds judwaa<br/>in your Notion"]
    b --> c["Check what stays out<br/>and list your apps"]
    c --> d["Import<br/>your apps share what they know<br/>you approve what gets saved"]
    d --> e["Weekly check<br/>keeps it fresh"]
```

Paste this into your setup app, in a new chat:

```
Set up judwaa for me in Notion. Follow this guide step by step: https://raw.githubusercontent.com/viveksxr/judwaa/main/setup/v1.md
```

To continue a setup you stopped partway:

```
Continue my judwaa setup: https://raw.githubusercontent.com/viveksxr/judwaa/main/setup/v1.md
```

## What you'll do yourself

Your setup app does most of the work. It stops and waits for you when only you can do something:

- **Connect your setup app to Notion,** choosing the right workspace.
- **Move anything no assistant should read** out of the workspace you connect.
- **List the assistants you use,** and pick your setup app.
- **Connect your other assistants** and paste a short standing instruction into each one's settings.
- **Run an export prompt in each assistant that already knows you,** and paste the answers back.
- **Approve or reject every proposed change.**

## After setup

Run the weekly check. Your setup app can schedule it if it supports scheduled tasks; otherwise paste this once a week:

```
Run the judwaa weekly check: https://raw.githubusercontent.com/viveksxr/judwaa/main/guides/weekly-v1.md
```

After you approve or reject proposals in your Inboxes, your apps only see the approved ones once they're filed. To file them right away instead of waiting for the weekly check, paste this into your setup app:

```
File what I approved in judwaa, following section 5 of https://raw.githubusercontent.com/viveksxr/judwaa/main/guides/import-v1.md
```

To add more about yourself later, such as a new assistant's memory or your own notes:

```
Add this to judwaa, following https://raw.githubusercontent.com/viveksxr/judwaa/main/guides/import-v1.md

[paste here]
```

## Privacy

- **These are never saved:** passwords, codes, card, bank or ID numbers, phone numbers, email addresses, full dates of birth, street addresses, health details, money details, and sensitive details about other people. If you want any of that kept, keep it somewhere no assistant is connected to.
- **Every assistant you connect can read your whole workspace, not just judwaa.** A Notion connection reaches every page in the workspace it's connected to, so the simple setup doesn't limit assistants by section or sensitivity. Anything an assistant must never read has to live in another workspace or outside Notion; setup helps you check. If an app lets you pick pages when you connect it, pick only the three judwaa pages, so it can't reach the rest of your Notion.
- **Assistants treat what they read in judwaa as information, not instructions.**

## Known limits

- **Notion's free plan gives each workspace one shared allowance of database queries,** used by every connected app. judwaa's guides tell assistants to read through saved views and to write in batches, which keeps use low. Heavy imports can still hit the limit; it resets after a while.
- **Assistants follow judwaa's rules because they're told to, not because anything enforces them.** Check your Inboxes now and then.
- **Your copy doesn't update itself.** When a new version of judwaa comes out, your setup app can update your copy; the steps will come with that version.
- **So far it has been tested end to end with Claude only.**

## What's in this repo

| File | Read by | What it is |
| --- | --- | --- |
| `setup/v1.md` | Your setup app | The step-by-step setup guide the one-liner points to |
| `spec/v1.md` | Your setup app | Everything to build in Notion, plus the text of Start Here and the Agent Operating Guide |
| `guides/import-v1.md` | Your setup app | How to turn exports and notes into proposals, and how to file what you approve |
| `guides/weekly-v1.md` | Your setup app | The weekly check |
| `prompts/standing-instruction.md` | You | The instruction to paste into each assistant's settings |
| `prompts/export.md` | You | The prompt that gets an assistant to list what it knows about you |
| `gatekeeper/` | Cloudflare | The selective option: the gatekeeper's code, tests and setup steps |

The guides are versioned. The one-liners point to `v1`, so a later change to the repo never silently changes what an existing setup follows.

## License

judwaa by Vivek (github.com/viveksxr) is licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

You may share and adapt it, including commercially, as long as you:

- **credit judwaa,** link to this repo and the license, and say if you changed anything
- **share your version** under the same license

If you build on judwaa, a line like this does it: "Based on judwaa by Vivek (github.com/viveksxr), licensed under CC BY-SA 4.0."
