import { test } from "node:test";
import assert from "node:assert/strict";
import { createSubmission, notifyIdea } from "./mail.js";

const idea = { name: "Тест", contact: "@alice", idea: "Сайт" };
function form(fields = idea) {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
}

test("Форма отправляет только проверенные поля и очищается при успехе", async () => {
  const sent = [];
  const submit = createSubmission(async (entry) => {
    sent.push(entry);
    return "id";
  });
  for (const invalid of [
    { contact: "!!" },
    { idea: "a".repeat(4001) },
    { name: "  " },
  ]) {
    const result = await submit(form({ ...idea, ...invalid }), "ip");
    assert.ok(result.fields.name);
  }
  const result = await submit(form({ ...idea, to: "other@example.com" }), "ip");
  assert.deepEqual(result.fields, {});
  assert.match(result.message, /Спасибо/);
  assert.equal(sent.length, 1);
  const { date, ...fields } = sent[0];
  assert.ok(Date.parse(date));
  assert.deepEqual(fields, idea);
});

test("Ошибка почты сохраняет поля и не раскрывает служебные данные", async () => {
  const submit = createSubmission(async () => {
    throw new Error("private");
  });
  const result = await submit(form(), "ip");
  assert.deepEqual(result.fields, idea);
  assert.doesNotMatch(result.message, /private/);
});

test("Лимит действует отдельно для каждого IP", async () => {
  const submit = createSubmission(async () => "id");
  for (let i = 0; i < 12; i++) await submit(form({}), "ip");
  assert.match((await submit(form(), "ip")).message, /Слишком много/);
  assert.match((await submit(form(), "another")).message, /Спасибо/);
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
