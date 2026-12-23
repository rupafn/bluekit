import type { Metadata } from "next";
import "@fontsource-variable/instrument-sans/wdth.css";
import font from "@fontsource-variable/instrument-sans/files/instrument-sans-latin-wdth-normal.woff2";
import { HOME } from "@/components/config";
import { THEME_SCRIPT } from "@/components/theme-script";
import { Visits } from "@/components/visits";
import "./site.css";

export const metadata: Metadata = {
  metadataBase: new URL(HOME),
  title: { default: "BlueKit", template: "%s | BlueKit" },
  description: "Pick a React component, adjust it on the page, and send the exact changes to Claude Code, Cursor or Codex.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en" suppressHydrationWarning><head><link rel="preload" as="font" type="font/woff2" crossOrigin="" href={font} /><script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} /></head><body><Visits />{children}</body></html>;
}
