import { connection } from "next/server";
import "./globals.css";

export const metadata = {
  title: "Mimir — разработка сайтов, приложений и программ на заказ",
  description:
    "Поможем превратить вашу идею в сайт, приложение, чат-бот или программу. Можно без технического задания.",
  icons: { icon: "/logo.svg" },
};
export const viewport = { themeColor: "#040411" };

export default async function RootLayout({ children }) {
  await connection();
  return (
    <html lang="ru">
      <body id="top">{children}</body>
    </html>
  );
}
