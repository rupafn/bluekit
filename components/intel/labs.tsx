"use client";

import dynamic from "next/dynamic";

// One file each, so a page loads only the demo it shows.
export const AuditLab = dynamic(() => import("./audit-lab").then((m) => m.AuditLab));
export const DirectionLab = dynamic(() => import("./direction-lab").then((m) => m.DirectionLab));
export const RecommendLab = dynamic(() => import("./recommend-lab").then((m) => m.RecommendLab));
export const PrincipleDemo = dynamic(() => import("./demos").then((m) => m.PrincipleDemo));
export const PrincipleList = dynamic(() => import("./principle-list").then((m) => m.PrincipleList));
export const StructureLab = dynamic(() => import("./structure-lab").then((m) => m.StructureLab));
export const MobileAuditLab = dynamic(() => import("./mobile-audit-lab").then((m) => m.MobileAuditLab));
export const MobileDirectionLab = dynamic(() => import("./mobile-direction-lab").then((m) => m.MobileDirectionLab));
