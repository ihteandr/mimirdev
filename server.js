import { createServer } from "node:http";
import { appendFile, mkdir, readFile, readdir } from "node:fs/promises";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { notifyIdea } from "./mail.js";
const root = fileURLToPath(new URL("./public/", import.meta.url));
const files = new Set(await readdir(root));
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
};
const dir =
  process.env.DATA_DIR || fileURLToPath(new URL("./data/", import.meta.url));
const limits = new Map();
setInterval(() => limits.clear(), 60000).unref();
export function createApp(notify = notifyIdea) {
  return createServer(async (req, res) => {
    const json = (status, error, emailAccepted) =>
      res
        .writeHead(status, {
          "Content-Type": "application/json; charset=utf-8",
        })
        .end(JSON.stringify(error ? { error } : { ok: true, emailAccepted }));
    try {
      const path = req.url.split("?")[0];
      if (req.method === "POST" && path === "/api/ideas") {
        if (req.headers["content-type"]?.split(";")[0] !== "application/json")
          return json(415, "Неверный формат.");
        const ip = req.socket.remoteAddress;
        if (limits.get(ip) >= 12)
          return json(429, "Слишком много запросов. Повторите через минуту.");
        limits.set(ip, (limits.get(ip) || 0) + 1);
        let raw = "";
        req.setEncoding("utf8");
        for await (const chunk of req) {
          raw += chunk;
          if (raw.length > 30000)
            return json(413, "Слишком длинное сообщение.");
        }
        let body;
        try {
          body = JSON.parse(raw);
        } catch {
          return json(400, "Неверный формат.");
        }
        const entry = { date: new Date().toISOString() };
        for (const [field, max] of Object.entries({
          name: 100,
          contact: 254,
          idea: 4000,
        })) {
          const value = body?.[field];
          if (typeof value !== "string" || !value.trim() || value.length > max)
            return json(400, "Проверьте заполнение полей.");
          entry[field] = value.trim();
        }
        if (
          !/^(?:@?[a-zA-Z][a-zA-Z0-9_]{4,31}|[^@\s]+@[^@\s]+\.[^@\s]+)$/.test(
            entry.contact,
          )
        )
          return json(
            400,
            "Укажите почту или имя в Telegram, например @username.",
          );
        await mkdir(dir, { recursive: true, mode: 0o700 });
        await appendFile(
          join(dir, "ideas.jsonl"),
          JSON.stringify(entry) + "\n",
          {
            mode: 0o600,
          },
        );
        let emailAccepted = false;
        try {
          const id = await notify(entry);
          emailAccepted = Boolean(id);
          console.info("MailerSend: заявка принята к отправке", id);
        } catch (error) {
          console.error(
            "Заявка сохранена без подтверждения отправки",
            entry.date,
            error.message?.startsWith("MailerSend:")
              ? error.message
              : "Ошибка соединения",
          );
        }
        return json(201, null, emailAccepted);
      }
      const file = path === "/" ? "index.html" : path.slice(1);
      if (!["GET", "HEAD"].includes(req.method) || !files.has(file))
        return res.writeHead(404).end();
      const content = await readFile(join(root, file));
      res
        .writeHead(200, {
          "Content-Type": types[extname(file)] || "text/plain",
          "X-Content-Type-Options": "nosniff",
          "Content-Security-Policy":
            "default-src 'self'; connect-src 'self' https://api.mailersend.com; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
        })
        .end(content);
    } catch {
      json(500, "Не удалось сохранить заявку. Попробуйте позже.");
    }
  });
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    process.loadEnvFile();
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
  const server = createApp();
  server.listen(
    Number(process.env.PORT || 3000),
    process.env.HOST || "127.0.0.1",
    () =>
      console.log(
        "Mimir http://" +
          server.address().address +
          ":" +
          server.address().port,
      ),
  );
}
