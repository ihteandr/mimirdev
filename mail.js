export async function notifyIdea(entry, config = process.env, request = fetch) {
  const {
    MAILERSEND_API_TOKEN: token,
    MAILERSEND_FROM: from,
    MAILERSEND_TO: to,
  } = config;
  if (!token || !from || !to)
    throw new Error("MailerSend: неполная конфигурация");

  const response = await request("https://api.mailersend.com/v1/email", {
    method: "POST",
    redirect: "error",
    signal: AbortSignal.timeout(10000),
    headers: {
      Authorization: "Bearer " + token,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      from: { name: "Mimir", email: from },
      to: [{ email: to }],
      subject: "Новая заявка с сайта Mimir",
      text: [
        "Дата: " + entry.date,
        "Имя: " + entry.name,
        "Контакт: " + entry.contact,
        "",
        "Идея:",
        entry.idea,
      ].join("\n"),
    }),
  });
  const id = response.headers.get("x-message-id");
  if (response.status !== 202 || !id) {
    const body = await response.json().catch(() => null);
    const code = body?.message?.match?.(/MS[0-9]{5}/)?.[0];
    throw new Error(
      "MailerSend: отправка не подтверждена, HTTP " + response.status + (code ? " " + code : ""),
    );
  }
  return id;
}

function fail(status, error) {
  return Response.json({ error }, { status });
}

export function createHandler(notify = notifyIdea) {
  const hits = new Map();
  let reset = 0;
  return async function handle(request) {
    const headers = request.headers;
    if (headers.get("content-type")?.split(";")[0] !== "application/json")
      return fail(415, "Неверный формат.");
    if (Date.now() >= reset) {
      hits.clear();
      reset = Date.now() + 60000;
    }
    const ip =
      headers.get("x-real-ip") ||
      headers.get("x-forwarded-for")?.split(",")[0] ||
      "local";
    const count = hits.get(ip) || 0;
    if (count >= 12)
      return fail(429, "Слишком много запросов. Повторите через минуту.");
    hits.set(ip, count + 1);
    let body;
    try {
      const chunks = [];
      let size = 0;
      for await (const chunk of request.body) {
        size += chunk.length;
        if (size > 30000) return fail(413, "Слишком длинное сообщение.");
        chunks.push(chunk);
      }
      body = JSON.parse(Buffer.concat(chunks).toString());
    } catch {
      return fail(400, "Неверный формат.");
    }
    const entry = { date: new Date().toISOString() };
    for (const [key, max] of Object.entries({
      name: 100,
      contact: 254,
      idea: 4000,
    })) {
      const value = body?.[key];
      if (typeof value !== "string" || !value.trim() || value.length > max)
        return fail(400, "Проверьте заполнение полей.");
      entry[key] = value.trim();
    }
    if (
      !/^(?:@?[a-zA-Z][a-zA-Z0-9_]{4,31}|[^@\s]+@[^@\s]+\.[^@\s]+)$/.test(
        entry.contact,
      )
    )
      return fail(400, "Укажите почту или имя в Telegram, например @username.");
    try {
      const id = await notify(entry);
      if (id) {
        console.info("MailerSend: принято", id);
        return Response.json(
          { ok: true, emailAccepted: true },
          { status: 202 },
        );
      }
    } catch (error) {
      console.error(
        error?.message?.startsWith("MailerSend:")
          ? error.message
          : "MailerSend: ошибка соединения",
      );
    }
    return fail(
      503,
      "Не удалось подтвердить отправку заявки. Попробуйте позже.",
    );
  };
}
