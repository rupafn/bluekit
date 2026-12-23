"use client";

import { lazy, useEffect, useRef, useState, type ComponentType, type LazyExoticComponent } from "react";

/** What a preview gives a block: its options, and what the pretend server should answer. */
export type DemoProps = { values: Record<string, unknown>; answer?: string };
type Any = ComponentType<any>;
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

/** Loads one block when it's needed, and joins it to pretend callbacks. Nothing here leaves the page. */
const demo = (load: () => Promise<Any>, wire: (answer?: string) => object = () => ({})) => lazy(async () => { const Block = await load(); return { default: ({ values, answer }: DemoProps) => <Block {...values} {...wire(answer)} /> }; });
/** The same, for blocks whose demo has to remember something. */
const live = (load: () => Promise<Any>, Around: (props: DemoProps & { Block: Any }) => React.ReactNode) => lazy(async () => { const Block = await load(); return { default: (props: DemoProps) => <Around {...props} Block={Block} /> }; });
const replies = (error: string, fields: object) => (answer?: string) => async () => { await wait(1100); if (answer === "fails") return { error }; if (answer === "field") return { fields }; };
const orThrow = (answer?: string) => async () => { await wait(900); if (answer === "fails") throw new Error("The pretend server said no."); };

const login = replies("That email and password don't match. Check both, or reset your password.", { email: "This address is on hold. Write to help@example.com and we'll sort it out." });
const letters = replies("That didn't go through, and your address wasn't saved. Please try again.", { email: "That address is already on the list." });

const taken = replies("We couldn't reach the server, so your account isn't made yet. What you typed is still here.", { email: "This address already has an account. Sign in, or use another one." });
const reset = replies("The message wasn't sent. Check your connection, then try again.", {});
const note = replies("Your message wasn't sent. It's still here, so you can try again in a moment.", { email: "We can't write to that address. Try another one." });
const save = replies("Your changes weren't saved. They're still here, so you can try again.", { email: "Someone else uses that address here." });
const nothing = () => {};

/** A product to show inside the hero: a board that a studio with three kilns could have. */
const KILNS = [["Kiln 1", "Glaze, 1,220 °C", "Heating", "904 °C", 62], ["Kiln 2", "Bisque, 1,000 °C", "Cooling", "410 °C", 41], ["Kiln 3", "Empty", "Cold", "19 °C", 0]] as const;
function KilnBoard() {
  return <div className="blk-kilns"><header><b>Mill Lane Studio</b><span>Monday, 09:41</span></header>{KILNS.map(([name, what, state, heat, part]) => <div key={name}><p><b>{name}</b><span>{what}</span></p><p><strong>{heat}</strong><span>{state}</span></p><i><i style={{ width: `${part}%` }} /></i></div>)}<footer><b>Next to open</b><span>Kiln 2, at about 14:30. Ines, Tom and four others have pots in it.</span></footer></div>;
}

