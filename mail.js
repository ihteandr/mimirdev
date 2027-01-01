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
  if (response.status !== 202 || !id)
    throw new Error(
      "MailerSend: отправка не подтверждена, HTTP " + response.status,
    );
  return id;
}
