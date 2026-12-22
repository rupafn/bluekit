"use client";

import dynamic from "next/dynamic";
import type { ReactNode } from "react";
import { nameOf } from "../registry/item";
import type { KindId } from "../registry/kinds";
import { isSwapKind } from "./studio";

// Each page loads only the components in its own group.
const groups = {
  swap: dynamic(() => import("./studios/swap")), actions: dynamic(() => import("./studios/actions")), forms: dynamic(() => import("./studios/forms")),
  display: dynamic(() => import("./studios/display")), navigation: dynamic(() => import("./studios/navigation")), overlays: dynamic(() => import("./studios/overlays")),
};
/** The live preview and side panel on a component's page. css is that of its first style, so it can be changed at once. */
export function ComponentStudio(props: { kind: KindId; css: Record<string, string>; children?: ReactNode }) {
  const Group = groups[isSwapKind(props.kind) ? "swap" : nameOf[props.kind].group];
  return <Group {...props} />;
}