export const demos: Record<string, LazyExoticComponent<ComponentType<DemoProps>>> = {
  "login-form": demo(() => import("@/registry/blocks/authentication/login-form/login-form").then((m) => m.LoginForm), (a) => ({ onSubmit: login(a) })),
  "pricing-comparison": demo(() => import("@/registry/blocks/marketing/pricing-comparison/pricing-comparison").then((m) => m.PricingComparison), () => ({ onChoose: () => {} })),
  "product-card": demo(() => import("@/registry/blocks/ecommerce/product-card/product-card").then((m) => m.ProductCard), (a) => ({ onAdd: orThrow(a), onSave: () => {} })),
  "ai-prompt-input": live(() => import("@/registry/blocks/ai/ai-prompt-input/ai-prompt-input").then((m) => m.AiPromptInput), function Prompt({ Block, values }) {
    const [busy, setBusy] = useState(false), timer = useRef<ReturnType<typeof setTimeout>>(undefined);
    useEffect(() => () => clearTimeout(timer.current), []);
    return <Block {...values} busy={busy || Boolean(values.busy)} onSend={() => { setBusy(true); timer.current = setTimeout(() => setBusy(false), 3000); }} onStop={() => { clearTimeout(timer.current); setBusy(false); }} />;
  }),
  "registration-form": demo(() => import("@/registry/blocks/authentication/registration-form/registration-form").then((m) => m.RegistrationForm), (a) => ({ onSubmit: taken(a) })),
  "forgot-password": demo(() => import("@/registry/blocks/authentication/forgot-password/forgot-password").then((m) => m.ForgotPassword), (a) => ({ onSend: reset(a) })),
  "newsletter-subscription": demo(() => import("@/registry/blocks/marketing/newsletter-subscription/newsletter-subscription").then((m) => m.NewsletterSubscription), (a) => ({ onSubscribe: letters(a) })),
  "faq-section": demo(() => import("@/registry/blocks/marketing/faq-section/faq-section").then((m) => m.FaqSection)),
  "hero-section": live(() => import("@/registry/blocks/marketing/hero-section/hero-section").then((m) => m.HeroSection), ({ Block, values }) => <Block {...values}><KilnBoard /></Block>),
  "contact-form": demo(() => import("@/registry/blocks/forms/contact-form/contact-form").then((m) => m.ContactForm), (a) => ({ onSubmit: note(a) })),
  "responsive-navbar": demo(() => import("@/registry/blocks/navigation/responsive-navbar/responsive-navbar").then((m) => m.ResponsiveNavbar)),
  footer: demo(() => import("@/registry/blocks/navigation/footer/footer").then((m) => m.Footer)),
  "statistics-overview": demo(() => import("@/registry/blocks/dashboard/statistics-overview/statistics-overview").then((m) => m.StatisticsOverview)),
  "progress-overview": demo(() => import("@/registry/blocks/dashboard/progress-overview/progress-overview").then((m) => m.ProgressOverview)),
  "profile-settings": demo(() => import("@/registry/blocks/settings/profile-settings/profile-settings").then((m) => m.ProfileSettings), (a) => ({ onSave: save(a) })),
  // Its lists start from what they're given, so a change to them in the panel starts it again.
  "notification-preferences": live(() => import("@/registry/blocks/settings/notification-preferences/notification-preferences").then((m) => m.NotificationPreferences), ({ Block, values, answer }) => <Block key={JSON.stringify([values.groups, values.frequency])} {...values} onSave={save(answer)} />),
  "cart-summary": live(() => import("@/registry/blocks/ecommerce/cart-summary/cart-summary").then((m) => m.CartSummary), ({ Block, values, answer }) => <Block key={JSON.stringify(values.items)} {...values} onCheckout={orThrow(answer)} />),
  "daily-task-list": live(() => import("@/registry/blocks/productivity/daily-task-list/daily-task-list").then((m) => m.DailyTaskList), ({ Block, values }) => <Block key={JSON.stringify(values.tasks)} {...values} />),
  "chat-messages": live(() => import("@/registry/blocks/ai/chat-messages/chat-messages").then((m) => m.ChatMessages), function Chat({ Block, values, answer }) {
    const all = values.messages as { id: string; text: string }[], last = all.at(-1), [shown, setShown] = useState(answer === "stream" ? 0 : answer === "fails" ? 58 : Infinity), [stopped, setStopped] = useState(answer === "fails"), writing = shown < (last?.text.length ?? 0) && !stopped;
    useEffect(() => { if (!writing) return; const timer = setInterval(() => setShown((n) => n + 4), 45); return () => clearInterval(timer); }, [writing]);
    const messages = last && shown < last.text.length ? [...all.slice(0, -1), { ...last, text: last.text.slice(0, shown), status: stopped ? "failed" : "writing", error: "The connection dropped before the answer was finished." }] : all;
    return <Block {...values} messages={messages} onRate={nothing} onRetry={() => { setStopped(false); setShown(0); }} />;
  }),
  "bloom-newsletter": demo(() => import("@/registry/blocks/bloom/bloom-newsletter/bloom-newsletter").then((m) => m.BloomNewsletter), (a) => ({ onSubscribe: letters(a) })),
  "bloom-task-garden": live(() => import("@/registry/blocks/bloom/bloom-task-garden/bloom-task-garden").then((m) => m.BloomTaskGarden), ({ Block, values }) => <Block key={JSON.stringify(values.defaultTasks)} {...values} />),
  "bloom-developer-intro": demo(() => import("@/registry/blocks/bloom/bloom-developer-intro/bloom-developer-intro").then((m) => m.BloomDeveloperIntro)),
  "bloom-focus-timer": live(() => import("@/registry/blocks/bloom/bloom-focus-timer/bloom-focus-timer").then((m) => m.BloomFocusTimer), ({ Block, values }) => <Block key={JSON.stringify([values.focus, values.shortBreak, values.longBreak, values.defaultElapsed])} {...values} />),
  "bloom-habit-tracker": live(() => import("@/registry/blocks/bloom/bloom-habit-tracker/bloom-habit-tracker").then((m) => m.BloomHabitTracker), ({ Block, values }) => <Block key={JSON.stringify(values.defaultRecord)} {...values} />),
  "bloom-invitation": live(() => import("@/registry/blocks/bloom/bloom-invitation/bloom-invitation").then((m) => m.BloomInvitation), ({ Block, values, answer }) => <Block key={String(values.envelope)} {...values} onReply={replies("Your answer didn't go through. It's still here, so please try again.", {})(answer)} />),
  "bloom-link-in-bio": demo(() => import("@/registry/blocks/bloom/bloom-link-in-bio/bloom-link-in-bio").then((m) => m.BloomLinkInBio), (a) => ({ onSubscribe: letters(a) })),
  "bloom-daily-checklist": live(() => import("@/registry/blocks/bloom/bloom-daily-checklist/bloom-daily-checklist").then((m) => m.BloomDailyChecklist), ({ Block, values }) => <Block key={JSON.stringify(values.defaultTasks)} {...values} />),
  "bloom-reading-progress": live(() => import("@/registry/blocks/bloom/bloom-reading-progress/bloom-reading-progress").then((m) => m.BloomReadingProgress), ({ Block, values }) => <Block key={JSON.stringify(values.defaultRecord)} {...values} />),
  "bloom-gratitude-journal": live(() => import("@/registry/blocks/bloom/bloom-gratitude-journal/bloom-gratitude-journal").then((m) => m.BloomGratitudeJournal), ({ Block, values }) => <Block key={JSON.stringify(values.defaultEntries)} {...values} />),
  "bloom-contact-form": demo(() => import("@/registry/blocks/bloom/bloom-contact-form/bloom-contact-form").then((m) => m.BloomContactForm), (a) => ({ onSubmit: note(a) })),
  "bloom-career-timeline": demo(() => import("@/registry/blocks/bloom/bloom-career-timeline/bloom-career-timeline").then((m) => m.BloomCareerTimeline)),
  "bloom-project-showcase": demo(() => import("@/registry/blocks/bloom/bloom-project-showcase/bloom-project-showcase").then((m) => m.BloomProjectShowcase)),
};
