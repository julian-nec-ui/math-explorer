import type { Metadata, Viewport } from "next";
import "./globals.css";
import { FrameGuard } from "@/components/FrameGuard";
import { PageScrollHint } from "@/components/explorer/PageScrollHint";

export const metadata: Metadata = {
  title: "Math Explorer",
  description: "Step-by-step column arithmetic, animated.",
};

// On a phone the on-screen keyboard shrinks the page (Julian: in the test, the answer box, Check and Cancel test stay
// above the keyboard instead of under it): the panel is the screen's height (dvh), which then is the part left visible
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  interactiveWidget: "resizes-content",
};

// (it. 547, Julian: protection against attacks — script injection, other sites' code, data leaking out) The page's own
// rules, as a <meta> (GitHub Pages can't send headers): scripts only from here and from the CDN that brings the natural
// voice (Kokoro, jsdelivr — its model from Hugging Face), no plugins (<object>), no other <base>, forms only to here, and
// nothing else fetched. 'unsafe-inline' for scripts: Next's static pages carry their start-up data inline (no nonces
// without a server); 'unsafe-eval' only while developing (React's fast refresh)
const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
const DEV = process.env.NODE_ENV !== "production";
const CSP = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${DEV ? " 'unsafe-eval'" : ""} 'wasm-unsafe-eval' https://cdn.jsdelivr.net blob:`,
  "worker-src 'self' blob:",
  `connect-src 'self' ${API} https://cdn.jsdelivr.net https://huggingface.co https://*.huggingface.co https://*.hf.co blob: data:${DEV ? " ws: wss:" : ""}`,
  "img-src 'self' data: blob:",
  "media-src 'self' data: blob:",
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self' data:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-ownscroll="">
      <head>
        <meta httpEquiv="Content-Security-Policy" content={CSP} />
        {/* (the address of a page isn't handed to other sites) */}
        <meta name="referrer" content="strict-origin-when-cross-origin" />
      </head>
      <body className="antialiased">
        <FrameGuard />
        {children}
        <PageScrollHint />
      </body>
    </html>
  );
}
