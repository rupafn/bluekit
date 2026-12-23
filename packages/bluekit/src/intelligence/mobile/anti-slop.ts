import type { Evidence } from "../design/types.ts";

export type SlopGroup = "typography" | "colour" | "surfaces" | "layout" | "icons" | "motion" | "words" | "claims";
export const SLOP_GROUPS: Record<SlopGroup, string> = { typography: "Type", colour: "Colour", surfaces: "Glass and surfaces", layout: "Layout", icons: "Icons and decoration", motion: "Motion", words: "Words", claims: "Things that aren't true" };
export type Slop = { id: string; group: SlopGroup; pattern: string; why: string; fineWhen: string; instead: string; evidence: Evidence; rule?: string; tags: string[] };
const x = (group: SlopGroup) => (id: string, pattern: string, why: string, fineWhen: string, instead: string, evidence: Evidence = "preference", rule?: string): Slop => ({ id, group, pattern, why, fineWhen, instead, evidence, ...(rule ? { rule } : {}), tags: id.split("-") });
const t = x("typography"), c = x("colour"), s = x("surfaces"), l = x("layout"), i = x("icons"), m = x("motion"), w = x("words"), f = x("claims");

/** Habits that make unrelated apps look the same. None of them proves who or what made an app, and each has a good use. */
export const slop: Slop[] = [
  t("inter-by-default", "Inter, because it's what everyone uses", "It's a good typeface that says nothing about this app.", "The brand already uses it, or a table needs its figures.", "The system font on purpose, or a family that fits what the app is about.", "preference", "default-font"),
  t("stock-fonts", "Roboto, Arial, Poppins, Montserrat, Manrope, Plus Jakarta Sans or Geist with no reason given", "They turn up in generated designs so often that they no longer tell apps apart.", "It's the brand's typeface. Roboto is native on Android.", "Say in one sentence why this typeface suits these people. If you can't, use the system font.", "preference", "default-font"),
  t("popular-font", "A font chosen because it's popular", "Popular says nothing about reading, languages or licence.", "It also covers the languages and weights you need.", "Compare two or three with real text from the app."),
  t("all-bold", "Bold on most of the text", "When everything is strong, nothing is.", "Very short labels on small buttons.", "One bold thing in each group. Use size and space for the rest.", "convention", "bold-everywhere"),
  t("many-families", "Three or more font families", "They compete, and each one adds to the download. Apple also says to use few.", "A code or a script font for one clear job.", "One family, or two that are clearly different.", "convention", "type-variety"),
  t("huge-headings", "A heading that takes a third of the screen", "It pushes the first useful thing down, and large text settings make it worse.", "A splash or a single number that is the content.", "28 to 34 for a screen title.", "convention", "large-heading"),
  t("tiny-grey", "Tiny grey secondary text", "It's the first text to become unreadable outside.", "Never for something people need.", "At least 13, with 4.5 to 1 contrast. If it doesn't matter, delete it.", "standard", "contrast"),
  t("tight-lines", "Lines that are too tight or letters too far apart", "People lose their place in long text.", "One short line in a large size.", "About 1.4 to 1.5 for body, and 1.15 to 1.25 for titles. No extra letter spacing in small letters.", "convention", "text-clipping"),
  t("uppercase-labels", "Small capitals above everything", "Capitals are slower to scan, some screen readers spell them, and they rarely add anything.", "Short codes, such as SGD.", "A heading in normal letters.", "convention", "uppercase-labels"),
  t("drifting-type", "A different size on each screen", "The same kind of thing looks more or less important by accident.", "A focus or reading screen with its own scale.", "Named styles in one file.", "heuristic", "type-variety"),

  c("purple-blue-gradient", "A purple to blue gradient", "It's the most common sign of a design nobody chose.", "It's the brand's.", "One flat colour that belongs to the subject.", "preference", "stock-gradient"),
  c("purple-on-white", "Purple buttons on white, and nothing else", "It's the default of many tools and templates.", "Purple is the brand's colour. Then give it clear jobs.", "Start from something in the subject: its materials, place or packaging."),
  c("rainbow-gradient", "Rainbow gradients", "They have no job, and text on them can't keep its contrast.", "A picker, or a flag.", "One or two colours.", "preference", "stock-gradient"),
  c("neon", "Neon accents", "They glow next to normal text and tire the eyes.", "Games, nightlife, and one small signal.", "A less saturated colour, checked in dark mode."),
  c("random-pastels", "A different pastel behind each section", "People look for what the colours mean, and there's nothing to find.", "Each colour always stands for the same category.", "One background."),
  c("screen-palettes", "Colours that change from screen to screen", "It feels like a different app.", "A theme that people chose.", "Tokens with names for their jobs.", "heuristic", "loose-colours"),
  c("arbitrary-colour", "Colour with no meaning", "People expect colour to tell them something.", "Illustration.", "Say in a word what each colour is for.", "heuristic"),
  c("low-contrast-grey", "Light grey text", "Many people can't read it.", "Text on a control that's switched off.", "4.5 to 1.", "standard", "contrast"),
  c("many-accents", "Several accent colours", "They hide which thing can be tapped.", "Categories in a chart or a calendar.", "One accent for actions.", "convention", "loose-colours"),
  c("colour-only", "State shown by colour alone", "Some people can't tell the two colours apart.", "Never.", "Add a word, a tick or a shape.", "standard"),
  c("colour-per-feature", "Each feature has its own colour", "It turns the home screen into a set of stickers.", "Lines on a transport map.", "The same treatment for all, with clear names."),

  s("glass-cards", "Frosted glass cards everywhere", "Text sits on a background that changes, and the phone redraws it all the time.", "The system's own bars and sheets, or a look the person asked for.", "A solid surface.", "convention", "heavy-effects"),
  s("heavy-blur", "Strong blur behind content", "It costs battery and makes reading harder.", "One bar over scrolling content.", "A solid colour, or a thin line.", "convention", "heavy-effects"),
  s("floating-panels", "See-through panels that float for no reason", "They cover content without being in front of anything.", "Controls over a map, a photo or a video.", "Put it in the layout."),
  s("glow-borders", "Glowing edges", "A glow says look here, and it's on everything.", "One live signal, such as recording.", "A 1 point border, or nothing.", "preference", "glow"),
  s("big-shadows", "Large soft shadows", "They blur the edges of everything and cost time in lists.", "Something that's really above the page, such as a sheet or a dragged row.", "A border or a change of surface.", "preference", "heavy-effects"),
  s("inner-shadows", "Decorative inner shadows", "They make a field look pressed or broken.", "A physical control that needs depth.", "A flat field with a clear edge."),
  s("nested-glass", "See-through layers inside each other", "Each layer lowers the contrast.", "Never with text.", "One solid surface.", "convention", "nested-cards"),
  s("fake-3d", "Buttons made to look three-dimensional", "It looks dated next to the platform's own controls.", "Games and play for children.", "A flat button with a pressed state."),
  s("gloss", "Shine on flat things", "It suggests a material that isn't there.", "A product whose real surface shines.", "Leave it out."),

  l("all-cards", "Every section in a rounded card", "If everything is lifted, nothing is. Each card also takes width away.", "Items people open, move or compare.", "Space, a heading, or a thin line.", "convention", "all-cards"),
  l("nested-cards", "Cards inside cards", "Two edges for one idea.", "Something that can be dragged out of its group.", "Remove the outer one.", "convention", "nested-cards"),
  l("huge-radius", "Very round corners on everything", "Large corners eat into content, and make a small card look like a toy.", "Round pictures, and one shape that belongs to the brand.", "Two sizes: a small one for controls and one for large surfaces.", "preference", "large-radius"),
  l("dashboard-grid", "The same grid of four number cards", "It's the same screen in a fitness app and in a bank.", "People really compare those four numbers each day.", "The one number that changes what they do, in a sentence.", "preference"),
  l("welcome-header", "A large greeting with nothing in it", "People know their own name. It pushes the first task down.", "The first visit.", "The date, or the next thing to do."),
  l("hero-banner", "A banner that fills the first screen", "It's a website habit. In an app, people came to do something.", "A shop's front page, with a real offer.", "The task first."),
  l("empty-gaps", "Large gaps between things that belong together", "It breaks groups apart and adds scrolling.", "A focus screen with one thing on it.", "Close inside a group, open between groups.", "research", "spacing-scale"),
  l("all-pills", "Pill shapes on everything", "Buttons, tags and fields look the same, so nobody knows what can be tapped.", "Filter chips.", "Keep the pill for one kind of thing.", "preference", "large-radius"),
  l("idle-fab", "A floating button with no main action", "It covers content and promises something important.", "The one thing people do most on that screen.", "A button in the header or the list.", "convention"),
  l("all-centred", "Everything centred", "The eye has no edge to follow down the page.", "An empty screen, or one short message.", "Align text to the reading side.", "convention", "all-centred"),
  l("squeezed-desktop", "A desktop page made narrow", "Columns, side panels and tables don't work at 360 points.", "Never as it is.", "Ask what people do on the phone, and build only that.", "heuristic"),
  l("many-carousels", "Several carousels under each other", "Most of what's in them is never seen.", "Browsing films, music or photos.", "One list, or one carousel with part of the next item showing.", "heuristic", "many-carousels"),
  l("dividers", "Lines and ornaments between everything", "Space already says it.", "Dense lists.", "Remove them and look again.", "preference"),
  l("buried-action", "The main action below decoration", "People don't scroll to look for something they don't know is there.", "Never.", "Move it up, or keep it at the bottom of the screen.", "heuristic"),
  l("busy-home", "A home screen with everything on it", "It asks people to plan before they can start.", "Tools for experts that stay open all day.", "One question it answers, such as: what now?", "heuristic"),

  i("emoji-icons", "Emoji as icons in navigation", "They look different on each phone, ignore your colours and get read out by name.", "Content that people wrote, or moods they choose.", "One icon family.", "convention", "emoji-icons"),
  i("ai-sparkles", "Sparkles and stars that mean AI", "They don't say what it does.", "Next to words that do.", "Name the action: “Summarise this note”."),
  i("icon-per-label", "An icon beside every label", "It adds shapes to read without adding meaning.", "A list people scan by shape, such as settings.", "Words alone."),
  i("circled-icons", "Icons in coloured circles", "It's a template habit, and it makes every row equally loud.", "Categories with fixed colours.", "The icon by itself, or none."),
  i("mixed-families", "Icons from several families", "Different corners and weights look like different apps.", "Brand logos.", "One family.", "convention", "icon-families"),
  i("stroke-mix", "Different line weights", "It looks like a mistake.", "A filled icon for the selected tab.", "One weight at each size.", "convention"),
  i("stock-illustration", "Illustrations that could be in any app", "Faceless people at laptops say nothing about yours.", "Never, really.", "A real picture, your own drawing, or none."),
  i("scattered-decoration", "Blobs, flowers, shapes or particles all over", "They compete with the content and cost time to draw.", "One drawing with a job, such as progress that grows.", "One, and give it room."),
  i("busy-pattern", "Patterns behind text", "They make letters harder to tell apart.", "Around the content, not under it.", "A plain surface under text.", "standard"),

  m("floating", "Things that float forever", "It pulls the eye away and drains the battery.", "A sign that something is live.", "Still.", "standard", "endless-motion"),
  m("bouncy", "Bouncing", "It turns serious things into toys.", "Play, and apps for children.", "A short move that settles.", "preference"),
  m("fade-everything", "Every row fading and sliding in", "People wait for it on every visit.", "One new item in a list.", "Show it.", "convention", "entrance-everywhere"),
  m("spring-everything", "Springs on everything", "Movement without a reason feels unsteady.", "Something let go after a drag.", "The platform's own transitions.", "preference"),
  m("cheap-confetti", "Confetti for small things", "It loses its meaning by the third time.", "Something that took weeks.", "A tick and a few words.", "preference", "confetti"),
  m("slow-transitions", "Long transitions", "People can't act until they end.", "One opening scene, that can be skipped.", "Under about 400 ms.", "heuristic", "slow-motion"),
  m("showing-off", "Movement to show skill", "People came for the task.", "A portfolio.", "Remove it, and see if anyone misses it.", "preference"),
  m("parallax", "Parallax", "It makes some people ill, and says nothing.", "A story told by scrolling, with a still version.", "A still picture.", "standard"),
  m("ignores-setting", "Movement that ignores the setting for less", "Some people get dizzy.", "Never.", "Check the setting.", "standard", "endless-motion"),

  w("superstar", "“Welcome back, superstar!”", "It praises people for opening an app.", "A joke that belongs to the brand.", "The date, or what's next.", "preference", "stock-phrases"),
  w("crush-goals", "“Let's crush your goals!”", "It's loud, and not everyone wants to crush things.", "A gym that really talks like that.", "“Start with 20 minutes of reading.”", "preference", "stock-phrases"),
  w("unlock-potential", "“Unlock your potential”", "It could be about anything.", "Never.", "Say what the app does.", "preference", "stock-phrases"),
  w("journey", "“Your journey starts here”", "Nobody calls it that.", "Travel.", "“Add your first goal.”", "preference", "stock-phrases"),
  w("transform", "“Transform your life”", "It promises something an app can't do.", "Never.", "One true, small thing.", "preference", "stock-phrases"),
  w("got-this", "“You've got this!”", "It's encouragement without knowing what's hard.", "From a real person, such as a coach.", "Say what helps: “You can stop after 5 minutes.”", "preference", "stock-phrases"),
  w("elevate", "“Elevate your experience”", "It has no meaning.", "Never.", "Say what's better.", "preference", "stock-phrases"),
  w("endless", "“Discover endless possibilities”", "It isn't true, and it doesn't help people choose.", "Never.", "Name two things they can do.", "preference", "stock-phrases"),

  f("testimonials", "Invented quotes and reviews", "They're lies about real people.", "Never.", "Leave the place empty until you have a real one, and permission.", "convention", "invented-proof"),
  f("user-counts", "Invented user counts", "People decide because of them.", "Never.", "The real number, or none.", "research", "invented-proof"),
  f("completion-stats", "Invented results or completion rates", "“92% finish” is a claim about facts.", "Never.", "Numbers from your data, with the period.", "convention", "invented-proof"),
  f("productivity-claims", "Invented gains, such as “3x more productive”", "Nobody measured it.", "You did measure it, and can show how.", "Say what the app does.", "convention", "invented-proof"),
  f("fake-streaks", "Streaks and achievements in example data that stay in the app", "People see progress they didn't make.", "A demo that's marked as one.", "Start from nothing.", "convention"),
  f("fake-personal", "“Recommended for you” with nothing behind it", "People act on it as if you knew them.", "You can say what it's based on.", "“Popular this week”, if that's true.", "convention"),
];
export const slopById = (id: string) => slop.find((p) => p.id === id);
export const SLOP_NOTE = "These are habits to question, not proof of anything. One font, colour or effect doesn't make a design generic, and avoiding all of them doesn't make it good. If the person or the brand chose one, keep it.";
/** Swapping one habit for another doesn't help. */
export const NEXT_CLICHES = ["Cream paper, a high-contrast serif and a terracotta button.", "Near-black with one acid green.", "Grain, film borders and tiny monospace labels.", "Everything in lowercase with one enormous word."];
