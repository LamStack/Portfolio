import type { Metadata } from "next";
import "./globals.css";

const SITE_URL = "https://laportfolio-lamstack.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Lamees Adel, Computer Engineer & AI Builder",
  description:
    "Portfolio of Lamees Adel: Computer Engineering student, Azure AI Engineer Associate, and builder of AI products like Auctor, BlinkTalk and Wasl.",
  keywords: [
    "Lamees Adel",
    "Computer Engineer",
    "AI Engineer",
    "Bahrain",
    "Portfolio",
    "Auctor",
    "University of Bahrain",
  ],
  openGraph: {
    title: "Lamees Adel, Computer Engineer & AI Builder",
    description: "A live Morse decoder, the projects behind it, and a mini arcade.",
    url: SITE_URL,
    siteName: "Lamees Adel",
    images: ["/images/profile.jpg"],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Lamees Adel, Computer Engineer & AI Builder",
    description: "A live Morse decoder, the projects behind it, and a mini arcade.",
    images: ["/images/profile.jpg"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `document.documentElement.classList.add("js");try{var t=localStorage.getItem("theme");if(t!=="dark"&&t!=="light")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t}catch(e){}`,
          }}
        />
      </head>
      <body>
        {children}
        <script
          src="https://dev.wzrd.to/experience.js"
          data-key="wk_DiUQ8xiM_lBi4CbiXrHIWGFy"
          async
        ></script>
      </body>
    </html>
  );
}

export const viewport = { themeColor: "#eef0f5" };
