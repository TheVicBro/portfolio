import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const plusJakartaSans = localFont({
  src: "./fonts/plus-jakarta-sans-latin.woff2",
  weight: "500 700",
  style: "normal",
  variable: "--font-display",
  display: "swap",
});

const inter = localFont({
  src: "./fonts/inter-latin.woff2",
  weight: "100 900",
  style: "normal",
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = localFont({
  src: "./fonts/jetbrains-mono-latin.woff2",
  weight: "100 800",
  style: "normal",
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Victor Chung — Software Engineer",
    template: "%s · Victor Chung",
  },
  description:
    "Software Engineer at The Weather Network (Pelmorex). Building multi-brand backend APIs and mobile platforms in Go, Node.js, Swift, Kotlin, and TypeScript.",
  icons: {
    icon: "/favicon.ico",
  },
  openGraph: {
    title: "Victor Chung — Software Engineer",
    description:
      "Software Engineer at The Weather Network (Pelmorex) building scalable backend, mobile, and web systems.",
    url: "https://victorchung.ca",
    siteName: "Victor Chung",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${plusJakartaSans.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if(location.search.indexOf('section=')!==-1){document.documentElement.dataset.skipLoader='1'}}catch(e){}",
          }}
        />
      </head>
      <body className="bg-canvas text-ink font-sans antialiased overflow-x-clip">
        {children}
      </body>
    </html>
  );
}
