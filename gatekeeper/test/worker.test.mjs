// Run with: node --test gatekeeper/test/worker.test.mjs
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import worker, { parseChange, autoFile, refreshAccessView, normalizeLevel, _clearPolicyCache, itemFilter, policyFromRow, runScheduled, looksSecret, validSubtype } from "../worker.js";

const IDS = {
  items: { core: "ds-core-items", work: "ds-work-items", personal: "ds-personal-items" },
  inboxes: { core: "ds-core-inbox", work: "ds-work-inbox", personal: "ds-personal-inbox" },
  apps: "ds-apps",
  access_page: "access-page",
};
const KEYS = {
  "claude-key-0123456789abcdef": "Claude",
  "chatgpt-key-0123456789abcdef": "ChatGPT",
  "instinct-key-0123456789abcd": "Instinct",
};
const env = {
  NOTION_TOKEN: "secret_test",
  APP_KEYS: JSON.stringify(KEYS),
  JUDWAA_CONFIG: JSON.stringify(IDS),
  TIMEZONE: "Asia/Kolkata",
};

const t = (s) => [{ plain_text: s }];
const sel = (s) => ({ select: s ? { name: s } : null });
const cb = (b) => ({ checkbox: b });

function appRow(name, { core, work, personal, level, suggest, role, connected }) {
  return {
    id: `row-${name}`,
    properties: {
      App: { title: t(name) },
      Core: cb(core),
      Work: cb(work),
      Personal: cb(personal),
      "Trust level": sel(level),
      "Can suggest changes": cb(suggest),
      Role: sel(role),
      Connected: sel(connected),
    },
  };
}

function item(id, name, type, whoCanSee, status = "Active", summary = "") {
  return {
    id,
    parent: {},
    properties: {
      Name: { title: t(name) },
      Type: sel(type),
      Subtype: sel(type.toLowerCase() + " · x"),
      Summary: { rich_text: t(summary || name) },
      Details: { rich_text: [] },
      Domain: { multi_select: [] },
      Lifespan: sel("Rarely changes"),
      "Who can see it": sel(whoCanSee),
      Status: sel(status),
      "Last confirmed": { date: { start: "2026-12-12" } },
    },
  };
}

let calls;
let db;
let blocks;
let nextBlock;

beforeEach(() => {
  _clearPolicyCache();
  calls = [];
  db = {
    "ds-apps": [
      appRow("Claude", { core: true, work: true, personal: true, level: "Most trusted", suggest: true, role: "Setup app", connected: "Connected" }),
      appRow("ChatGPT", { core: true, work: false, personal: true, level: "Basic", suggest: false, role: "Contributor", connected: "Connected" }),
      appRow("Instinct", { core: true, work: true, personal: true, level: "Most trusted", suggest: false, role: "Contributor", connected: "Removed" }),
    ],
    "ds-core-items": [item("c1", "Plain, human writing", "Guidance", "Any app"), item("c2", "Home base", "Self", "Trusted apps")],
    "ds-work-items": [item("w1", "Gaurav", "World", "Trusted apps")],
    "ds-personal-items": [
      item("p1", "Coffee", "Self", "Any app"),
      item("p2", "Resume and LinkedIn refresh", "Work", "Most trusted apps"),
      item("p3", "Old trip", "Work", "Any app", "Archived"),
    ],
    "ds-core-inbox": [],
    "ds-work-inbox": [],
    "ds-personal-inbox": [],
  };
  blocks = { "access-page": [{ id: "intro", type: "paragraph", paragraph: { rich_text: t("Intro") }, has_children: false }] };
  nextBlock = 0;
  globalThis.fetch = async (url, init) => {
    const u = new URL(url);
    const body = init.body ? JSON.parse(init.body) : undefined;
    calls.push({ method: init.method, path: u.pathname, body });
    assert.equal(init.headers.authorization, "Bearer secret_test");
    const q = u.pathname.match(/^\/v1\/data_sources\/([^/]+)\/query$/);
    if (q && init.method === "POST") {
      // A deliberately sloppy fake: ignores the filter, so the worker's own checks are tested.
      return Response.json({ results: db[q[1]] || [], has_more: false });
    }
    const pg = u.pathname.match(/^\/v1\/pages\/([^/]+)$/);
    if (pg && init.method === "GET") {
      for (const [ds, rows] of Object.entries(db)) {
        const r = rows.find((x) => x.id === pg[1]);
        if (r) return Response.json({ ...r, parent: { type: "data_source_id", data_source_id: ds } });
      }
      return new Response("{}", { status: 404 });
    }
    if (u.pathname === "/v1/pages" && init.method === "POST") return Response.json({ id: "new-page" });
    const kids = u.pathname.match(/^\/v1\/blocks\/([^/]+)\/children$/);
    if (kids && init.method === "GET") {
      const list = (blocks[kids[1]] || []).map((b) => ({ ...b, has_children: (blocks[b.id] || []).length > 0 }));
      return Response.json({ results: list, has_more: false });
    }
    if (kids && init.method === "PATCH") {
      const add = (parent, children) =>
        children.map((c) => {
          const id = `b${++nextBlock}`;
          const { children: sub, ...rest } = c[c.type];
          // Notion hands rich text back with plain_text filled in.
          const rt = (rest.rich_text || []).map((r) => (r.type === "text" ? { ...r, plain_text: r.text.content } : r));
          const stored = { id, type: c.type, [c.type]: { ...rest, rich_text: rt } };
          (blocks[parent] ||= []).push(stored);
          if (sub) add(id, sub);
          return stored;
        });
      return Response.json({ results: add(kids[1], body.children) });
    }
    const blk = u.pathname.match(/^\/v1\/blocks\/([^/]+)$/);
    if (blk && init.method === "DELETE") {
      for (const k of Object.keys(blocks)) blocks[k] = blocks[k].filter((b) => b.id !== blk[1]);
      return Response.json({});
    }
    if (pg && init.method === "PATCH") return Response.json({ id: pg[1] });
    return new Response("{}", { status: 400 });
  };
});

