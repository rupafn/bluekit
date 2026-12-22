import type { Metadata } from "next";
import "@fontsource-variable/instrument-sans";
import "./site.css";

export const metadata: Metadata = {
  title: { default: "UIWise", template: "%s | UIWise" },
  description: "Swap and adjust the components in your running React app, and let your coding agent update the code.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
