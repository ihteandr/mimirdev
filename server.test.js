import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

test("Заявки проверяются, сохраняются и недоступны через сайт", async (t) => {
  const dir = await mkdtemp(join(tmpdir(), "mimir-test-"));
  process.env.DATA_DIR = dir;
  const { createApp } = await import("./server.js");
  const sent = [];
  const server = createApp(async (entry) => {
    sent.push(entry);
    if (entry.contact === "user@example.com")
      throw new Error("MailerSend: HTTP 422");
    return "test-id";
  });
  t.after(async () => {
    server.close();
    await rm(dir, { recursive: true, force: true });
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const url = "http://127.0.0.1:" + server.address().port;
  const idea = { name: "Тест", contact: "@alice", idea: "Сайт" };
  const post = (contact) =>
    fetch(url + "/api/ideas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...idea, contact }),
    });
  assert.equal((await post("!!")).status, 400);
  const accepted = await post(idea.contact);
  assert.equal(accepted.status, 201);
  assert.deepEqual(await accepted.json(), { ok: true, emailAccepted: true });
  const saved = JSON.parse(await readFile(join(dir, "ideas.jsonl"), "utf8"));
  delete saved.date;
  assert.deepEqual(saved, idea);
  const rejected = await post("user@example.com");
  assert.equal(rejected.status, 201);
  assert.deepEqual(await rejected.json(), { ok: true, emailAccepted: false });
  assert.deepEqual(
    sent.map((entry) => entry.contact),
    ["@alice", "user@example.com"],
  );
  assert.equal((await fetch(url + "/.env")).status, 404);
  assert.equal((await fetch(url + "/data/ideas.jsonl")).status, 404);
});

import { notifyIdea } from "./mail.js";

test("Письмо отправляется только на настроенный адрес", async () => {
  const config = {
    MAILERSEND_API_TOKEN: "fake",
    MAILERSEND_FROM: "site@example.org",
    MAILERSEND_TO: "inbox@example.org",
  };
  const entry = {
    date: "2026-01-01",
    name: "Анна",
    contact: "@alice",
    idea: "Сайт",
    to: "other@example.org",
  };
  const id = await notifyIdea(entry, config, async (url, options) => {
    assert.equal(url, "https://api.mailersend.com/v1/email");
    assert.equal(options.headers.Authorization, "Bearer fake");
    const body = JSON.parse(options.body);
    assert.deepEqual(body.to, [{ email: config.MAILERSEND_TO }]);
    assert.equal(body.from.email, config.MAILERSEND_FROM);
    for (const field of ["name", "contact", "idea", "date"])
      assert.ok(body.text.includes(entry[field]));
    return new Response(null, {
      status: 202,
      headers: { "x-message-id": "id" },
    });
  });
  assert.equal(id, "id");
  await assert.rejects(
    notifyIdea(entry, config, async () => new Response(null, { status: 403 })),
    /HTTP 403/,
  );
  await assert.rejects(
    notifyIdea(entry, config, async () => new Response(null, { status: 202 })),
    /не подтверждена/,
  );
});
