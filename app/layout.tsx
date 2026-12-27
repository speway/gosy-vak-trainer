import type { Metadata, Viewport } from "next";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#24336b" },
    { media: "(prefers-color-scheme: dark)", color: "#0e1326" },
  ],
};

export const metadata: Metadata = {
  title: "Экзаменариум — подготовка к ГОСам по психологии",
  description:
    "70 экзаменационных билетов, 39 экспертных заданий, карточки, кейсы и тренажёр устного ответа на основе учебников и первоисточников по психологии.",
  icons: {
    icon: "/favicon.svg?v=5",
    shortcut: "/favicon.svg?v=5",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru" data-theme="hall" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
          try {
            const theme = localStorage.getItem("examarium-theme"); if (["hall","night-study","high-contrast"].includes(theme))
              document.documentElement.dataset.theme = theme;
          } catch {}
        `,
          }}
        />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
