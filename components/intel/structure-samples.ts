import type { ProjectManifest } from "../../packages/bluekit/src/intelligence/architecture/types.ts";

const view = (name: string, imports = "") => `${imports}\nexport function ${name}() { return <p>${name}</p>; }\n`;
const make = (files: Record<string, string>): ProjectManifest => ({ files: Object.entries(files).map(([path, content]) => ({ path, content })) });
const alias = (to: string) => `{ "compilerOptions": { "paths": { "@/*": ["${to}"] } } }`;

/** Invented projects, small enough to read. */
export const STRUCTURE_SAMPLES: { id: string; name: string; note: string; project: ProjectManifest }[] = [
  { id: "studio", name: "Studio booking, Vite", note: "Two files are out of place.", project: make({
    "package.json": `{"dependencies":{"react":"19","vite":"7"},"scripts":{"build":"vite build","test":"vitest"}}`, "tsconfig.json": alias("./src/*"),
    "src/main.tsx": `import { App } from "./App";`, "src/App.tsx": view("App", `import { Dashboard } from "@/pages/Dashboard";`),
    "src/PriceTag.tsx": view("PriceTag", `import "./PriceTag.css";\nimport { money } from "./lib/money";`), "src/PriceTag.css": ".price { font-weight: 600; }", "src/PriceTag.test.tsx": `import { PriceTag } from "./PriceTag";\ntest("shows a price", () => PriceTag);`,
    "src/pages/Dashboard.tsx": view("Dashboard", `import { PriceTag } from "../PriceTag";\nimport { ClassCard } from "@/components/ClassCard";\nimport { SideBar } from "@/components/SideBar";\nimport { UserMenu } from "@/components/user-menu";`),
    "src/components/ClassCard.tsx": view("ClassCard", `import { PriceTag } from "@/PriceTag";`), "src/components/SideBar.tsx": view("SideBar"), "src/components/TopBar.tsx": view("TopBar", `import { SideBar } from "./SideBar";`), "src/components/FilterPanel.tsx": view("FilterPanel", `import { TopBar } from "./TopBar";`),
    "src/components/user-menu.tsx": view("UserMenu"), "src/lib/money.ts": "export const money = (n: number) => `$${n}`;",
  }) },
  { id: "features", name: "Class planner, by feature", note: "Two shared parts live in one feature, and one needs the other.", project: make({
    "package.json": `{"dependencies":{"react":"19","vite":"7"},"scripts":{"build":"vite build"}}`, "tsconfig.json": alias("./src/*"),
    "src/main.tsx": `import { CalendarPage } from "@/features/calendar/CalendarPage"; import { ReportPage } from "@/features/reports/ReportPage"; import { BookingPage } from "@/features/bookings/BookingPage";`,
    "src/components/PageHeader.tsx": view("PageHeader", `import { DateText } from "@/features/calendar/DateText";`), "src/components/PageFooter.tsx": view("PageFooter"),
    "src/features/calendar/DateText.tsx": view("DateText", `import { TimeText } from "./TimeText";`), "src/features/calendar/TimeText.tsx": view("TimeText"),
    "src/features/calendar/CalendarPage.tsx": view("CalendarPage", `import { DateText } from "./DateText";\nimport { PageHeader } from "@/components/PageHeader";`),
    "src/features/bookings/BookingPage.tsx": view("BookingPage", `import { DateText } from "@/features/calendar/DateText";\nimport { TimeText } from "@/features/calendar/TimeText";\nimport { PageHeader } from "@/components/PageHeader";\nimport { PageFooter } from "@/components/PageFooter";`),
    "src/features/reports/ReportPage.tsx": view("ReportPage", `import { DateText } from "@/features/calendar/DateText";\nimport { TimeText } from "@/features/calendar/TimeText";\nimport { PageFooter } from "@/components/PageFooter";`),
  }) },
  { id: "tidy", name: "Shop, Next.js", note: "Already well organised.", project: make({
    "package.json": `{"dependencies":{"next":"16","react":"19"},"scripts":{"build":"next build","lint":"eslint ."}}`, "tsconfig.json": alias("./*"),
    "app/layout.tsx": `export default function Layout({ children }) { return <html lang="en"><body>{children}</body></html>; }`, "app/page.tsx": `import { ProductList } from "@/features/products";\nexport default function Page() { return <ProductList />; }`, "app/cart/page.tsx": `import { CartView } from "@/features/cart";\nexport default function Page() { return <CartView />; }`,
    "features/products/index.ts": `export { ProductList } from "./ProductList";`, "features/products/ProductList.tsx": view("ProductList", `import { DataTable } from "@/components/DataTable";\nimport { ProductRow } from "./ProductRow";`), "features/products/ProductRow.tsx": view("ProductRow"),
    "features/cart/index.ts": `export { CartView } from "./CartView";`, "features/cart/CartView.tsx": view("CartView", `import { DataTable } from "@/components/DataTable";\nimport { EmptyNote } from "@/components/EmptyNote";`),
    "components/DataTable.tsx": view("DataTable"), "components/EmptyNote.tsx": view("EmptyNote"),
  }) },
];
