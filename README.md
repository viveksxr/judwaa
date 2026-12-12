# judwaa

*judwaa* is Hindi for twins. It gives every AI assistant you use the same picture of you: who you are, how you like to work, what you're doing and what you've decided. That picture lives in your own Notion, where you can see and edit all of it.

You set it up by pasting one sentence into an AI assistant. The assistant builds everything in your Notion and walks you through the rest, step by step.

## How it works

```mermaid
flowchart LR
    you(("You"))
    setup["Setup app<br/>Claude or ChatGPT"]
    others["Your other AI apps<br/>read-only"]

    subgraph J["judwaa, in your Notion"]
        context["Your context<br/>Core · Work · Personal<br/>plus Start Here and the rules"]
        inbox["Inboxes<br/>proposed changes"]
    end

    vault[("Vault<br/>separate workspace<br/>no app connected")]

    others -->|read before every task| context
    setup -->|read before every task| context
    setup -->|propose what it learns| inbox
    you -->|approve or reject| inbox
    setup -->|file what you approved| context
    setup -->|weekly check-in| you
    others -.->|tell you what is new| you
    you -.->|kept by hand only| vault
```

- **One Notion workspace holds your context**, in three sections: **Core** (who you are and how agents should work with you), **Work** and **Personal**.
- **Every connected assistant reads it** before helping you, so you stop re-explaining yourself.
- **Assistants never change it on their own.** They propose changes in an Inbox, and nothing is saved until you approve.
- **Sensitive things live in a Vault**: a separate Notion workspace that no assistant is ever connected to.
- **A weekly check keeps it fresh.** It files what you approved, archives what expired, and asks you about anything that may be out of date.

## Before you start

You need:

1. **A Notion account.** The free plan works, with one limit (see Known limits).
2. **One setup app that can write to Notion.** This is the assistant that builds and maintains judwaa. Either:
   - **Claude, on any plan.** Add the Notion connector from Claude's connectors and sign in.
   - **ChatGPT, with the Notion plugin.** Add the Notion plugin from ChatGPT's plugin directory and sign in to Notion. It uses Notion's own connection and can create and edit pages. Neither Notion nor OpenAI says which ChatGPT plans can add it; if yours can't, use Claude as your setup app.
3. **About an hour for the first run.** You can stop at any point and pick up later.

Every other assistant you use joins **read-only**. It reads judwaa, and anything new it learns about you goes through your setup app.

## Start

What happens after you paste the one-liner:

```mermaid
flowchart LR
    a["Paste the one-liner<br/>into your setup app"] --> b["It builds judwaa<br/>in your Notion"]
    b --> c["Lock it down<br/>you create the Vault<br/>and choose sections per app"]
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
- **Create the Vault workspace,** so no assistant can reach it.
- **Choose which sections each assistant may use.**
- **Connect your other assistants** and paste a short standing instruction into each one's settings.
- **Run an export prompt in each assistant that already knows you,** and paste the answers back.
- **Approve or reject every proposed change.**

## After setup

Run the weekly check. Your setup app can schedule it if it supports scheduled tasks; otherwise paste this once a week:

```
Run the judwaa weekly check: https://raw.githubusercontent.com/viveksxr/judwaa/main/guides/weekly-v1.md
```

To add more about yourself later, such as a new assistant's memory or your own notes:

```
Add this to judwaa, following https://raw.githubusercontent.com/viveksxr/judwaa/main/guides/import-v1.md

[paste here]
```

## Privacy

- **These are never saved:** passwords, codes, card, bank or ID numbers, phone numbers, email addresses, full dates of birth, street addresses, health details, money details, and sensitive details about other people. Put anything like that in your Vault yourself if you want it kept.
- **A Notion connection reaches every page in the workspace it's connected to.** That's why the Vault is a separate workspace, and why the setup runs an access test before going further.
- **"Which sections each assistant may use" is an instruction assistants follow, not a lock.** Anything an assistant must never see belongs in the Vault.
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

The guides are versioned. The one-liners point to `v1`, so a later change to the repo never silently changes what an existing setup follows.

## License

judwaa by Vivek (github.com/viveksxr) is licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

You may share and adapt it, including commercially, as long as you:

- **credit judwaa,** link to this repo and the license, and say if you changed anything
- **share your version** under the same license

If you build on judwaa, a line like this does it: "Based on judwaa by Vivek (github.com/viveksxr), licensed under CC BY-SA 4.0."
