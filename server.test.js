import { test } from "node:test";
import assert from "node:assert/strict";
import { createHandler, notifyIdea } from "./mail.js";
const idea = { name: "Тест", contact: "@alice", idea: "Сайт" };
function post(handle, fields = idea) {
  return handle(
    new Request("http://localhost/api/ideas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(fields),
    }),
  );
}

test("Форма отправляет только проверенные поля", async () => {
  const sent = [];
  const handle = createHandler(async (entry) => {
    sent.push(entry);
    return "id";
  });
  assert.equal((await post(handle, { ...idea, contact: "!!" })).status, 400);
  assert.equal(
    (await post(handle, { ...idea, idea: " ".repeat(31000) })).status,
    413,
  );
  const accepted = await post(handle, { ...idea, to: "other@example.com" });
  assert.equal(accepted.status, 202);
  assert.deepEqual(await accepted.json(), { ok: true, emailAccepted: true });
  assert.equal(sent.length, 1);
  const { date, ...fields } = sent[0];
  assert.ok(Date.parse(date));
  assert.deepEqual(fields, idea);
});
test("При отказе сервиса форма не получает подтверждение", async () => {
  const result = await post(
    createHandler(async () => {
      throw new Error("private");
    }),
  );
  assert.equal(result.status, 503);
  assert.doesNotMatch(await result.text(), /private/);
});
test("Лимит запросов", async () => {
  const handle = createHandler();
  for (let i = 0; i < 12; i++)
    assert.equal((await post(handle, {})).status, 400);
  assert.equal((await post(handle, {})).status, 429);
});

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
