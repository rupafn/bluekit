import type { Metadata } from "next";
import "@fontsource-variable/instrument-sans";
import font from "@fontsource-variable/instrument-sans/files/instrument-sans-latin-wght-normal.woff2";
import { HOME } from "@/components/config";
import { THEME_SCRIPT } from "@/components/theme-script";
import "./site.css";

export const metadata: Metadata = {
  metadataBase: new URL(HOME),
  title: { default: "BlueKit", template: "%s | BlueKit" },
  description: "Frontend intelligence for AI coding agents. React components, design guidance and project analysis that your agent can use.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en" suppressHydrationWarning><head><link rel="preload" as="font" type="font/woff2" crossOrigin="" href={font} /><script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} /></head><body>{children}</body></html>;
}
