import Header from "./Header";
import ContactForm from "./ContactForm";
import Effects from "./Effects";

export default function Home() {
  return (
    <>
      <Header />
      <div className="hero">
        <div className="intro">
          <small>Разработка программного обеспечения</small>
          <h1>
            Ваша идея —<br />
            <em>наш код.</em>
          </h1>
          <p>
            Создаём сайты, приложения и программы любой сложности. Вам
            достаточно идеи. Остальное мы берём на себя.
          </p>
          <div className="actions">
            <a className="cta" href="#contact">
              Обсудить идею ↗
            </a>
            <a href="#process">Как мы работаем ↓</a>
          </div>
        </div>
        <div className="scene" aria-hidden="true">
          <picture>
            <source media="(max-width:600px)" srcSet="/small.webp" />
            <img
              src="/tree.webp"
              width="1254"
              height="1254"
              fetchPriority="high"
              alt=""
            />
          </picture>
          <svg
            className="energy"
            viewBox="0 0 450 450"
            fill="none"
            stroke="white"
            strokeWidth="1.4"
          >
            <path d="M66 338 Q120 311 155 292 Q189 272 195 249 C180 200 255 192 211 166 S159 168 118 125" />
            <path d="M400 333 Q311 316 262 265 Q219 227 276 195 T368 139" />
            <path d="M145 315 Q219 295 211 244 C195 195 278 189 256 153 T294 100" />
          </svg>
          <canvas></canvas>
          <div className="moon"></div>
          <div className="world"></div>
        </div>
      </div>
      <main>
        <section id="services">
          <small>Услуги</small>
          <h2>
            Что мы <em>создаём</em>
          </h2>
          <div className="grid services">
            <article>
              <i></i>
              <h3>Сайты</h3>
              От страницы для частного мастера до магазина с онлайн-оплатой.
            </article>
            <article>
              <i></i>
              <h3>Приложения</h3>
              Сервисы для iOS и Android с личным кабинетом и уведомлениями.
            </article>
            <article>
              <i></i>
              <h3>Программы для ПК</h3>
              Инструменты для работы с файлами, расчётами и отчётами.
            </article>
            <article>
              <i></i>
              <h3>Чат-боты</h3>
              Помощники в мессенджерах для записи, заказов и ответов клиентам.
            </article>
            <article>
              <i></i>
              <h3>Автоматизация</h3>
              Свяжем ваши сервисы, чтобы данные не приходилось переносить
              вручную.
            </article>
            <article>
              <i></i>
              <h3>Многое другое</h3>
              Не нашли свою задачу в списке? Расскажите о ней, и мы предложим
              решение.
            </article>
          </div>
        </section>
        <section id="process">
          <small>Как мы работаем</small>
          <h2>
            От идеи <em>до запуска</em>
          </h2>
          <div className="steps">
            <div>
              <b>01</b>
              <h3>Знакомство</h3>
              Вы рассказываете, кому и чем поможет ваша идея. Мы задаём вопросы.
            </div>
            <div>
              <b>02</b>
              <h3>План</h3>
              Выбираем функции первой версии, согласуем стоимость и сроки.
            </div>
            <div>
              <b>03</b>
              <h3>Разработка</h3>
              Показываем макет, пишем код и даём вам попробовать продукт в деле.
            </div>
            <div>
              <b>04</b>
              <h3>Запуск</h3>
              Проверяем, как всё работает, запускаем продукт и учим им
              пользоваться.
            </div>
          </div>
        </section>
        <section id="about">
          <div>
            <small>О нас</small>
            <h2>
              Почему <em>Mimir</em>
            </h2>
            <p>
              Мимир хранит источник мудрости в скандинавских мифах. Мы выбрали
              его имя, потому что хотим делиться знаниями с теми, кто впервые
              создаёт свой продукт.
            </p>
            <a className="link" href="#contact">
              Рассказать об идее ↗
            </a>
          </div>
          <div className="benefits">
            <article>
              <strong>ᚨ</strong>
              <h3>Можно без техзадания</h3>
              Поможем сформулировать задачу на примерах из вашей повседневной
              жизни.
            </article>
            <article>
              <strong>ᛉ</strong>
              <h3>Понятная смета</h3>
              Объясним, из чего складывается цена и какие функции можно оставить
              на потом.
            </article>
            <article>
              <strong>ᚱ</strong>
              <h3>Вы видите результат</h3>
              На каждом этапе показываем готовую часть проекта, чтобы вы могли
              внести изменения.
            </article>
          </div>
        </section>
        <section id="ideas">
          <small>Примеры задач</small>
          <h2>
            Что можно <em>реализовать</em>
          </h2>
          <div className="grid examples">
            <article>
              <div className="demo">
                <aside>
                  Запись на занятие<label>Пн　 Вт　 Ср　 Чт　 Пт</label>
                  <span>
                    14　 15　 <u>16</u>　 17　 18
                  </span>
                  <hr />
                  Йога　　　 18:30
                </aside>
              </div>
              <h3>Запись в студию</h3>
              Клиенты сами выбирают свободное время, а тренер видит расписание
              дня.
            </article>
            <article>
              <div className="demo">
                <aside>
                  Расходы за июнь<label>34 800 ₽</label>
                  <svg viewBox="0 0 220 50">
                    <path
                      d="M0 44L35 28 60 36 90 20 120 25 160 5 188 19 220 2"
                      stroke="#64deff"
                      fill="none"
                      strokeWidth="3"
                    />
                  </svg>
                </aside>
              </div>
              <h3>Семейный бюджет</h3>
              Приложение собирает общие расходы и показывает, сколько осталось
              до конца месяца.
            </article>
            <article>
              <div className="demo">
                <aside>
                  Помощник кондитера<label>Хочу заказать торт</label>
                  <span>На какую дату?</span>
                  <hr />
                  Выбрать дату　 ↗
                </aside>
              </div>
              <h3>Бот для заказов</h3>
              Бот уточняет дату, начинку и вес торта, затем отправляет кондитеру
              готовую заявку.
            </article>
          </div>
        </section>
        <section id="faq">
          <div>
            <small>Вопросы и ответы</small>
            <h2>
              Частые
              <br />
              <em>вопросы</em>
            </h2>
          </div>
          <div>
            <details open>
              <summary>С чего начать, если у меня только идея?</summary>
              Расскажите, какую задачу хотите решить и как справляетесь с ней
              сейчас. Можно привести пример или прислать набросок.
            </details>
            <details>
              <summary>Сколько стоит разработка?</summary>
              Стоимость зависит от числа функций, платформ и подключаемых
              сервисов. После обсуждения предложим смету по этапам.
            </details>
            <details>
              <summary>Сколько времени займёт проект?</summary>
              Сначала определим, что войдёт в первую версию. Затем согласуем
              сроки каждого этапа и дату запуска.
            </details>
            <details>
              <summary>Можно ли начать с небольшой версии?</summary>
              Да. Выберем одну главную задачу и проверим решение на первых
              пользователях.
            </details>
            <details>
              <summary>Что будет после запуска?</summary>
              Покажем, как управлять продуктом, и обсудим, нужна ли вам
              дальнейшая поддержка.
            </details>
          </div>
        </section>
      </main>
      <div className="end">
        <section id="contact">
          <div>
            <small>Связаться с нами</small>
            <h2>
              Расскажите
              <br />
              <em>о своей идее</em>
            </h2>
            <p>Опишите её своими словами. Вместе разберёмся, с чего начать.</p>
          </div>
          <ContactForm />
        </section>
        <footer>
          <a className="brand" href="#top">
            <img src="/logo.svg" width="30" height="30" alt="" />
            MIMIR
          </a>
          <a href="#services">Услуги</a>
          <a href="#about">О нас</a>
          <a href="#process">Как мы работаем</a>
          <a href="#top">Наверх ↑</a>
        </footer>
      </div>
      <Effects />
    </>
  );
}
