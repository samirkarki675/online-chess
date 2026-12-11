import "./globals.css";
import { Outfit } from "next/font/google";
import Nav from "@/components/NavBar";

const font = Outfit({ subsets: ["latin"] });
export const metadata = {
  title: "Chess",
  description: "Play a friend or the computer",
  icons: {
    icon: "/chess-logo.jpeg",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={font.className}>
        <Nav />
        {children}
      </body>
    </html>
  );
}
