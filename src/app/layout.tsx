import type { Metadata } from "next";
import "./styles/globals.css";
import { DevModeProvider } from "@/features/dev/model/DevModeProvider";

export const metadata: Metadata = {
  title: "Твоя игра",
  description: "Браузерная интеллектуальная игра",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru">
      <body>
        <DevModeProvider>{children}</DevModeProvider>
      </body>
    </html>
  );
}
