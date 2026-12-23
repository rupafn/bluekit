"use client";

import { part } from "../motion/scenes/kit";

// Each one is its own file, so a page only loads the components it shows.
export const BloomButton = part(() => import("@/registry/bloom/motion/bloom-button/bloom-button").then((m) => m.BloomButton));
export const ButterflyHover = part(() => import("@/registry/bloom/motion/butterfly-hover/butterfly-hover").then((m) => m.ButterflyHover));
export const GrowingGarden = part(() => import("@/registry/bloom/motion/growing-garden/growing-garden").then((m) => m.GrowingGarden));
export const HandwrittenUnderline = part(() => import("@/registry/bloom/motion/handwritten-underline/handwritten-underline").then((m) => m.HandwrittenUnderline));
export const InkBloom = part(() => import("@/registry/bloom/motion/ink-bloom/ink-bloom").then((m) => m.InkBloom));
export const PearlLoading = part(() => import("@/registry/bloom/motion/pearl-loading/pearl-loading").then((m) => m.PearlLoading));
export const PetalCursor = part(() => import("@/registry/bloom/motion/petal-cursor/petal-cursor").then((m) => m.PetalCursor));
export const PressedFlowers = part(() => import("@/registry/bloom/motion/pressed-flowers/pressed-flowers").then((m) => m.PressedFlowers));
export const RibbonReveal = part(() => import("@/registry/bloom/motion/ribbon-reveal/ribbon-reveal").then((m) => m.RibbonReveal));
export const WaxSealReveal = part(() => import("@/registry/bloom/motion/wax-seal-reveal/wax-seal-reveal").then((m) => m.WaxSealReveal));
export const BookmarkTabs = part(() => import("@/registry/bloom/ui/bloom-bookmark-tabs/bloom-bookmark-tabs").then((m) => m.BloomBookmarkTabs));
export const BotanicalCheckbox = part(() => import("@/registry/bloom/ui/botanical-checkbox/botanical-checkbox").then((m) => m.BotanicalCheckbox));
export const EmbroideryProgress = part(() => import("@/registry/bloom/ui/embroidery-progress/embroidery-progress").then((m) => m.EmbroideryProgress));
export const HabitGarden = part(() => import("@/registry/bloom/ui/habit-garden/habit-garden").then((m) => m.HabitGarden));
export const JournalDatePicker = part(() => import("@/registry/bloom/ui/journal-date-picker/journal-date-picker").then((m) => m.JournalDatePicker));
export const PerfumeColorPicker = part(() => import("@/registry/bloom/ui/perfume-color-picker/perfume-color-picker").then((m) => m.PerfumeColorPicker));
export const PostageNotification = part(() => import("@/registry/bloom/ui/postage-notification/postage-notification").then((m) => m.PostageNotification));
export const RibbonToggle = part(() => import("@/registry/bloom/ui/ribbon-toggle/ribbon-toggle").then((m) => m.RibbonToggle));
export const ScrapbookGallery = part(() => import("@/registry/bloom/ui/scrapbook-gallery/scrapbook-gallery").then((m) => m.ScrapbookGallery));
export const TeaTimer = part(() => import("@/registry/bloom/ui/tea-timer/tea-timer").then((m) => m.TeaTimer));