async function rpc(key, method, params, id = 1) {
  const res = await worker.fetch(
    new Request(`https://gk.example/mcp/${key}`, {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json, text/event-stream" },
      body: JSON.stringify({ jsonrpc: "2.0", id, method, params }),
    }),
    env,
  );
  return { status: res.status, body: res.status === 200 ? await res.json() : null };
}

async function callTool(key, name, args = {}) {
  const r = await rpc(key, "tools/call", { name, arguments: args });
  return r.body.result;
}

test("unknown or short keys get 404", async () => {
  assert.equal((await rpc("nope-nope-nope-nope-nope", "tools/list")).status, 404);
  assert.equal((await rpc("short", "tools/list")).status, 404);
  const res = await worker.fetch(new Request("https://gk.example/mcp", { method: "POST", body: "{}" }), env);
  assert.equal(res.status, 404);
});

test("bearer header works as well as the key in the path", async () => {
  const res = await worker.fetch(
    new Request("https://gk.example/mcp", {
      method: "POST",
      headers: { authorization: "Bearer claude-key-0123456789abcdef", "content-type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "ping" }),
    }),
    env,
  );
  assert.equal(res.status, 200);
});

test("initialize echoes the protocol version and notifications get 202", async () => {
  const r = await rpc("claude-key-0123456789abcdef", "initialize", { protocolVersion: "2025-06-18" });
  assert.equal(r.body.result.protocolVersion, "2025-06-18");
  assert.match(r.body.result.instructions, /You are "Claude"/);
  const res = await worker.fetch(
    new Request("https://gk.example/mcp/claude-key-0123456789abcdef", {
      method: "POST",
      body: JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }),
    }),
    env,
  );
  assert.equal(res.status, 202);
});

test("a read-only app doesn't get suggest_change", async () => {
  const r = await rpc("chatgpt-key-0123456789abcdef", "tools/list");
  const names = r.body.result.tools.map((x) => x.name);
  assert.deepEqual(names, ["my_access", "get_context", "search"]);
  const r2 = await rpc("claude-key-0123456789abcdef", "tools/list");
  assert.ok(r2.body.result.tools.some((x) => x.name === "suggest_change"));
});

