const toggle = document.querySelector(".toggle");
const EMAIL_API_TOKEN = 'mlsn.05e446969c878298bd8a207257421620e1e1f13b0e4cbecf8c403478e2f1c720';
function menu(open) {
  toggle.setAttribute("aria-expanded", String(open));
}
document.addEventListener("click", (e) =>
  menu(
    toggle.contains(e.target) &&
      toggle.getAttribute("aria-expanded") === "false",
  ),
);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
    menu(false);
    toggle.focus();
  }
});
document.addEventListener("focusin", (e) => {
  if (!e.target.closest("header")) menu(false);
});

const submitButton = document.querySelector("#contact .form button");

async function sendIdeaEmail() {
  const entry = {
    date: new Date().toISOString(),
    name: document.querySelector("#contact .form input[name='name']").value,
    contact: document.querySelector("input[name='contact']").value,
    idea: document.querySelector("textarea[name='idea']").value,
  }
  const response = await fetch("https://api.mailersend.com/v1/email", {
    method: "POST",
    redirect: "error",
    signal: AbortSignal.timeout(10000),
    headers: {
      Authorization: "Bearer " + EMAIL_API_TOKEN,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      from: { name: "Mimir", email: 'noreply@mimirdev.com' },
      to: [{ email: 'ghukasyan.vladimir@gmail.com' }],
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
  const result = await response.json();
  console.log(result);
  if (!response.ok || !result.ok) {
    return result.error || "Не удалось сохранить заявку. Попробуйте позже.";
  }
  form.reset();
  return result.emailAccepted
    ? "Спасибо! Заявка принята. Мы свяжемся с вами по указанному контакту."
    : "Заявка сохранена. Почтовый сервис не подтвердил отправку уведомления. Повторно отправлять заявку не нужно.";
}

submitButton.addEventListener("click", async (e) => {
  const button = e.target;
  const output = document.querySelector("#contact .form output");
  if (button.disabled) return;
  button.disabled = true;
  output.textContent = "Отправляем…";
  try {
    output.textContent = await sendIdeaEmail();
  } catch (error) {
    console.error(error);
    output.textContent =
      "Не удалось подтвердить отправку. Проверьте соединение и попробуйте ещё раз.";
  } finally {
    button.disabled = false;
  }
});

const scene = document.querySelector(".scene"),
  canvas = scene.querySelector("canvas"),
  ctx = canvas.getContext("2d");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const stars = Array.from({ length: 320 }, () => [
  Math.random() * 450,
  Math.random() * 410,
  Math.random() * 6,
  Math.random() * 1.3 + 0.2,
]);
const glyphs = [
  "M0 0L5 9 0 18V0L7 4 0 9",
  "M0 0L5 6 10 0M5 6V18",
  "M0 18V0L7 5 0 10 8 18",
  "M0 0L10 18V0L0 18Z",
  "M0 18V0L8 4M0 6L7 10",
].map((d) => new Path2D(d));
let visible = false,
  frame,
  last = 0,
  start,
  mouseX = -100,
  mouseY = -100;
document.querySelector(".hero").addEventListener("pointermove", (e) => {
  const r = canvas.getBoundingClientRect();
  mouseX = ((e.clientX - r.left) * 450) / r.width;
  mouseY = ((e.clientY - r.top) * 450) / r.height;
});
document
  .querySelector(".hero")
  .addEventListener("pointerleave", () => (mouseX = mouseY = -100));
function render(ms) {
  const mobile = innerWidth < 761;
  const moving = visible && !document.hidden && !reduced.matches;
  if (moving) frame = requestAnimationFrame(render);
  if (moving && ms - last < (mobile ? 40 : 30)) return;
  last = ms;
  start ??= ms;
  const t = reduced.matches ? 0 : (ms - start) / 1000;
  const spread = reduced.matches ? 0 : Math.max(0, 1 - t / 1.7) ** 2;
  ctx.clearRect(0, 0, 450, 450);
  ctx.fillStyle = "#fff";
  for (const [x, y, p, r] of stars.slice(0, mobile ? 130 : 320)) {
    const dx = x - mouseX,
      dy = y - mouseY;
    const push = Math.max(0, 1 - Math.hypot(dx, dy) / 65);
    ctx.globalAlpha = 0.5 + 0.45 * Math.sin(t * 1.6 + p);
    ctx.beginPath();
    ctx.arc(
      x + push * dx + spread * 80 * Math.cos(p),
      y + push * dy + spread * 85 * Math.sin(p) + 5 * Math.sin(t * 0.4 + p),
      r * (1 + push),
      0,
      7,
    );
    ctx.fill();
  }
  ctx.save();
  ctx.translate(235, 82);
  ctx.rotate(-0.18);
  ctx.scale(1, 0.34);
  for (let j = 0; j < 200; j++) {
    const angle = j * 0.14 + t * 0.35;
    ctx.globalAlpha = 0.7 * (1 - j / 200);
    ctx.fillRect(Math.cos(angle) * j * 0.31, Math.sin(angle) * j * 0.31, 2, 2);
  }
  ctx.restore();
  ctx.lineWidth = 0.55;
  ctx.globalAlpha = 0.53;
  ctx.strokeStyle = "#c992ff";
  for (let y of [128, 176]) {
    ctx.beginPath();
    ctx.ellipse(225, y, 194, 85, -0.15, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.shadowColor = "#ad6eff";
  ctx.shadowBlur = 10;
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 1.35;
  glyphs.forEach((path, i) => {
    const angle = (i * 2 * Math.PI) / 5 + t * 0.054 - 1.57;
    const x = 220 + 187 * Math.cos(angle);
    const y = 137 + 116 * Math.sin(angle) - 21 * Math.cos(angle);
    ctx.globalAlpha = 0.78 + 0.22 * Math.sin(t + i);
    ctx.save();
    ctx.translate(x, y);
    ctx.stroke(path);
    ctx.restore();
  });
  ctx.shadowBlur = 0;
}
function refresh() {
  cancelAnimationFrame(frame);
  const size = Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 1.6));
  canvas.width = canvas.height = size;
  ctx.setTransform(size / 450, 0, 0, size / 450, 0, 0);
  last = -100;
  render(performance.now());
}
new ResizeObserver(refresh).observe(scene);
reduced.addEventListener("change", refresh);
document.addEventListener("visibilitychange", refresh);
const observer = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    entry.target.classList.toggle("paused", !entry.isIntersecting);
    if (entry.target === scene) {
      visible = entry.isIntersecting;
      refresh();
    } else if (
      entry.isIntersecting &&
      !reduced.matches &&
      !entry.target.dataset.shown
    ) {
      entry.target.dataset.shown = "1";
      entry.target.animate(
        [
          { opacity: 0.25, translate: "0 20px" },
          { opacity: 1, translate: "0 0" },
        ],
        { duration: 600, easing: "ease-out" },
      );
    }
  }
});
document.querySelectorAll("section,.scene").forEach((x) => observer.observe(x));
