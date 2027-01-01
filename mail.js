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
      "MailerSend: отправка не подтверждена, HTTP " +
        response.status +
        (code ? " " + code : ""),
    );
  }
  return id;
}

const limits = { name: 100, contact: 254, idea: 4000 };

export function createSubmission(notify = notifyIdea) {
  const hits = new Map();
  let reset = 0;
  return async function submit(formData, ip) {
    if (Date.now() >= reset) {
      hits.clear();
      reset = Date.now() + 60000;
    }
    const count = hits.get(ip) || 0;
    hits.set(ip, count + 1);
    const fields = {};
    let valid = formData instanceof FormData;
    for (const [key, max] of Object.entries(limits)) {
      const value = formData instanceof FormData ? formData.get(key) : null;
      if (typeof value !== "string" || !value.trim() || value.length > max)
        valid = false;
      fields[key] = typeof value === "string" ? value.slice(0, max) : "";
    }
    const fail = (message) => ({ message, fields });
    if (count >= 12)
      return fail("Слишком много запросов. Повторите через минуту.");
    if (!valid) return fail("Проверьте заполнение полей.");
    const contact = fields.contact.trim();
    if (
      !/^(?:@?[a-zA-Z][a-zA-Z0-9_]{4,31}|[^@\s]+@[^@\s]+\.[^@\s]+)$/.test(
        contact,
      )
    )
      return fail("Укажите почту или имя в Telegram, например @username.");
    try {
      const id = await notify({
        date: new Date().toISOString(),
        name: fields.name.trim(),
        contact,
        idea: fields.idea.trim(),
      });
      if (id) {
        console.info("MailerSend: принято", id);
        return {
          message:
            "Спасибо! Заявка принята. Мы свяжемся с вами по указанному контакту.",
          fields: {},
        };
      }
    } catch (error) {
      console.error(
        error?.message?.startsWith("MailerSend:")
          ? error.message
          : "MailerSend: ошибка соединения",
      );
    }
    return fail("Не удалось подтвердить отправку заявки. Попробуйте позже.");
  };
}