test("an app can't read a section that isn't ticked for it", async () => {
  const res = await callTool("chatgpt-key-0123456789abcdef", "get_context", { section: "work" });
  assert.equal(res.isError, true);
  assert.match(res.content[0].text, /can't read Work/);
  assert.ok(!calls.some((c) => c.path.includes("ds-work-items")), "Work items were never queried");
});

test("items above an app's trust level never come back, even if Notion returned them", async () => {
  const res = await callTool("chatgpt-key-0123456789abcdef", "get_context", { section: "personal" });
  const out = res.content[0].text;
  assert.match(out, /Coffee/);
  assert.doesNotMatch(out, /Resume/);
  assert.doesNotMatch(out, /Old trip/, "archived items are left out");
  const q = calls.find((c) => c.path.includes("ds-personal-items"));
  assert.deepEqual(q.body.filter.and[1], { or: [{ property: "Who can see it", select: { equals: "Any app" } }] });
});

test("search only covers the app's own sections", async () => {
  await callTool("chatgpt-key-0123456789abcdef", "search", { query: "Gaurav" });
  const queried = calls.filter((c) => c.path.includes("/query")).map((c) => c.path);
  assert.ok(queried.some((p) => p.includes("ds-core-items")));
  assert.ok(queried.some((p) => p.includes("ds-personal-items")));
  assert.ok(!queried.some((p) => p.includes("ds-work-items")));
});

test("a most trusted app sees items for most trusted apps", async () => {
  const res = await callTool("claude-key-0123456789abcdef", "get_context", { section: "personal" });
  assert.match(res.content[0].text, /Resume/);
});

test("a removed app gets nothing", async () => {
  const res = await callTool("instinct-key-0123456789abcd", "get_context", { section: "core" });
  assert.equal(res.isError, true);
  assert.ok(!calls.some((c) => c.path.includes("items")));
});

test("a read-only app can't suggest a change even by calling the tool directly", async () => {
  const res = await callTool("chatgpt-key-0123456789abcdef", "suggest_change", {
    section: "core", action: "Add", proposal: "x", proposed_type: "Self", proposed_subtype: "self · taste", change: "Title: x", reason: "y",
  });
  assert.equal(res.isError, true);
  assert.ok(!calls.some((c) => c.path === "/v1/pages"));
});

test("suggest_change creates a pending proposal in the right Inbox", async () => {
  const res = await callTool("claude-key-0123456789abcdef", "suggest_change", {
    section: "personal",
    action: "Update",
    proposal: "Coffee: now two cups",
    proposed_type: "Self",
    proposed_subtype: "self · taste",
    change: "New summary: Two cups a day.\nEverything else unchanged.",
    reason: "Said so today.",
    target_item_id: "p1",
  });
  assert.ok(!res.isError, res.content[0].text);
  const post = calls.find((c) => c.path === "/v1/pages" && c.method === "POST");
  assert.equal(post.body.parent.data_source_id, "ds-personal-inbox");
  assert.equal(post.body.properties.Status.select.name, "Pending");
  assert.equal(post.body.properties["Proposed by"].select.name, "Claude");
  assert.deepEqual(post.body.properties.Target.relation, [{ id: "p1" }]);
});

test("suggest_change refuses a target from another section and an unknown level", async () => {
  const wrong = await callTool("claude-key-0123456789abcdef", "suggest_change", {
    section: "personal", action: "Retire", proposal: "x", proposed_type: "World", proposed_subtype: "world · person",
    change: "New status: Archived", reason: "y", target_item_id: "w1",
  });
  assert.equal(wrong.isError, true);
  const vault = await callTool("claude-key-0123456789abcdef", "suggest_change", {
    section: "core", action: "Add", proposal: "x", proposed_type: "Self", proposed_subtype: "self · taste",
    change: "Title: x\nSummary: y\nLifespan: Rarely changes\nWho can see it: Everyone", reason: "y",
  });
  assert.equal(vault.isError, true);
  assert.ok(!calls.some((c) => c.path === "/v1/pages" && c.method === "POST"));
});

test("parseChange: add, update, retire, and refusals", () => {
  const add = parseChange("Add", "Title: Diet: eggetarian\nSummary: Eats vegetarian food plus eggs.\nLifespan: Changes often\nReview every (days): 365\nWho can see it: Any app\nDomain: Home, Travel\nSource: Stated\nConfidence: High\nDetails: diet: eggetarian");
  assert.equal(add.props["Who can see it"].select.name, "Any app");
  assert.equal(add.props.Lifespan.select.name, "Changes often");
  assert.equal(parseChange("Add", "Title: x\nSummary: y\nLifespan: Permanent\nWho can see it: Any app"), null, "unknown lifespan is refused");
  const upLevel = parseChange("Update", "New who can see it: Most trusted apps.\nEverything else unchanged.");
  assert.equal(upLevel.props["Who can see it"].select.name, "Most trusted apps");
  assert.equal(parseChange("Add", "Title: x\nSummary: y\nLifespan: Rarely changes\nWho can see it: Any app\nWho can see it: Trusted apps"), null, "a field given twice is refused");
  assert.equal(add.props.Name.title[0].text.content, "Diet: eggetarian");
  assert.equal(add.props["Review every (days)"].number, 365);
  assert.deepEqual(add.props.Domain.multi_select, [{ name: "Home" }, { name: "Travel" }]);
  assert.equal(add.props.Details.rich_text[0].text.content, "diet: eggetarian");

  const upd = parseChange("Update", "New details: diet: eggetarian (see Diet in Core)<br />Everything else unchanged.");
  assert.equal(upd.props.Details.rich_text[0].text.content, "diet: eggetarian (see Diet in Core)");

  const append = parseChange("Update", "Add to summary: Sometimes works remotely.\nEverything else unchanged.");
  assert.equal(append.appendSummary, "Sometimes works remotely.");

  const retire = parseChange("Retire", "New status: Archived");
  assert.equal(retire.props.Status.select.name, "Archived");

  assert.equal(parseChange("Add", "Title: x\nSummary: y\nLifespan: Rarely changes\nWho can see it: Everyone"), null, "unknown level is refused");
  assert.equal(parseChange("Update", "Please change the summary to something nicer"), null, "free text is left for a person");
  assert.equal(parseChange("Retire", "New status: Active"), null);
  assert.equal(parseChange("Add", "Title: only a title"), null, "an Add needs the core fields");
});

test("autoFile files an approved Add and marks the proposal Filed", async () => {
  db["ds-core-inbox"] = [
    {
      id: "prop1",
      properties: {
        Action: sel("Add"),
        Status: sel("Approved"),
        "Proposed type": sel("Self"),
        "Proposed subtype": { rich_text: t("self · taste") },
        Change: { rich_text: t("Title: Diet: eggetarian\nSummary: Eats vegetarian food plus eggs.\nLifespan: Changes often\nReview every (days): 365\nWho can see it: Any app\nDomain: Home\nSource: Stated\nConfidence: High\nDetails: diet: eggetarian") },
        Target: { relation: [] },
      },
    },
    {
      id: "prop2",
      properties: {
        Action: sel("Add"),
        Status: sel("Approved"),
        "Proposed type": sel("Self"),
        "Proposed subtype": { rich_text: t("self · taste") },
        Change: { rich_text: t("Something vague the setup app should file by hand") },
        Target: { relation: [] },
      },
    },
  ];
  const filed = await autoFile(env);
  assert.equal(filed, 1);
  const create = calls.find((c) => c.path === "/v1/pages" && c.method === "POST");
  assert.equal(create.body.parent.data_source_id, "ds-core-items");
  assert.equal(create.body.properties.Status.select.name, "Active");
  assert.equal(create.body.properties.Type.select.name, "Self");
  const mark = calls.find((c) => c.path === "/v1/pages/prop1" && c.method === "PATCH");
  assert.equal(mark.body.properties.Status.select.name, "Filed");
  assert.deepEqual(mark.body.properties.Target.relation, [{ id: "new-page" }]);
  assert.ok(!calls.some((c) => c.path === "/v1/pages/prop2"), "unclear proposals are left alone");
});

test("policy: missing level or no sections means no access", () => {
  const p = policyFromRow("X", appRow("X", { core: true, work: false, personal: false, level: null, suggest: false, role: "Contributor", connected: "Connected" }).properties);
  assert.equal(p.blocked, true);
  const f = itemFilter({ level: 1 }, "coffee");
  assert.equal(f.and.length, 3);
});

test("normalizeLevel accepts only the three labels", () => {
  assert.equal(normalizeLevel("trusted apps."), "Trusted apps");
  assert.equal(normalizeLevel("Private"), null);
});

test("my_access reports the trust level and which items it covers", async () => {
  const res = await callTool("chatgpt-key-0123456789abcdef", "my_access");
  const out = JSON.parse(res.content[0].text);
  assert.equal(out.trust_level, "Basic");
  assert.deepEqual(out.sees_items_marked, ["Any app"]);
});

test("the access view lists what each app sees, and doesn't rewrite when nothing changed", async () => {
  assert.equal(await refreshAccessView(env), true);
  const box = blocks["access-page"].find((b) => b.type === "callout");
  assert.ok(box, "the box was created on the Access page");
  const toggles = blocks[box.id].filter((b) => b.type === "toggle");
  const titles = toggles.map((b) => b.toggle.rich_text.map((r) => r.plain_text).join(""));
  assert.deepEqual(titles, [
    "Claude · trust: Most trusted · Core, Work, Personal · 5 items",
    "ChatGPT · trust: Basic · Core, Personal · 2 items",
    "Instinct · sees nothing (removed)",
  ]);
  const chatgpt = blocks[toggles[1].id].map((b) => b.paragraph.rich_text);
  const mentioned = chatgpt.flat().filter((r) => r.type === "mention").map((r) => r.mention.page.id);
  assert.deepEqual(mentioned, ["c1", "p1"], "only Any app items in Core and Personal, no archived ones");
  const flat = chatgpt.map((rt) => rt.map((r) => r.plain_text ?? "").join(""));
  assert.ok(flat.some((l) => l.startsWith("Work: not ticked")));
  assert.ok(flat.some((l) => l === "Above its trust level, so hidden: Core 1, Personal 1."));

  const before = calls.length;
  assert.equal(await refreshAccessView(env), false, "nothing changed, nothing written");
  assert.ok(!calls.slice(before).some((c) => c.method === "DELETE" || c.method === "PATCH"));

  db["ds-personal-items"][0].properties["Who can see it"] = sel("Trusted apps");
  assert.equal(await refreshAccessView(env), true, "a changed label rebuilds the box");
  const box2 = blocks["access-page"].filter((b) => b.type === "callout");
  assert.equal(box2.length, 1, "the same box is reused");
});

test("/refresh/<setup app key> rebuilds the box; other keys get 404", async () => {
  const ok = await worker.fetch(new Request("https://gk.example/refresh/claude-key-0123456789abcdef"), env);
  assert.equal(ok.status, 200);
  assert.match(await ok.text(), /rebuilt/);
  const no = await worker.fetch(new Request("https://gk.example/refresh/chatgpt-key-0123456789abcdef"), env);
  assert.equal(no.status, 404);
});

function proposal(id, status, action, change, target) {
  return {
    id,
    created_time: "2026-12-12T10:00:00.000Z",
    properties: {
      Proposal: { title: t(`Proposal ${id}`) },
      Action: sel(action),
      Status: sel(status),
      "Proposed type": sel("Self"),
      "Proposed subtype": { rich_text: t("self · taste") },
      Change: { rich_text: t(change) },
      Reason: { rich_text: t("why") },
      "Proposed by": sel("Claude"),
      Target: { relation: target ? [{ id: target }] : [] },
      "Decided on": { date: null },
    },
  };
}

test("only the setup app gets the weekly-check tools", async () => {
  const claude = (await rpc("claude-key-0123456789abcdef", "tools/list")).body.result.tools.map((x) => x.name);
  for (const n of ["read_inbox", "file_proposal", "update_item", "post_check_in"]) assert.ok(claude.includes(n), n);
  const res = await callTool("chatgpt-key-0123456789abcdef", "update_item", { item_id: "c1", action: "confirm" });
  assert.equal(res.isError, true);
  assert.ok(!calls.some((c) => c.method === "PATCH"));
});

test("file_proposal files only Approved proposals, and can turn an Add into an update", async () => {
  db["ds-personal-inbox"] = [
    proposal("pp1", "Pending", "Update", "New summary: x\nEverything else unchanged.", "p1"),
    proposal("pp2", "Approved", "Add", "Title: Coffee\nSummary: Two cups a day.\nLifespan: Changes often\nWho can see it: Any app"),
  ];
  const pending = await callTool("claude-key-0123456789abcdef", "file_proposal", { proposal_id: "pp1" });
  assert.equal(pending.isError, true);
  const ok = await callTool("claude-key-0123456789abcdef", "file_proposal", { proposal_id: "pp2", target_item_id: "p1" });
  assert.ok(!ok.isError, ok.content[0].text);
  assert.ok(calls.some((c) => c.path === "/v1/pages/p1" && c.method === "PATCH"), "the existing item was updated");
  assert.ok(!calls.some((c) => c.path === "/v1/pages" && c.method === "POST"), "no duplicate item was created");
  const mark = calls.find((c) => c.path === "/v1/pages/pp2" && c.method === "PATCH");
  assert.equal(mark.body.properties.Status.select.name, "Filed");
});

test("update_item confirms and archives, and won't supersede across sections", async () => {
  const ok = await callTool("claude-key-0123456789abcdef", "update_item", { item_id: "p1", action: "confirm" });
  assert.ok(!ok.isError, ok.content[0].text);
  const patch = calls.find((c) => c.path === "/v1/pages/p1" && c.method === "PATCH");
  assert.ok(patch.body.properties["Last confirmed"]);
  const cross = await callTool("claude-key-0123456789abcdef", "update_item", { item_id: "p1", action: "supersede", superseded_by: "c1" });
  assert.equal(cross.isError, true);
});

test("read_inbox lists a section's proposals for the setup app", async () => {
  db["ds-core-inbox"] = [proposal("cp1", "Pending", "Add", "Title: x")];
  const res = await callTool("claude-key-0123456789abcdef", "read_inbox", { section: "core", view: "to_review" });
  assert.match(res.content[0].text, /Proposal cp1/);
});

test("finish_sync stamps Last sync on the app's own row", async () => {
  const res = await callTool("claude-key-0123456789abcdef", "finish_sync", { proposed: 2 });
  assert.ok(!res.isError, res.content[0].text);
  const patch = calls.find((c) => c.path === "/v1/pages/row-Claude" && c.method === "PATCH");
  assert.ok(patch.body.properties["Last sync"].date.start);
  const no = await callTool("chatgpt-key-0123456789abcdef", "finish_sync", { proposed: 0 });
  assert.equal(no.isError, true, "an app that can't suggest changes can't report a sync");
});

test("merge_proposals keeps one, marks the rest Merged and never approves", async () => {
  db["ds-core-inbox"] = [
    proposal("k1", "Pending", "Add", "Title: Short answers"),
    proposal("d1", "Pending", "Add", "Title: Short answers"),
  ];
  const res = await callTool("claude-key-0123456789abcdef", "merge_proposals", { keep_id: "k1", duplicate_ids: ["d1"] });
  assert.ok(!res.isError, res.content[0].text);
  const dup = calls.find((c) => c.path === "/v1/pages/d1" && c.method === "PATCH");
  assert.equal(dup.body.properties.Status.select.name, "Merged");
  const kept = calls.find((c) => c.path === "/v1/pages/k1" && c.method === "PATCH");
  assert.ok(!kept.body.properties.Status, "the kept proposal's status isn't touched");
  assert.match(kept.body.properties.Reason.rich_text.map((r) => r.text.content).join(""), /Also proposed by/);
});

test("merge_proposals refuses proposals from different Inboxes", async () => {
  db["ds-core-inbox"] = [proposal("k1", "Pending", "Add", "x")];
  db["ds-personal-inbox"] = [proposal("d1", "Pending", "Add", "x")];
  const res = await callTool("claude-key-0123456789abcdef", "merge_proposals", { keep_id: "k1", duplicate_ids: ["d1"] });
  assert.equal(res.isError, true);
});

test("sync_status lists apps with their last sync", async () => {
  db["ds-apps"][1].properties["Last sync"] = { date: { start: "2026-12-12" } };
  const res = await callTool("claude-key-0123456789abcdef", "sync_status", {});
  assert.match(res.content[0].text, /ChatGPT · no · 2026-12-12/);
  assert.doesNotMatch(res.content[0].text, /Instinct/);
});

test("sync_steps serves the sync guide without the web", async () => {
  const res = await callTool("claude-key-0123456789abcdef", "sync_steps", {});
  assert.match(res.content[0].text, /finish_sync/);
  const no = await callTool("chatgpt-key-0123456789abcdef", "sync_steps", {});
  assert.equal(no.isError, true);
});

test("an app can add proposals to a section it can't read, but not change items there", async () => {
  db["ds-apps"][1].properties["Can suggest changes"] = cb(true); // ChatGPT: Core and Personal only
  const add = await callTool("chatgpt-key-0123456789abcdef", "suggest_change", {
    section: "work", action: "Add", proposal: "New project", proposed_type: "Work", proposed_subtype: "work · project",
    change: "Title: New project\nSummary: x\nLifespan: Changes often\nWho can see it: Any app", reason: "Weekly sync: test",
  });
  assert.ok(!add.isError, add.content[0].text);
  const post = calls.find((c) => c.path === "/v1/pages" && c.method === "POST");
  assert.equal(post.body.parent.data_source_id, "ds-work-inbox");
  assert.match(post.body.properties.Reason.rich_text.map((r) => r.text.content).join(""), /can't read Work/);
  const upd = await callTool("chatgpt-key-0123456789abcdef", "suggest_change", {
    section: "work", action: "Update", proposal: "x", proposed_type: "World", proposed_subtype: "world · person",
    change: "New summary: y\nEverything else unchanged.", reason: "r", target_item_id: "w1",
  });
  assert.equal(upd.isError, true);
  assert.ok(!calls.some((c) => c.method === "GET" && c.path === "/v1/pages/w1"), "it never reads the Work item");
  const ctx = await callTool("chatgpt-key-0123456789abcdef", "get_context", { section: "work" });
  assert.equal(ctx.isError, true, "and still can't read Work");
});

test("an approved Confirm refreshes Last confirmed; a rejected one retires the item", async () => {
  db["ds-core-inbox"] = [
    { ...proposal("cf1", "Approved", "Confirm", "Still true?", "c1") },
    { ...proposal("cf2", "Rejected", "Confirm", "Still true?", "c2") },
  ];
  await autoFile(env);
  const c1 = calls.find((c) => c.path === "/v1/pages/c1" && c.method === "PATCH");
  assert.ok(c1.body.properties["Last confirmed"]);
  const c2 = calls.find((c) => c.path === "/v1/pages/c2" && c.method === "PATCH");
  assert.equal(c2.body.properties.Status.select.name, "Archived");
  const filed = calls.find((c) => c.path === "/v1/pages/cf1" && c.method === "PATCH");
  assert.equal(filed.body.properties.Status.select.name, "Filed");
  const dated = calls.find((c) => c.path === "/v1/pages/cf2" && c.method === "PATCH");
  assert.ok(dated.body.properties["Decided on"].date.start);
});

test("only the setup app can ask Still true? (Confirm)", async () => {
  db["ds-apps"][1].properties["Can suggest changes"] = cb(true);
  const res = await callTool("chatgpt-key-0123456789abcdef", "suggest_change", {
    section: "core", action: "Confirm", proposal: "Still true?", proposed_type: "Self", proposed_subtype: "self · x",
    change: "Still true?", reason: "r", target_item_id: "c1",
  });
  assert.equal(res.isError, true);
});

test("post_check_in writes the one line on the Review page", async () => {
  const withReview = { ...env, JUDWAA_CONFIG: JSON.stringify({ ...IDS, review_page: "review-page" }) };
  blocks["review-page"] = [{ id: "box", type: "callout", callout: { rich_text: t("This week: nothing yet") }, has_children: false }];
  const real = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    const u = new URL(url);
    if (u.pathname === "/v1/blocks/box" && init.method === "PATCH") {
      calls.push({ method: "PATCH", path: u.pathname, body: JSON.parse(init.body) });
      return Response.json({ id: "box" });
    }
    if (u.pathname === "/v1/pages/review-page" && init.method === "GET") return Response.json({ id: "review-page", url: "https://notion.so/review" });
    return real(url, init);
  };
  const res = await worker.fetch(
    new Request("https://gk.example/mcp/claude-key-0123456789abcdef", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "post_check_in", arguments: { text: "Reported: ChatGPT · Missing: Gemini" } } }),
    }),
    withReview,
  );
  const out = await res.json();
  assert.match(out.result.content[0].text, /notion.so\/review/);
  const patch = calls.find((c) => c.path === "/v1/blocks/box");
  assert.match(patch.body.callout.rich_text.map((r) => r.text.content).join(""), /Missing: Gemini/);
  assert.ok(!calls.some((c) => c.path === "/v1/pages" && c.method === "POST"), "no new page each week");
});

