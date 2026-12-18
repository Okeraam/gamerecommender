import type { Metadata, Viewport } from "next";
import { DM_Sans } from "next/font/google";
import "./valores.css";
import "./global.css";

const dmSans = DM_Sans({ subsets: ["latin"], axes: ["opsz"], variable: "--dm-sans" });

export const metadata: Metadata = {
  title: { default: "Game Recommender", template: "%s | Game Recommender" },
  description: "Entra con Steam, mira tu biblioteca y deja que una IA te sugiera qué jugar.",
};

export const viewport: Viewport = { colorScheme: "dark", themeColor: "#000000" };

export default function Plantilla({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={dmSans.variable}>
      <body>{children}</body>
    </html>
  );
}
