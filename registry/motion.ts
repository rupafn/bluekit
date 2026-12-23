// What each animation is, what can be changed, and when to use it. scripts/build.ts joins this with the source files,
// and reads every prop, its type and its default from the code itself, so the two can't disagree.

export const motionCategories = {
  text: { title: "Text animations", about: "Words that arrive, change or react." },
  image: { title: "Image effects", about: "Pictures with depth, movement and a way in." },
  cursor: { title: "Cursor interactions", about: "Things that notice the pointer." },
  liquid: { title: "Liquid and distortion", about: "Water, reflections and flowing paint." },
  scroll: { title: "Scroll animations", about: "Movement that follows the page." },
  brand: { title: "Branding and logos", about: "Entrances for a name or a mark." },
  background: { title: "Background effects", about: "Quiet surfaces to put content on." },
  interactive: { title: "Interactive elements", about: "Buttons, cards and links that respond." },
} as const;
export type MotionCategory = keyof typeof motionCategories;

export type Control =
  | { prop: string; label: string; kind: "range"; min: number; max: number; step: number; unit?: string }
  | { prop: string; label: string; kind: "choice"; options: string[] }
  | { prop: string; label: string; kind: "color" | "switch" | "text" | "image"; /** Which --bloom- variable a colour follows until it's set. */ from?: string }
  | { prop: string; label: string; kind: "colors"; count: number };
export type MotionFacts = {
  id: string;
  category: Exclude<MotionCategory, "interactive">;
  /** A second place it's listed. */
  also?: MotionCategory;
  /** One plain sentence. */
  about: string;
  rendering: "css" | "dom" | "svg" | "canvas" | "webgl";
  /** How much work it gives the device. */
  performance: "low" | "medium" | "high";
  triggers: ("view" | "mount" | "hover" | "click" | "pointer" | "touch" | "scroll" | "auto")[];
  controls: Control[];
  /** What the demo starts with. */
  demo: Record<string, unknown>;
  /** JSX that goes inside, in the example code. */
  inside?: string;
  reduced: string;
  mobile: string;
  uses: string[];
  avoid: string[];
  tips: string[];
  access: string[];
  speed: string;
  related: string[];
  /** Words people might search for. */
  tags: string;
  featured?: true;
  added: string;
  /** "pro" is for components kept in a private registry. Their source must never be in this repository. */
  tier: "free" | "pro";
};

export const range = (prop: string, label: string, min: number, max: number, step: number, unit?: string): Control => ({ prop, label, kind: "range", min, max, step, unit });
export const choice = (prop: string, label: string, ...options: string[]): Control => ({ prop, label, kind: "choice", options });
export const only = (kind: "color" | "switch" | "text" | "image") => (prop: string, label: string): Control => ({ prop, label, kind });
export const color = only("color"), toggle = only("switch"), words = only("text"), image = only("image");
export const colors = (prop: string, label: string, count: number): Control => ({ prop, label, kind: "colors", count });
export const easing = choice("easing", "Easing", "smooth", "gentle", "sharp", "overshoot", "linear");
const trigger = choice("trigger", "Starts when", "view", "mount", "hover", "click");
export const duration = (max = 3) => range("duration", "Duration", 0.2, max, 0.05, "s"), delay = range("delay", "Delay", 0, 2, 0.05, "s");
export const fontSize = (min: number, max: number) => range("fontSize", "Font size", min, max, 1, "px");
const springy = [range("stiffness", "Spring stiffness", 40, 500, 5), range("damping", "Spring damping", 4, 50, 1)];

const REAL = "Screen readers get the whole text at once. The moving copy is hidden from them.";
const DECOR = "It's decoration, so it's hidden from screen readers.";
const POINTER = "It never takes clicks or focus, so links and buttons underneath keep working.";
const CSS_ONLY = "The browser runs it without JavaScript on every frame.";
const RESTS = "It stops drawing when nothing moves, when it's off screen and when the tab is hidden.";
const GPU = "Draws on the graphics card. It's sharp up to 1.5 times the screen size, and draws fewer pixels if the device can't keep up.";
const PLAIN = "If WebGL isn't available, people see the normal picture or text.";
const EVERYWHERE = "Works the same on phones.";
const TOUCH = "Touch and drag to play with it. The page still scrolls up and down.";

const m = (id: string, category: MotionFacts["category"], rest: Omit<MotionFacts, "id" | "category" | "added" | "tier"> & { added?: string }): MotionFacts => ({ id, category, added: "2026-12-22", tier: "free", ...rest });

