import type { Metadata } from "next";
import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import { Lora } from "next/font/google";
import "./globals.css";

const reading = Lora({
  subsets: ["cyrillic", "latin"],
  variable: "--font-reading",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Экзаменариум — подготовка к ГОСам по психологии",
  description:
    "70 экзаменационных билетов, 39 экспертных заданий, карточки, кейсы и тренажёр устного ответа на основе учебников и первоисточников по психологии.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ru"
      data-theme="hall"
      suppressHydrationWarning
      className={`${GeistSans.variable} ${GeistMono.variable} ${reading.variable}`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
          try {
            if (localStorage.getItem("examarium-theme") === "night-study")
              document.documentElement.dataset.theme = "night-study";
          } catch {}
        `,
          }}
        />
      </head>
      <body className={`${GeistSans.className} antialiased`}>{children}</body>
    </html>
  );
}