test("auto-filing never makes a second item with the same title", async () => {
  const add = (id, title) => proposal(id, "Approved", "Add", `Title: ${title}\nSummary: s\nLifespan: Changes often\nWho can see it: Any app`);
  db["ds-personal-inbox"] = [add("a1", "Coffee"), add("a2", "Morning walks"), add("a3", "morning walks")];
  await autoFile(env);
  const created = calls.filter((c) => c.path === "/v1/pages" && c.method === "POST");
  assert.equal(created.length, 1, "only Morning walks is created once");
  for (const id of ["a1", "a3"]) {
    assert.ok(!calls.some((c) => c.path === `/v1/pages/${id}` && c.method === "PATCH"), `${id} is left Approved for the setup app`);
  }
});

// ---------------------------------------------------------------- audit fixes

const addChange = (title, level = "Any app") => `Title: ${title}\nSummary: s\nLifespan: Changes often\nWho can see it: ${level}`;

test("GET answers the same for any key, so it can't be used to test keys", async () => {
  for (const key of ["claude-key-0123456789abcdef", "nope-nope-nope-nope-nope"]) {
    const res = await worker.fetch(new Request(`https://gk.example/mcp/${key}`, { method: "GET" }), env);
    assert.equal(res.status, 405);
  }
});

test("oversized batches are refused", async () => {
  const batch = Array.from({ length: 21 }, (_, i) => ({ jsonrpc: "2.0", id: i, method: "ping" }));
  const res = await worker.fetch(new Request("https://gk.example/mcp/claude-key-0123456789abcdef", { method: "POST", body: JSON.stringify(batch) }), env);
  assert.equal(res.status, 400);
});

