import type { Metadata } from "next";
import "./styles/globals.css";
import { DevModeProvider } from "@/features/dev/model/DevModeProvider";
import { ThemeProvider } from "@/features/theme/model/ThemeProvider";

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
    <html lang="ru" data-theme="dark">
      <body>
        <ThemeProvider>
          <DevModeProvider>{children}</DevModeProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
