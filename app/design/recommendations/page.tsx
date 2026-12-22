import type { Metadata } from "next";
import { Recommendations } from "@/views/design";

export const metadata: Metadata = { title: "Component recommendations", description: "Find components that suit what people need to do." };
export default function Page() { return <Recommendations />; }