test("suggest_change refuses secrets, unknown subtypes, and gives one answer for any unusable target", async () => {
  const base = { section: "core", action: "Add", proposal: "x", proposed_type: "Self", proposed_subtype: "self · taste", reason: "r" };
  const secret = await callTool("claude-key-0123456789abcdef", "suggest_change", { ...base, change: addChange("Contact") + "\nDetails: mail me at a.b@example.com" });
  assert.equal(secret.isError, true);
  assert.match(secret.content[0].text, /email/);
  const badSub = await callTool("claude-key-0123456789abcdef", "suggest_change", { ...base, proposed_subtype: "self · mood", change: addChange("x") });
  assert.equal(badSub.isError, true);
  db["ds-core-items"].push(item("c3", "Old", "Self", "Any app", "Archived"));
  const upd = { ...base, action: "Update", change: "New summary: y\nEverything else unchanged." };
  const archived = await callTool("claude-key-0123456789abcdef", "suggest_change", { ...upd, target_item_id: "c3" });
  const missing = await callTool("claude-key-0123456789abcdef", "suggest_change", { ...upd, target_item_id: "does-not-exist" });
  const traversal = await callTool("claude-key-0123456789abcdef", "suggest_change", { ...upd, target_item_id: "../blocks/x" });
  assert.equal(archived.content[0].text, missing.content[0].text);
  assert.equal(missing.content[0].text, traversal.content[0].text);
  assert.ok(!calls.some((c) => c.path.includes("/blocks/x")));
});

