"use client";

import { items } from "../../registry/groups/overlays";
import { Studio, type StudioProps } from "../studio";

export default function Group(props: Omit<StudioProps, "items">) { return <Studio {...props} items={items} />; }