export const motion: MotionFacts[] = [
  /* ---------- Text ---------- */
  m("wave-text", "text", {
    about: "Letters rise and fall one after another, like a slow wave.",
    rendering: "dom", performance: "low", triggers: ["auto"],
    controls: [words("text", "Text"), range("amplitude", "Wave height", 0, 30, 1, "px"), range("frequency", "Frequency", 0.05, 1.5, 0.05), range("speed", "Speed", 0, 3, 0.05), choice("axis", "Letters move", "vertical", "horizontal"), choice("direction", "Wave travels", "forward", "backward"), range("tilt", "Lean", 0, 20, 1, "°"), fontSize(20, 120)],
    demo: { text: "Learn to surf", amplitude: 9, frequency: 0.45, speed: 0.8, tilt: 5, fontSize: 72 },
    reduced: "The text stays still.", mobile: EVERYWHERE, speed: "Moves only transforms, and updates no React state.",
    uses: ["A playful title of two or three words.", "A loading or waiting message."], avoid: ["Sentences people need to read.", "Serious news, prices or errors."],
    tips: ["Keep the wave under a quarter of the letter height.", "Use it once on a page. Two waves compete."], access: [REAL, "It moves all the time, so give people a way to pause it if it runs next to text they're reading."],
    related: ["split-text-hover", "liquid-text", "blur-reveal"], tags: "wave wavy sine float playful title bounce letters", 
  }),
  m("text-reveal", "text", {
    about: "Text comes in by letter, word or line, each a moment after the last.",
    rendering: "css", performance: "low", triggers: ["view", "mount", "hover", "click"],
    controls: [words("text", "Text"), choice("by", "Moves by", "word", "letter", "line"), choice("direction", "Direction", "up", "down", "left", "right", "none"), range("distance", "Distance", 0, 80, 1, "px"), range("stagger", "Time between", 0, 0.4, 0.01, "s"), duration(2), delay, easing, trigger, fontSize(16, 80)],
    demo: { text: "We mend coats, boots and bags so you can keep them for another ten years.", fontSize: 38 },
    reduced: "The text is there from the start.", mobile: EVERYWHERE, speed: CSS_ONLY,
    uses: ["Opening statements.", "Section headings on a landing page."], avoid: ["Body text and anything people came to read quickly.", "Every heading on the page."],
    tips: ["Words suit most headings. Letters suit one or two words.", "Finish within a second and a half."], access: [REAL],
    related: ["masked-text-reveal", "blur-reveal", "scroll-reveal"], tags: "text reveal fade in stagger words heading entrance landing",
  }),
  m("blur-reveal", "text", {
    about: "Words gather and come into focus, like a lens turning.",
    rendering: "css", performance: "medium", triggers: ["view", "mount", "hover", "click"],
    controls: [words("text", "Text"), choice("by", "Moves by", "word", "letter", "all"), range("blur", "Blur", 0, 40, 1, "px"), range("spread", "Letter spread", 0, 0.6, 0.02, "em"), choice("from", "Starts at", "start", "center", "end"), range("stagger", "Time between", 0, 0.4, 0.01, "s"), duration(3), delay, easing, trigger, fontSize(16, 96)],
    demo: { text: "Light through glass", by: "letter", from: "center", stagger: 0.05, duration: 1.4, fontSize: 64 },
    reduced: "The text is sharp from the start.", mobile: "Works on phones. Blur by word there, because many blurred letters are slow on old ones.", speed: "Blurring costs more than moving. Fine for a heading, too much for a paragraph of letters.",
    uses: ["Photography, film and exhibition titles.", "A calm opening line."], avoid: ["Long text.", "Text that people need straight away."],
    tips: ["Use it where focus is part of the story, such as a camera or an exhibition."], access: [REAL],
    related: ["text-reveal", "masked-text-reveal", "wave-text"], tags: "blur focus sharp lens cinematic soft elegant heading",
  }),
  m("text-scramble", "text", {
    about: "Characters shuffle, then settle into the words from left to right.",
    rendering: "dom", performance: "low", triggers: ["view", "mount", "hover", "click"],
    controls: [words("text", "Text"), words("characters", "Characters"), range("speed", "Letters a second", 4, 80, 1), range("changes", "Changes a second", 4, 24, 1), delay, trigger, fontSize(14, 80)],
    demo: { text: "Tokyo Haneda", trigger: "view", speed: 14, fontSize: 48 },
    reduced: "The words are there from the start.", mobile: "Works on phones. With hover as the trigger, a tap starts it.", speed: "Changes a few characters at most 24 times a second.",
    uses: ["Arrivals, codes, data and technical brands.", "A small detail on hover, such as a navigation link."], avoid: ["Names people need to recognise at once.", "More than one line."],
    tips: ["Every letter keeps its place, so use any font.", "Pick characters that belong to the subject, such as numbers for data."], access: [REAL, "Characters change at most 24 times a second and stay faint, so nothing flashes."],
    related: ["typewriter-text", "text-reveal", "split-text-hover"], tags: "scramble decode shuffle hacker matrix departure board tech random",
  }),
  m("masked-text-reveal", "text", {
    about: "Each line slides out from behind an edge you can't see.",
    rendering: "css", performance: "low", triggers: ["view", "mount", "hover", "click"], featured: true,
    controls: [words("text", "Text"), choice("direction", "Direction", "up", "down", "left", "right"), range("stagger", "Time between lines", 0, 0.5, 0.01, "s"), range("tilt", "Lean", -12, 12, 1, "°"), duration(3), delay, easing, trigger, fontSize(20, 110)],
    demo: { text: "The house\nthat faces\nthe sea", duration: 1.1, tilt: 3, fontSize: 64 },
    reduced: "The text is there from the start.", mobile: "Finds the line breaks again whenever the width changes.", speed: CSS_ONLY,
    uses: ["Editorial headlines.", "The opening line of a portfolio or product page."], avoid: ["Small text.", "Text that changes while people read it."],
    tips: ["Large type with tight line spacing looks best.", "Choose where lines break with \\n when the words matter."], access: [REAL],
    related: ["text-reveal", "image-reveal", "blur-reveal"], tags: "mask clip editorial headline lines sophisticated luxury magazine typography landing page",
  }),
  m("typewriter-text", "text", {
    about: "Types phrases one after another with a natural rhythm.",
    rendering: "dom", performance: "low", triggers: ["auto"],
    controls: [words("text", "Text"), range("speed", "Letters a second", 4, 60, 1), range("deleteSpeed", "Deleted a second", 10, 120, 1), range("hold", "Time to read", 0.3, 5, 0.1, "s"), delay, toggle("loop", "Loop"), toggle("cursor", "Cursor"), fontSize(14, 72)],
    demo: { text: ["a table for two", "somewhere quiet", "dinner after ten"], fontSize: 30 },
    reduced: "Shows the first phrase.", mobile: EVERYWHERE, speed: "Changes one word of text, a few times a second.",
    uses: ["Showing what can be typed into a search box.", "Listing what a service does, in one line."], avoid: ["The only place something important is said.", "Long sentences."],
    tips: ["Three or four short phrases are enough.", "Give people time to read. Two seconds suits four words."], access: ["Screen readers get every phrase once, and don't hear the typing.", "It keeps moving, so turn off loop if it's next to something people read."],
    related: ["text-scramble", "text-reveal"], tags: "typewriter typing phrases cursor search placeholder terminal",
  }),
  m("split-text-hover", "text", {
    also: "interactive", about: "Letters make room for the pointer, then spring back.",
    rendering: "dom", performance: "low", triggers: ["hover", "touch"],
    controls: [words("text", "Text"), choice("effect", "Effect", "spread", "lift"), range("distance", "Distance", 2, 50, 1, "px"), range("radius", "Reach", 40, 320, 5, "px"), ...springy, fontSize(24, 140)],
    demo: { text: "Say hello", fontSize: 92 },
    reduced: "The letters stay still.", mobile: "Drag a finger across the letters.", speed: RESTS,
    uses: ["A large link at the end of a page.", "A name on a portfolio."], avoid: ["Small text.", "Text inside a paragraph."],
    tips: ["If it's a link, keep a normal underline or arrow too. Movement alone doesn't say “click me”."], access: [REAL, "Nothing is hidden behind the hover."],
    related: ["wave-text", "magnetic-button", "text-scramble"], tags: "hover letters split separate spring link footer portfolio playful",
  }),

  /* ---------- Images ---------- */
  m("floating-image", "image", {
    about: "A picture hovers and drifts as if it weighed almost nothing.",
    rendering: "css", performance: "low", triggers: ["auto"],
    controls: [image("src", "Picture"), range("range", "Rise", 0, 60, 1, "px"), range("drift", "Drift", 0, 40, 1, "px"), range("rotate", "Lean", 0, 12, 0.5, "°"), range("duration", "Duration", 2, 14, 0.5, "s"), toggle("shadow", "Shadow")],
    demo: { src: "/motion/bottle-cut.webp", alt: "A square glass bottle of green perfume" },
    reduced: "The picture stays still, with its shadow.", mobile: EVERYWHERE, speed: CSS_ONLY,
    uses: ["One product in the middle of a page."], avoid: ["Several floating things at once.", "Screenshots people need to read."],
    tips: ["Use one, and leave space around it.", "Keep the rise small. Real things hover by a few centimetres."], access: ["It moves all the time, so pause it if there's text beside it."],
    related: ["tilt-image", "water-reflection", "perspective-image"], tags: "float hover product levitate drift gentle",
  }),
  m("tilt-image", "image", {
    about: "A framed picture turns towards the pointer, with the view shifting behind the frame.",
    rendering: "dom", performance: "low", triggers: ["pointer", "touch"],
    controls: [image("src", "Picture"), range("tilt", "Turn", 0, 30, 1, "°"), range("perspective", "Distance from you", 300, 2000, 50, "px"), range("zoom", "Zoom", 1, 1.4, 0.01), choice("direction", "Direction", "towards", "away"), ...springy],
    demo: { src: "/motion/bottle.webp", alt: "A bottle of green perfume on a stone block" },
    reduced: "The picture stays flat.", mobile: TOUCH, speed: RESTS,
    uses: ["Product photos and covers."], avoid: ["A whole grid of them.", "Pictures with text people read."],
    tips: ["Under 10 degrees looks like glass on a table. Above 20 it looks like a toy."], access: ["Nothing depends on the movement."],
    related: ["tilt-card", "perspective-image", "image-displacement"], tags: "tilt 3d perspective product photo hover parallax",
  }),
  m("image-reveal", "image", {
    about: "A picture opens from an edge, the middle or a circle, while it settles into place.",
    rendering: "css", performance: "low", triggers: ["view", "mount", "hover", "click"],
    controls: [image("src", "Picture"), choice("shape", "Opens", "right", "left", "up", "down", "middle", "circle", "blinds"), range("zoom", "Starting zoom", 1, 1.6, 0.02), duration(3), delay, easing, trigger],
    demo: { src: "/motion/arches.webp", alt: "Pink and blue arches with stairs leading up to the sky", shape: "up", ratio: "4 / 5" },
    reduced: "The picture is there from the start.", mobile: EVERYWHERE, speed: CSS_ONLY,
    uses: ["Portfolio and editorial pictures.", "The main photo of a product page."], avoid: ["Every picture in a long list.", "Pictures people are waiting for, such as search results."],
    tips: ["Open it in the direction people read, or towards the text beside it."], access: ["The picture and its description are in the page from the start."],
    related: ["masked-text-reveal", "scroll-reveal", "parallax-image"], tags: "image reveal clip mask wipe curtain circle blinds portfolio editorial",
  }),
  m("image-trail", "image", {
    also: "cursor", about: "Pictures appear along the path of the pointer, then slip away.",
    rendering: "dom", performance: "medium", triggers: ["pointer", "touch"], featured: true,
    controls: [range("length", "Pictures at once", 1, 14, 1), range("spacing", "Spacing", 20, 240, 5, "px"), range("duration", "Stays for", 0.3, 3, 0.05, "s"), range("size", "Picture width", 60, 320, 5, "px"), range("rotate", "Lean", 0, 30, 1, "°")],
    demo: { images: ["/motion/arches.webp", "/motion/silk.webp", "/motion/sea.webp", "/examples/moon.webp", "/motion/bottle.webp", "/examples/mugs.webp"], size: 150, spacing: 74 },
    inside: "<h1>Ines Duarte</h1>", reduced: "Three pictures lie still behind the words.", mobile: "Drag sideways to leave pictures. A slow drag up or down scrolls the page.", speed: "Uses the same few elements again and again, so memory never grows.",
    uses: ["The opening of a photography or fashion portfolio."], avoid: ["Pages where people need to click things under it.", "The only place to see your work."],
    tips: ["Choose five to eight pictures that look good together.", "Link to the full gallery too, because these leave in a second."], access: [DECOR, POINTER],
    related: ["cursor-follower", "liquid-distortion", "cursor-spotlight"], tags: "image trail pointer cursor mouse gallery photography portfolio fashion agency",
  }),
  m("image-displacement", "image", {
    about: "Puts a picture behind ribbed glass, rolling waves or cut facets near the pointer.",
    rendering: "webgl", performance: "medium", triggers: ["pointer", "touch"],
    controls: [image("src", "Picture"), choice("pattern", "Glass", "ribs", "waves", "facets"), image("map", "Your own map"), range("intensity", "Distortion", 0, 1, 0.02), range("scale", "Pieces across", 2, 50, 1), range("radius", "Area", 0.05, 1, 0.05), range("resting", "Stays when away", 0, 1, 0.05)],
    demo: { src: "/motion/bottle.webp", alt: "A bottle of green perfume on a stone block", intensity: 0.7, resting: 0.25 },
    reduced: "The normal picture.", mobile: TOUCH, speed: `${GPU} ${RESTS}`,
    uses: ["Beauty, glass and architecture brands.", "A picture that links to something."], avoid: ["Pictures of people's faces.", "Pictures with text or details people check before buying."],
    tips: ["Ribs suit upright things such as bottles and buildings.", "Leave a little of the effect on, so people know there's something to play with."], access: ["The real picture and its description stay in the page.", PLAIN],
    related: ["liquid-distortion", "tilt-image", "water-ripple"], tags: "displacement glass ribbed fluted reeded refraction shader distort hover luxury",
  }),
  m("perspective-image", "image", {
    about: "Layers of one scene move by different amounts, so a flat picture has depth.",
    rendering: "dom", performance: "low", triggers: ["pointer", "touch"],
    controls: [range("strength", "Movement", 0, 12, 0.5, "%"), choice("area", "Follows", "picture", "page"), range("stiffness", "Spring stiffness", 10, 240, 5)],
    demo: { alt: "Paper hills and pine trees under a pale sun", strength: 5, layers: [0, 1, 2, 3, 4].map((i) => ({ src: `/motion/hills-${i}.webp`, depth: [0, 0.2, 0.42, 0.7, 1][i] })) },
    reduced: "The scene stays still, with every layer in place.", mobile: TOUCH, speed: "Moves a few layers with transforms, and rests when the pointer stops.",
    uses: ["An illustrated scene at the top of a page.", "A product with its background cut out."], avoid: ["A normal photo. It needs separate layers."],
    tips: ["Three to five layers are enough.", "Blur or fade the far layers, as air does."], access: ["The scene has one description, and the layers are hidden from screen readers."],
    related: ["parallax-image", "tilt-image", "floating-image"], tags: "depth parallax layers scene illustration 3d perspective pointer subtle product",
  }),

  /* ---------- Cursor ---------- */
  m("cursor-eyes", "cursor", {
    about: "Eyes that follow the pointer, blink, and look around when nothing happens.",
    rendering: "dom", performance: "low", triggers: ["pointer", "touch", "auto"], featured: true,
    controls: [range("pupil", "Pupil size", 0.2, 0.8, 0.02), color("color", "Eye"), color("pupilColor", "Pupil"), toggle("blink", "Blinks"), toggle("idle", "Looks around"), range("stiffness", "Spring stiffness", 40, 400, 5)],
    demo: { eyes: [{ x: 38.5, y: 50, size: 17, tall: 1.1 }, { x: 61.5, y: 50, size: 17, tall: 1.1 }], pupil: 0.6, color: "#F3E9A8" },
    inside: '<svg viewBox="0 0 240 220" role="img" aria-label="An owl"><rect width="240" height="220" rx="96" fill="#1F3A4D" /></svg>', reduced: "The eyes look straight ahead.", mobile: "Looks where you tap, and around the room in between.", speed: "Moves each pupil with a transform. Nothing runs when it's off screen.",
    uses: ["A mascot or an empty state.", "Next to a password field, where it can look away."], avoid: ["Serious or sad moments.", "More than one pair on a page."],
    tips: ["Draw the face without pupils, then say where the eyes go in percent."], access: [DECOR, "Describe your drawing with its own title if it means something."],
    related: ["cursor-portrait", "magnetic-button", "cursor-follower"], tags: "eyes follow cursor mascot character watch look blink fun 404 empty state",
  }),
  m("cursor-portrait", "cursor", {
    about: "A portrait that turns to look at the pointer, using nine real pictures.",
    rendering: "dom", performance: "low", triggers: ["pointer", "touch"], featured: true,
    controls: [range("sensitivity", "Sensitivity", 0, 1, 0.05), range("duration", "Change time", 0, 0.6, 0.02, "s"), choice("area", "Follows", "page", "portrait")],
    demo: { alt: "Portrait of Maya, with a bun, blue glasses and a green jumper", images: Object.fromEntries(["topLeft", "top", "topRight", "left", "center", "right", "bottomLeft", "bottom", "bottomRight"].map((d) => [d, `/motion/face-${d.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}.webp`])) },
    reduced: "Shows the picture that looks straight ahead.", mobile: "Looks where you tap, then back at you.", speed: "Changes one picture when the direction changes. The other eight load only when it's on screen.",
    uses: ["The top of a personal portfolio.", "A team or contact page."], avoid: ["One flat photo that's been stretched or turned. Take nine.", "Pictures of someone who hasn't agreed to it."],
    tips: ["Keep the camera, light and shoulders still, and turn only the head and eyes.", "Crop all nine the same way. A small jump shows."], access: ["Read out as one picture with your description.", POINTER],
    related: ["cursor-eyes", "image-trail", "tilt-image"], tags: "portrait face head follow cursor look personal portfolio about me person interactive",
  }),
  m("magnetic-button", "cursor", {
    also: "interactive", about: "A button leans towards the pointer as it gets close, then springs back.",
    rendering: "dom", performance: "low", triggers: ["pointer"], featured: true,
    controls: [range("strength", "Pull", 0, 0.8, 0.02), range("radius", "Reach", 0, 240, 5, "px"), ...springy],
    demo: {}, inside: "Book a table", reduced: "A normal button.", mobile: "A normal button. There's no pointer to follow.", speed: RESTS,
    uses: ["The one main button on a landing page."], avoid: ["Forms and dashboards.", "Buttons close to each other."],
    tips: ["Leave as much empty space around it as its reach.", "Use it for one button. If everything pulls, nothing stands out."], access: ["It's a real button or link. Tab, Enter and Space work.", "The area you can click never moves."],
    related: ["tilt-card", "split-text-hover", "cursor-follower"], tags: "magnetic button cta attract spring hover subtle",
  }),
  m("cursor-spotlight", "cursor", {
    about: "A soft light follows the pointer, and can show a second layer inside it.",
    rendering: "css", performance: "low", triggers: ["pointer", "touch"],
    controls: [color("color", "Light"), range("radius", "Radius", 40, 500, 10, "px"), range("opacity", "Strength", 0, 1, 0.02), range("softness", "Softness", 0, 1, 0.02)],
    demo: { color: "#BFD9FF", radius: 210 },
    inside: "<h2>Night at the museum</h2>", reduced: "The light rests in the middle.", mobile: TOUCH, speed: RESTS,
    uses: ["Dark sections with a large heading.", "Uncovering a second version of a picture or text."], avoid: ["Hiding something people need. They may never find it."],
    tips: ["Match the colour to a lamp or the sky, not to a neon sign."], access: [DECOR, POINTER, "Text needs enough contrast without the light."],
    related: ["cursor-follower", "aurora-background", "interactive-grid"], tags: "spotlight torch light glow reveal hover dark section",
  }),
  m("cursor-follower", "cursor", {
    about: "A label, icon or picture keeps the pointer company, and changes over things you choose.",
    rendering: "dom", performance: "low", triggers: ["pointer"],
    controls: [words("follower", "Words"), color("color", "Colour"), color("textColor", "Text colour"), range("offset", "Offset", 0, 60, 1, "px"), ...springy],
    demo: {}, inside: '<a href="/work/arches" data-cursor="View project">Arches</a>', reduced: "Only the normal pointer.", mobile: "Not shown, because there's no pointer. Put the same words in the page.", speed: RESTS,
    uses: ["Saying what a click will do on a large picture.", "Portfolios and galleries."], avoid: ["Replacing the real pointer.", "Forms and other places where people aim carefully."],
    tips: ["Use one or two words, such as “View” or “Play”.", "Keep it beside the pointer, so it never covers the target."], access: [DECOR, "The normal pointer stays.", "Say the same thing in the link itself, for people who don't use a mouse."],
    related: ["image-trail", "cursor-spotlight", "magnetic-button"], tags: "cursor follower custom label tooltip view play gallery portfolio",
  }),
  m("tilt-card", "cursor", {
    also: "interactive", about: "A card turns in space with a moving reflection, and parts of it can stand out.",
    rendering: "dom", performance: "low", triggers: ["pointer", "touch"],
    controls: [range("tilt", "Turn", 0, 30, 1, "°"), range("perspective", "Distance from you", 300, 2000, 50, "px"), range("glare", "Reflection", 0, 1, 0.05), ...springy],
    demo: {}, inside: '<article>\n    <h3 data-lift="40">Friday, 9pm</h3>\n  </article>', reduced: "A flat card.", mobile: TOUCH, speed: RESTS,
    uses: ["Tickets, membership cards and covers."], avoid: ["Cards with forms or lots of text.", "Every card in a grid."],
    tips: ["Lift one or two parts with data-lift. If everything lifts, it looks flat again."], access: ["Links and buttons inside still work.", "Nothing depends on the movement."],
    related: ["tilt-image", "magnetic-button", "sticky-stack"], tags: "tilt card 3d glare reflection hover ticket membership",
  }),

  /* ---------- Liquid ---------- */
  m("liquid-reveal", "liquid", {
    also: "brand", about: "A logo, picture or words rise through real water, pushing ripples out as they break the surface.",
    rendering: "webgl", performance: "high", triggers: ["view", "mount", "hover", "click", "pointer", "touch"], featured: true,
    controls: [words("text", "Text"), image("src", "Logo or picture"), range("duration", "Duration", 1, 8, 0.1, "s"), delay, range("intensity", "Bending", 0, 1, 0.02), range("waveHeight", "Wave height", 0, 1, 0.02), color("water", "Water"), color("color", "Text colour"), toggle("transparent", "See-through"), toggle("interactive", "Reacts to the pointer"), trigger],
    demo: { text: "Maison Ode", water: "#0D3F47", color: "#F4F7F6" },
    reduced: "The finished logo on a plain colour.", mobile: "Works on phones, and draws fewer pixels on slow ones. Drag to make ripples.", speed: `${GPU} One on a page is enough.`,
    uses: ["The opening of a luxury, spa, swimwear or drinks brand.", "Launching one product."], avoid: ["Tools people open every day.", "Two on one page."],
    tips: ["Use a simple, bold logo. Thin lines get lost in the water.", "Match the water to the brand's darkest colour."], access: ["The text or picture is in the page from the start, for screen readers and search engines.", PLAIN],
    related: ["water-ripple", "liquid-text", "logo-reveal"], tags: "water liquid emerge rise surface logo luxury fashion refraction ripple product image cinematic hero",
  }),
  m("water-ripple", "liquid", {
    about: "Touch the surface and ripples spread, cross each other and fade.",
    rendering: "webgl", performance: "high", triggers: ["pointer", "click", "touch"], featured: true,
    controls: [image("src", "Picture"), color("color", "Water"), range("intensity", "Bending", 0, 1, 0.02), range("radius", "Drop size", 0, 1, 0.02), range("damping", "Damping", 0, 1, 0.02), range("speed", "Speed", 0.3, 2, 0.05), choice("trigger", "Ripples when you", "move", "click"), toggle("rain", "Drops fall by themselves")],
    demo: { color: "#1E6A7A", rain: true },
    inside: "<h2>Bathhouse</h2>", reduced: "The still picture or colour.", mobile: TOUCH, speed: `${GPU} ${RESTS}`,
    uses: ["Behind a logo or short heading.", "Spas, pools, aquariums and drinks."], avoid: ["Behind text people read for long.", "Pictures where detail matters."],
    tips: ["Keep the bending low over a photo, so it still looks like the photo."], access: [DECOR, POINTER, PLAIN],
    related: ["liquid-reveal", "liquid-distortion", "water-reflection"], tags: "water ripple pond drop wave touch pointer subtle homepage logo pool spa",
  }),
  m("liquid-text", "liquid", {
    also: "text", about: "Letters sway as if you were reading them through clear, moving water.",
    rendering: "webgl", performance: "medium", triggers: ["auto", "pointer", "touch"],
    controls: [words("text", "Text"), range("intensity", "Bending", 0, 1, 0.02), range("waveSize", "Wave size", 0, 1, 0.02), range("speed", "Speed", 0, 3, 0.05), toggle("interactive", "Reacts to the pointer"), fontSize(28, 160)],
    demo: { text: "Deep end", intensity: 0.5, fontSize: 110 },
    reduced: "Normal text.", mobile: EVERYWHERE, speed: GPU,
    uses: ["A large title of one to three words."], avoid: ["Text under 32 pixels.", "Links and buttons."],
    tips: ["Heavy, wide letters stay readable. Thin ones don't."], access: ["The real text stays in the page, so it can be read out, searched and copied.", "The bending is limited so the words stay readable."],
    related: ["wave-text", "liquid-reveal", "water-reflection"], tags: "liquid text underwater wobble distort title swim",
  }),
  m("liquid-distortion", "liquid", {
    also: "image", about: "Drag the pointer through a picture as if it were still wet.",
    rendering: "webgl", performance: "medium", triggers: ["pointer", "touch"],
    controls: [image("src", "Picture"), range("intensity", "Drag", 0, 1, 0.02), range("radius", "Width", 0, 1, 0.02), range("restore", "Time to recover", 0.2, 6, 0.1, "s"), range("fringe", "Colour split", 0, 1, 0.05)],
    demo: { src: "/motion/silk.webp", alt: "Folds of dark green silk", intensity: 0.7 },
    reduced: "The normal picture.", mobile: TOUCH, speed: `${GPU} ${RESTS}`,
    uses: ["Fabric, paint, food and other soft things.", "A large picture with little detail."], avoid: ["Faces, maps and pictures with text."],
    tips: ["Let it recover in one to two seconds, so the picture is always there when people stop."], access: ["The real picture and its description stay in the page.", PLAIN],
    related: ["image-displacement", "water-ripple", "fluid-background"], tags: "liquid distort smear fluid image hover drag paint fabric fashion",
  }),
  m("water-reflection", "liquid", {
    about: "Puts something at the edge of a lake, with its reflection broken up by small waves.",
    rendering: "webgl", performance: "medium", triggers: ["auto"],
    controls: [words("text", "Text"), image("src", "Picture"), range("depth", "How much shows", 0.1, 1, 0.05), range("opacity", "Strength", 0, 1, 0.02), range("waves", "Waves", 0, 1, 0.02), range("speed", "Speed", 0, 3, 0.05), range("gap", "Gap", 0, 40, 1, "px"), fontSize(28, 150)],
    demo: { text: "Lakehouse", fontSize: 92, depth: 0.85 },
    reduced: "A still reflection that fades out.", mobile: EVERYWHERE, speed: GPU,
    uses: ["A name or a product on a plain background."], avoid: ["Busy backgrounds.", "Text with long tails, such as gypsy, unless you add a gap."],
    tips: ["Leave empty space below, so the reflection has somewhere to go."], access: ["The reflection is hidden from screen readers.", PLAIN],
    related: ["water-ripple", "floating-image", "liquid-text"], tags: "reflection mirror lake water product text wave",
  }),
  m("fluid-background", "liquid", {
    also: "background", about: "Thick paint folds slowly over itself and catches the light.",
    rendering: "webgl", performance: "high", triggers: ["auto", "pointer"],
    controls: [colors("colors", "Colours", 4), range("intensity", "Folding", 0, 1, 0.02), range("speed", "Speed", 0, 3, 0.05), range("scale", "Detail", 0.4, 4, 0.1), range("shine", "Shine", 0, 1, 0.05), toggle("interactive", "Reacts to the pointer")],
    demo: {}, inside: "<h2>Slow Paint</h2>", reduced: "One still picture of the paint.", mobile: "Works on phones. It draws three quarters of the pixels.", speed: "Draws three quarters of the pixels and lets the browser smooth them. Still, use one on a page.",
    uses: ["Music, art and festival covers."], avoid: ["Behind paragraphs.", "Dashboards and forms."],
    tips: ["Choose colours from one real thing, such as a painting. Four strong colours fight.", "Slower looks more expensive."], access: [DECOR, "It moves all the time, so give people a way to pause it behind text."],
    related: ["aurora-background", "liquid-distortion", "noise-background"], tags: "fluid paint marble ink organic background music art abstract",
  }),

  /* ---------- Scroll ---------- */
  m("scroll-reveal", "scroll", {
    about: "Children come in as they reach the screen. Ones that arrive together take turns.",
    rendering: "css", performance: "low", triggers: ["scroll"],
    controls: [choice("direction", "Direction", "up", "down", "left", "right", "none"), range("distance", "Distance", 0, 120, 2, "px"), range("stagger", "Time between", 0, 0.5, 0.01, "s"), duration(2), easing, range("amount", "Seen before it starts", 0, 1, 0.05), toggle("repeat", "Plays again")],
    demo: {}, inside: "<h3>Casa Alba</h3>\n<h3>Ferry terminal</h3>\n<h3>Aurelle</h3>", reduced: "Everything is there from the start.", mobile: EVERYWHERE, speed: CSS_ONLY,
    uses: ["Lists of projects, features or steps.", "Restrained entrances in an app, with a short distance."], avoid: ["The top of the page, where people wait for it.", "Long lists people skim."],
    tips: ["Keep the distance under 30 pixels.", "Play it once. Coming back shouldn't mean waiting again."], access: ["Everything is in the page from the start, in the right order."],
    related: ["text-reveal", "sticky-stack", "image-reveal"], tags: "scroll reveal fade in on scroll viewport stagger list entrance subtle dashboard saas",
  }),
  m("parallax-image", "scroll", {
    also: "image", about: "A picture moves at its own speed behind its frame as the page scrolls.",
    rendering: "dom", performance: "low", triggers: ["scroll"],
    controls: [image("src", "Picture"), range("strength", "Movement", 0, 0.8, 0.05), choice("direction", "Compared with the page", "slower", "faster")],
    demo: { src: "/motion/sea.webp", alt: "Dark blue sea under a pink evening sky", ratio: "16 / 10", strength: 0.35 },
    reduced: "A normal picture.", mobile: EVERYWHERE, speed: "Moves one picture while you scroll, and nothing when you stop.",
    uses: ["Wide pictures between sections."], avoid: ["Pictures where the whole frame matters, because the edges are cropped."],
    tips: ["Use pictures with something to spare at the top and bottom."], access: ["Nothing depends on the movement."],
    related: ["perspective-image", "scroll-scale", "image-reveal"], tags: "parallax scroll image background depth",
  }),
  m("scroll-text-highlight", "scroll", {
    also: "text", about: "Words light up one by one as you scroll through them.",
    rendering: "dom", performance: "low", triggers: ["scroll"],
    controls: [words("text", "Text"), range("dim", "Before", 0.05, 0.8, 0.05), color("color", "Colour"), range("spread", "Words at once", 1, 20, 1), fontSize(16, 64)],
    demo: { text: "We buy coffee from eleven farms. We know the families, we pay before the harvest, and we visit every spring to taste what the rain has done.", fontSize: 32 },
    reduced: "All the words are lit.", mobile: EVERYWHERE, speed: "Changes opacity only while you scroll.",
    uses: ["One short statement that deserves attention."], avoid: ["Long articles.", "Facts people look for, such as prices."],
    tips: ["Two to four sentences work best.", "Keep the dim words readable for people who read ahead."], access: [REAL, "The dim words are faint on purpose. Raise “Before” to 0.6 if they matter before their turn."],
    related: ["text-reveal", "scroll-reveal", "sticky-stack"], tags: "scroll highlight words progress statement manifesto reading",
  }),
  m("scroll-scale", "scroll", {
    about: "Something small grows to full size as it moves up the screen.",
    rendering: "dom", performance: "low", triggers: ["scroll"],
    controls: [range("from", "Starting size", 0.3, 1.3, 0.02), range("to", "Final size", 0.5, 1.3, 0.02), range("radius", "Starting corners", 0, 80, 1, "px"), range("radiusTo", "Final corners", 0, 80, 1, "px")],
    demo: {}, inside: '<img src="/arches.jpg" alt="Pink arches" />', reduced: "Shown at full size.", mobile: EVERYWHERE, speed: "Changes one transform while you scroll. The rest of the page doesn't move.",
    uses: ["A video or screenshot under a heading."], avoid: ["Text, which gets blurry while it changes size."],
    tips: ["Start around three quarters of the size. Smaller looks like a mistake before it moves."], access: ["Nothing depends on the movement."],
    related: ["parallax-image", "sticky-stack", "scroll-reveal"], tags: "scroll scale zoom grow video hero product screenshot",
  }),
  m("sticky-stack", "scroll", {
    also: "interactive", about: "Cards stop at the top and stack up, each sliding over the last.",
    rendering: "css", performance: "low", triggers: ["scroll"],
    controls: [range("top", "Stops at", 0, 160, 2, "px"), range("peek", "Shows of each", 0, 60, 1, "px"), range("gap", "Gap", 0, 160, 2, "px"), range("shrink", "Shrinks by", 0, 0.2, 0.01), range("dim", "Fades by", 0, 0.8, 0.05)],
    demo: { top: 16 }, inside: '<section style={{ padding: 40, background: "#DCE8E2" }}><h3>Send a photo</h3></section>\n<section style={{ padding: 40, background: "#D5E2F3" }}><h3>Post it to us</h3></section>\n<section style={{ padding: 40, background: "#EBD9E3" }}><h3>We mend it</h3></section>', reduced: "A normal list of cards.", mobile: "Works on phones. Cards taller than the screen scroll normally, so nothing gets cut off.", speed: "The browser does the sticking. A little code shrinks the covered cards.",
    uses: ["Three to six steps, services or projects."], avoid: ["More than six cards.", "Content people compare side by side."],
    tips: ["Give each card its own colour or picture, so people notice the change."], access: ["The cards are a normal list. Tab and find in page still work."],
    related: ["scroll-reveal", "scroll-scale", "tilt-card"], tags: "sticky stack cards scroll steps services process",
  }),

  /* ---------- Brand ---------- */
  m("particle-logo", "brand", {
    about: "Hundreds of particles fly in and settle into a logo or a word. The pointer scatters them.",
    rendering: "canvas", performance: "medium", triggers: ["auto", "pointer", "touch"], featured: true,
    controls: [words("text", "Text"), image("src", "Logo"), range("particleCount", "Particles", 200, 5000, 100), range("particleSize", "Particle size", 0.8, 5, 0.1, "px"), range("speed", "Speed", 0.3, 3, 0.05), color("color", "Colour"), toggle("interactive", "Reacts to the pointer"), range("radius", "Pointer reach", 20, 200, 5, "px"), choice("from", "Starts from", "scatter", "center", "below")],
    demo: { text: "Kestrel", particleCount: 2600, particleSize: 1.9 },
    reduced: "The normal logo.", mobile: "Uses fewer particles on small screens. Drag through it to scatter them.", speed: "Draws one canvas, one colour at a time. Off screen, it stops.",
    uses: ["Technology, data and science brands.", "A launch page."], avoid: ["Thin or detailed logos.", "Small sizes. Give it at least 300 pixels."],
    tips: ["Solid shapes with thick strokes work best.", "Keep your logo's own colours unless there's a reason."], access: ["The real text or picture is in the page for screen readers.", "If the logo can't load, its description shows."],
    related: ["logo-reveal", "particle-field", "morphing-logo"], tags: "particle logo dots assemble scatter technology company brand canvas",
  }),
  m("logo-reveal", "brand", {
    about: "A logo comes together shape by shape, or is uncovered by a moving edge.",
    rendering: "svg", performance: "low", triggers: ["view", "mount", "hover", "click"],
    controls: [choice("effect", "Effect", "assemble", "wipe", "iris", "slats"), range("stagger", "Time between shapes", 0, 0.4, 0.01, "s"), range("angle", "Slant", -60, 60, 1, "°"), duration(3), delay, easing, trigger],
    demo: { label: "Fieldnote" }, inside: '<svg viewBox="0 0 120 120">…</svg>', reduced: "The finished logo.", mobile: EVERYWHERE, speed: CSS_ONLY,
    uses: ["The start of a brand page or a splash screen."], avoid: ["The logo in your header, on every page."],
    tips: ["“Assemble” needs an SVG with separate shapes. The others work with any picture."], access: ["Read out once, with your label."],
    related: ["logo-draw", "pop-reveal", "liquid-reveal"], tags: "logo reveal svg mask wipe assemble intro splash brand",
  }),
  m("morphing-logo", "brand", {
    about: "One shape turns smoothly into the next, and tells you when two shapes can't.",
    rendering: "svg", performance: "low", triggers: ["auto", "click"],
    controls: [range("duration", "Change time", 0.2, 3, 0.05, "s"), range("hold", "Rest", 0, 5, 0.1, "s"), toggle("loop", "Loop"), choice("trigger", "Changes", "auto", "click")],
    demo: { label: "Weather", shapes: [{ d: "M50 14a36 36 0 1 1 0 72a36 36 0 1 1 0-72Z", label: "Sun", color: "#E0A21B" }, { d: "M50 8C62 26 82 46 82 62A32 32 0 0 1 18 62C18 46 38 26 50 8Z", label: "Rain", color: "#2F62D8" }, { d: "M50 6L61 33L90 27L70 50L90 73L61 67L50 94L39 67L10 73L30 50L10 27L39 33Z", label: "Snow", color: "#5B8FB0" }] },
    reduced: "Shows one shape. With click, it changes at once.", mobile: EVERYWHERE, speed: "Changes one path. Outlines are traced once for each pair.",
    uses: ["Icons with states, such as play and pause.", "Brands with a family of marks."], avoid: ["Detailed logos with holes. Those fade instead."],
    tips: ["Paths with the same points change most cleanly. Copy one shape and move its points."], access: ["Read out once, with your label.", "With click, it's a real button."],
    related: ["logo-draw", "logo-reveal", "pop-reveal"], tags: "morph svg path shape transition icon logo weather",
  }),
  m("logo-draw", "brand", {
    about: "Draws the lines of an SVG by hand, then fills in the colour.",
    rendering: "svg", performance: "low", triggers: ["view", "mount", "hover", "click"],
    controls: [duration(6), range("stagger", "Time between lines", 0, 1, 0.01, "s"), range("strokeWidth", "Line thickness", 0.3, 8, 0.1), color("strokeColor", "Line colour"), toggle("fill", "Fills in after"), delay, easing, trigger],
    demo: { label: "Alder and Pine", duration: 1.8, strokeWidth: 1.6 }, inside: '<svg viewBox="0 0 200 120">…</svg>', reduced: "The finished drawing.", mobile: EVERYWHERE, speed: CSS_ONLY,
    uses: ["Signatures, line drawings and maps.", "Handmade and architecture brands."], avoid: ["Logos with hundreds of paths."],
    tips: ["Order the paths in the file the way you'd draw them."], access: ["Read out once, with your label."],
    related: ["logo-reveal", "morphing-logo", "text-reveal"], tags: "draw svg stroke line path signature handwriting logo",
  }),
  m("pop-reveal", "brand", {
    also: "interactive", about: "Things arrive with a real spring: quick, a touch past the end, then still.",
    rendering: "dom", performance: "low", triggers: ["view", "mount", "hover", "click"], featured: true,
    controls: [range("bounce", "Bounce", 0, 1, 0.02), range("scale", "Starting size", 0, 1.4, 0.02), range("duration", "Duration", 0.15, 1.5, 0.05, "s"), range("rotate", "Turn", -90, 90, 1, "°"), range("stagger", "Time between", 0, 0.4, 0.01, "s"), delay, trigger],
    demo: {}, inside: '<img src="/logo.svg" alt="Your logo" />', reduced: "It's there from the start.", mobile: EVERYWHERE, speed: "Runs only while it arrives, then leaves nothing behind.",
    uses: ["A confirmation, such as a tick after paying.", "A logo, badge or small group of icons."], avoid: ["Paragraphs.", "Every item in a list."],
    tips: ["Keep the bounce under 0.4 for work tools, and lower still for money and health."], access: ["Everything is in the page from the start.", "Say the result in words too, such as “Paid”."],
    related: ["logo-reveal", "scroll-reveal", "magnetic-button"], tags: "pop spring bounce scale entrance success confirmation badge feedback dashboard",
  }),

  /* ---------- Backgrounds ---------- */
  m("interactive-grid", "background", {
    about: "A fine grid bends away from the pointer, as if it were printed on cloth.",
    rendering: "canvas", performance: "low", triggers: ["pointer", "touch"],
    controls: [range("cell", "Square size", 12, 100, 2, "px"), color("activeColor", "Near the pointer"), range("strength", "Bend", 0, 60, 1, "px"), range("radius", "Reach", 40, 400, 5, "px"), range("lineWidth", "Line thickness", 0.5, 3, 0.25, "px")],
    demo: {}, inside: "<h2>Plan rooms to the centimetre</h2>", reduced: "A still grid.", mobile: TOUCH, speed: RESTS,
    uses: ["Behind a heading for a design, map or building tool."], avoid: ["Behind tables or other lines."],
    tips: ["Keep the lines faint. You should notice the grid only when it moves."], access: [DECOR, POINTER],
    related: ["dot-wave", "particle-field", "cursor-spotlight"], tags: "grid lines interactive background technical blueprint saas hero",
  }),
  m("particle-field", "background", {
    about: "Points drift about, join up when they're close, and give the pointer room.",
    rendering: "canvas", performance: "medium", triggers: ["auto", "pointer", "touch"],
    controls: [range("density", "How many", 0.1, 3, 0.1), color("color", "Colour"), range("size", "Size", 1, 8, 0.2, "px"), range("speed", "Speed", 0, 4, 0.1), toggle("connections", "Lines"), range("distance", "Line length", 40, 220, 5, "px"), choice("pointer", "Pointer", "push", "gather", "none")],
    demo: { density: 1.8 }, inside: "<h2>Every stop, connected</h2>", reduced: "The points stay still.", mobile: "Fewer points, because there's less space.", speed: "Never more than 420 points. Each one looks only at its neighbours.",
    uses: ["Networks, transport and science."], avoid: ["Pages about something else. It's a common cliché for “technology”."],
    tips: ["Use it when connection is the subject."], access: [DECOR, POINTER, "It moves all the time, so give people a way to pause it behind text."],
    related: ["particle-logo", "dot-wave", "interactive-grid"], tags: "particles network connections constellation background canvas points",
  }),
  m("noise-background", "background", {
    about: "Fine film grain over a colour or a picture.",
    rendering: "css", performance: "low", triggers: ["auto"],
    controls: [range("intensity", "Strength", 0, 1, 0.02), range("size", "Grain size", 0.5, 4, 0.1, "px"), range("speed", "Changes a second", 1, 16, 1), choice("tint", "Grain", "grey", "film")],
    demo: { intensity: 0.26 }, inside: '<img src="/poster.jpg" alt="" />', reduced: "The grain stays still.", mobile: EVERYWHERE, speed: "Makes one small square of grain, then only moves it.",
    uses: ["Posters, film and music pages.", "Large flat colours that look too digital."], avoid: ["Over small text."],
    tips: ["If you notice it, it's too strong."], access: [DECOR, POINTER, "It changes gently and at most 16 times a second."],
    related: ["fluid-background", "aurora-background", "image-reveal"], tags: "noise grain film texture analog poster background subtle",
  }),
  m("aurora-background", "background", {
    about: "Curtains of northern light hang and sway over a dark sky.",
    rendering: "webgl", performance: "high", triggers: ["auto"],
    controls: [colors("colors", "Colours", 3), color("sky", "Sky"), range("intensity", "Brightness", 0, 1, 0.02), range("speed", "Speed", 0, 3, 0.05), range("height", "Height", 0, 1, 0.05), toggle("stars", "Stars")],
    demo: {}, inside: "<h2>Tromsø, 1 to 4 March</h2>", reduced: "One still picture of the sky.", mobile: "Works on phones. It draws fewer pixels.", speed: "Draws four fifths of the pixels. Use one on a page.",
    uses: ["Travel, astronomy, sleep and winter events."], avoid: ["A generic “modern” background. It says night and cold."],
    tips: ["Keep text in the dark lower half, where contrast holds."], access: [DECOR, "It moves all the time, so give people a way to pause it behind text.", "Check contrast over the brightest part of the light."],
    related: ["fluid-background", "cursor-spotlight", "noise-background"], tags: "aurora northern lights sky night background atmosphere",
  }),
  m("dot-wave", "background", {
    about: "A field of dots rolls towards the horizon in crossing waves.",
    rendering: "canvas", performance: "medium", triggers: ["auto", "pointer", "touch"],
    controls: [color("color", "Colour"), range("spacing", "Spacing", 10, 60, 1, "px"), range("size", "Dot size", 1, 10, 0.2, "px"), range("amplitude", "Wave height", 0, 90, 1), range("frequency", "Frequency", 0.2, 3, 0.05), range("speed", "Speed", 0, 3, 0.05), range("perspective", "Low view", 0, 1, 0.05), toggle("interactive", "Reacts to the pointer")],
    demo: {}, inside: "<h2>Night radio</h2>", reduced: "The field stays still.", mobile: EVERYWHERE, speed: "Draws a whole row at a time, so thousands of dots stay smooth.",
    uses: ["Sound, weather and data."], avoid: ["Behind small text."],
    tips: ["Put the heading above the horizon, where the dots are faint."], access: [DECOR, POINTER, "It moves all the time, so give people a way to pause it behind text."],
    related: ["interactive-grid", "particle-field", "wave-text"], tags: "dots wave field perspective sound audio data terrain background",
  }),
];
export type MotionId = string;