test("file_proposal can't rewrite an approved change that is already readable", async () => {
  db["ds-core-inbox"] = [proposal("ap1", "Approved", "Add", addChange("Late nights", "Most trusted apps"))];
  const res = await callTool("claude-key-0123456789abcdef", "file_proposal", { proposal_id: "ap1", change: addChange("Late nights", "Any app") });
  assert.ok(!res.isError, res.content[0].text);
  const created = calls.find((c) => c.path === "/v1/pages" && c.method === "POST");
  assert.equal(created.body.properties["Who can see it"].select.name, "Most trusted apps");
});

test("file_proposal keeps the approved text when it rewrites an unreadable one", async () => {
  db["ds-core-inbox"] = [proposal("ap2", "Approved", "Add", "please remember late nights")];
  const res = await callTool("claude-key-0123456789abcdef", "file_proposal", { proposal_id: "ap2", change: addChange("Late nights") });
  assert.ok(!res.isError, res.content[0].text);
  const mark = calls.find((c) => c.path === "/v1/pages/ap2" && c.method === "PATCH");
  assert.match(mark.body.properties.Reason.rich_text.map((r) => r.text.content).join(""), /please remember late nights/);
});

test("update_item only confirms, or archives items whose end date has passed", async () => {
  const p = item("p9", "Trip", "Work", "Any app");
  p.properties.Lifespan = sel("Ends on a date");
  p.properties["Expires on"] = { date: { start: "2020-01-01" } };
  const q = item("p10", "Plan", "Work", "Any app");
  q.properties.Lifespan = sel("Ends on a date");
  q.properties["Expires on"] = { date: { start: "2999-01-01" } };
  db["ds-personal-items"].push(p, q);
  assert.ok(!(await callTool("claude-key-0123456789abcdef", "update_item", { item_id: "p9", action: "archive" })).isError);
  assert.equal((await callTool("claude-key-0123456789abcdef", "update_item", { item_id: "p10", action: "archive" })).isError, true);
  assert.equal((await callTool("claude-key-0123456789abcdef", "update_item", { item_id: "p1", action: "done" })).isError, true);
});

