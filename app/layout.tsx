import "./globals.css";
import { Outfit } from "next/font/google";

const font = Outfit({ subsets: ["latin"] });
export const metadata = { title: "Chess", description: "Play a friend or the computer" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={font.className}>{children}</body>
    </html>
  );
}
