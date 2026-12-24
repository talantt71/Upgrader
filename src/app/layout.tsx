import "@/styles/globals.css";
import { GameProvider } from "@/features/economy/GameProvider";
import { Header } from "@/components/Header";
export const metadata = { title: "CS2 Upgrader" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body className="min-h-screen">
        <GameProvider>
          <Header />
          <main className="mx-auto max-w-6xl px-5 pb-16 pt-6">{children}</main>
        </GameProvider>
      </body>
    </html>
  );
}