test("the duplicate check ignores punctuation and case, and works in any script", async () => {
  db["ds-personal-inbox"] = [
    proposal("d1", "Approved", "Add", addChange("Coffee!")),
    proposal("d2", "Approved", "Add", addChange("जुड़वाँ")),
    proposal("d3", "Approved", "Add", addChange("परिवार")),
  ];
  await autoFile(env);
  const created = calls.filter((c) => c.path === "/v1/pages" && c.method === "POST").map((c) => c.body.properties.Name.title[0].text.content);
  assert.deepEqual(created.sort(), ["जुड़वाँ", "परिवार"].sort());
});

test("a scheduled run stays under Cloudflare's 50-request limit", async () => {
  db["ds-core-inbox"] = Array.from({ length: 30 }, (_, i) => proposal(`b${i}`, "Approved", "Add", addChange(`Thing ${i}`)));
  const out = await runScheduled({ ...env, AUTO_FILE: "on" }, Date.UTC(2026, 11, 12, 10, 0));
  assert.ok(calls.length <= 50, `made ${calls.length} requests`);
  assert.ok(out.filed > 0 && out.filed <= 10);
});

test("apps marked Not connected yet, or listed twice, get nothing", async () => {
  db["ds-apps"][1].properties.Connected = sel("Not connected yet");
  assert.match((await callTool("chatgpt-key-0123456789abcdef", "my_access", {})).content[0].text, /no access|can't/i);
  _clearPolicyCache();
  db["ds-apps"][1].properties.Connected = sel("Connected");
  db["ds-apps"].push(appRow("ChatGPT", { core: true, work: true, personal: true, level: "Most trusted", suggest: true, role: "Contributor", connected: "Connected" }));
  const res = await callTool("chatgpt-key-0123456789abcdef", "get_context", { section: "core" });
  assert.equal(res.isError, true);
});

test("parseChange: no empty titles, wrapped lines continue, Superseded by only on a Retire", () => {
  assert.equal(parseChange("Add", "Title: \nSummary: s\nLifespan: Changes often\nWho can see it: Any app"), null);
  const wrapped = parseChange("Add", "Title: T\nSummary: first line\nsecond line\nLifespan: Changes often\nWho can see it: Any app");
  assert.equal(wrapped.props.Summary.rich_text[0].text.content, "first line second line");
  assert.equal(parseChange("Retire", "New status: Superseded\nNew superseded by: abc-123").supersededBy, "abc-123");
  assert.equal(parseChange("Update", "New summary: x\nNew superseded by: abc-123"), null);
});

test("helpers: secrets and subtypes", () => {
  assert.equal(looksSecret("Card 4111 1111 1111 1111"), "a card number");
  assert.equal(looksSecret("Prefers short answers, met on 2026-12-12"), null);
  assert.equal(validSubtype("Guidance", "guidance · memory_rule"), "guidance · memory_rule");
  assert.equal(validSubtype("Self", "guidance · rule"), null);
});
