// BlueKit Bloom: what each component is, what can be changed, and when to use it or leave it out. scripts/build.ts joins this
// with the source in registry/bloom, and reads every prop from the code itself, as it does for registry/motion.ts.
import { choice, color, colors, easing, range, toggle, words, type Control, type MotionFacts } from "./motion.ts";

export const bloomCategories = {
  motion: { title: "Motion", about: "Moments that open, fly, spread and grow." },
  ui: { title: "Interface", about: "Working controls, made of paper, thread, glass and ribbon." },
} as const;
export type BloomAesthetic = "soft-editorial" | "botanical" | "coquette" | "vintage-journal" | "quiet-luxury" | "porcelain" | "french-patisserie" | "midnight-feminine";
export type BloomFacts = Omit<MotionFacts, "category" | "also"> & {
  title: string;
  category: keyof typeof bloomCategories;
  also?: undefined;
  aesthetics: BloomAesthetic[];
  /** Keys people can use. Empty if there's nothing to press. */
  keyboard: [keys: string, what: string][];
  states: string[];
  /** A request to give a coding agent. */
  ask: string;
};
const ALL: BloomAesthetic[] = ["soft-editorial", "botanical", "coquette", "vintage-journal", "quiet-luxury", "porcelain", "french-patisserie", "midnight-feminine"];
const FLOWERS = ["blossom", "cosmos", "daisy", "violet"], trigger = choice("trigger", "Starts when", "view", "mount", "click");
const DECOR = "The drawing is decoration, so it's hidden from screen readers.", FOCUS = "Focus is easy to see, and it's never lost.", SVG = "Drawn as SVG and moved by the browser. There's nothing to download.", RESTS = "It stops when nothing moves, when it's off screen and when the tab is hidden.", SAME = "Works the same on phones.";
const b = (id: string, category: BloomFacts["category"], title: string, rest: Omit<BloomFacts, "id" | "category" | "title" | "added" | "tier" | "states" | "keyboard"> & Partial<Pick<BloomFacts, "states" | "keyboard">>): BloomFacts => ({ id, category, title, added: "2026-12-23", tier: "free", states: [], keyboard: [], ...rest });
/** A colour that follows a --bloom- variable until someone picks one. The playground shows that variable's colour. */
const tint = (prop: string, label: string, from: string): Control => ({ prop, label, kind: "color", from });
const P: Record<string, Control> = { petals: tint("petals", "Petals", "petal") };

export const bloom: BloomFacts[] = [
  /* ---------- Motion ---------- */
  b("bloom-button", "motion", "Bloom Button", {
    about: "A button with a closed bud. When the action works, the flower opens petal by petal.", rendering: "svg", performance: "low", triggers: ["click"], featured: true,
    controls: [words("children", "Label"), choice("status", "State", "idle", "loading", "success", "error"), choice("flower", "Flower", ...FLOWERS), P.petals, tint("color", "Button", "accent"), range("size", "Flower size", 36, 84, 1, "px"), range("duration", "Time to open", 0.3, 2.4, 0.05, "s"), words("successText", "When it worked"), toggle("disabled", "Turned off")],
    demo: { children: "Save this recipe" }, reduced: "The open flower appears at once, and the words change as usual.", mobile: `${SAME} The button is 46 pixels tall.`, speed: SVG,
    uses: ["Saving, sending or finishing something people care about.", "The last step of a form."], avoid: ["Every button on a page. The flower means something worked.", "Payments and anything that takes money.", "Actions people repeat many times a day."],
    tips: ["Return a promise from onAction and it follows along: loading, then success or error.", "Keep the label a verb, such as Save this recipe."], access: ["It's a real button. The result is read out.", "The state is written in words, so the flower isn't the only sign.", FOCUS],
    keyboard: [["Enter or Space", "Presses it."]], states: ["Ready", "Loading", "Success", "Error", "Turned off"], related: ["botanical-checkbox", "postage-notification", "growing-garden"], tags: "button submit save success flower blossom form confirm feedback loading error petals", aesthetics: ["soft-editorial", "botanical", "coquette", "quiet-luxury", "french-patisserie", "midnight-feminine", "porcelain"], ask: "Add a Bloom Button that opens when the user successfully submits this form.",
  }),
  b("butterfly-hover", "motion", "Butterfly Hover", {
    about: "A butterfly rests on something. Come close and it flies off along a curve, then drifts back.", rendering: "svg", performance: "medium", triggers: ["pointer", "touch"], featured: true,
    controls: [choice("species", "Species", "painted", "swallowtail", "blue"), tint("color", "Wings", "petal"), choice("perch", "Rests at", "top left", "top", "top right", "bottom left", "bottom right"), range("size", "Size", 28, 120, 1, "px"), range("range", "Flies how far", 60, 280, 5, "px"), range("duration", "Time to leave", 0.8, 4, 0.1, "s"), range("away", "Stays away", 0.4, 6, 0.1, "s"), range("shy", "Shyness", 0, 80, 1, "px")],
    demo: { size: 92 }, inside: "<article>\n  <h3>Marsh cosmos</h3>\n  <p>Sow in April, in the lightest soil you have.</p>\n</article>", reduced: "The butterfly sits still.", mobile: "A tap makes it fly.", speed: `Moves one small drawing. ${RESTS}`,
    uses: ["One card, picture or signature on a personal page.", "An empty state that deserves some life."], avoid: ["More than one on a screen.", "Next to forms, prices or long text."],
    tips: ["Put it on a corner with room around it, so it has somewhere to fly.", "Keep it smaller than the thing it rests on."], access: [DECOR, "It never takes clicks, so what's under it keeps working.", "It also flies when the keyboard reaches what it sits on."], states: ["Resting", "Flying", "Away"],
    related: ["petal-cursor", "pressed-flowers", "growing-garden"], tags: "butterfly wings insect fly hover card cursor playful nature animal", aesthetics: ["botanical", "coquette", "vintage-journal", "midnight-feminine"], ask: "Put a Bloom butterfly on the corner of my featured project card.",
  }),
  b("wax-seal-reveal", "motion", "Wax Seal Reveal", {
    about: "An envelope closed with a pressed wax seal. Break it, and part of the wax goes with the flap. The letter rises, comes down in front and unfolds.", rendering: "svg", performance: "medium", triggers: ["click"], featured: true,
    controls: [words("initials", "Initials"), words("to", "Written on it"), tint("wax", "Wax", "accent"), tint("paper", "Envelope", "wash"), range("duration", "Time to open", 1, 5, 0.1, "s")],
    demo: { initials: "M", to: "For Mei" }, inside: "<h3>You're invited</h3>\n<p>Supper in the garden, Saturday 12 June at seven.</p>", reduced: "The letter is there as soon as the seal is pressed.", mobile: `${SAME} The envelope gets narrower and the seal stays the same size.`, speed: "Light on the wax is an SVG filter that's drawn once. Opening it is all CSS.",
    uses: ["Invitations, gift messages and love letters.", "One surprise in an onboarding or a thank-you page."], avoid: ["Anything people need to read straight away.", "Legal letters, bills and bad news.", "Content that people come back to often."],
    tips: ["Say what's inside near it, so nobody has to guess.", "One to three initials fit the seal."], access: ["The seal is a real button that says what it does.", "Focus moves to the letter once it's out. Until then, nobody can tab into it.", FOCUS], keyboard: [["Enter or Space", "Breaks the seal."]], states: ["Sealed", "Opening", "Open"],
    related: ["ribbon-reveal", "postage-notification", "ink-bloom"], tags: "envelope letter wax seal invitation wedding open reveal initials monogram mail stationery", aesthetics: ["vintage-journal", "coquette", "quiet-luxury", "midnight-feminine", "soft-editorial"], ask: "Show my wedding invitation in a Bloom envelope with our initials on the seal.",
  }),
  b("petal-cursor", "motion", "Petal Cursor", {
    about: "Petals come loose where the pointer moves, turn in the air, and fall.", rendering: "canvas", performance: "medium", triggers: ["pointer", "touch"],
    controls: [choice("shape", "Petal", "blossom", "cosmos", "daisy", "leaf"), colors("colors", "Colours", 3), range("density", "How many", 0.5, 9, 0.1), range("gravity", "Gravity", 0, 1.6, 0.05), range("wind", "Wind", -1, 1, 0.05), range("lifetime", "Lasts", 1, 7, 0.1, "s"), range("size", "Size", 10, 44, 1, "px")],
    demo: {}, inside: "<h2>Cherry week, 28 March to 5 April</h2>", reduced: "No petals. Everything inside is shown as usual.", mobile: "Petals follow a finger dragged across it. The page still scrolls.", speed: `Never more than 90 petals, each copied from a small picture made once. ${RESTS}`,
    uses: ["The top of a spring, wedding or perfume page."], avoid: ["A whole website.", "Over forms, tables or reading.", "Together with another cursor effect."],
    tips: ["Fewer petals look richer. Start low.", "Give it the same colours as the picture behind it."], access: [DECOR, "It never takes clicks, so links and buttons underneath keep working.", "Nothing moves until the pointer does."],
    related: ["butterfly-hover", "ink-bloom", "pressed-flowers"], tags: "petals cursor pointer trail cherry blossom sakura falling wind spring rose leaf", aesthetics: ["botanical", "coquette", "french-patisserie", "soft-editorial"], ask: "Let a few cherry petals follow the pointer in my hero section.",
  }),
  b("ribbon-reveal", "motion", "Ribbon Reveal", {
    about: "A satin bow slips through its knot, the ribbon falls and lies in loose loops, and the paper rolls back.", rendering: "svg", performance: "medium", triggers: ["click"],
    controls: [tint("color", "Ribbon", "petal-deep"), tint("paper", "Paper", "wash"), toggle("keepRibbon", "Ribbon stays"), range("duration", "Time to open", 1.5, 7, 0.1, "s")],
    demo: {}, inside: "<h3>A pottery class for two</h3>\n<p>Any Thursday evening before the end of June.</p>", reduced: "What's inside appears at once, with the ribbon already lying next to it.", mobile: SAME, speed: "Works out the fall once, then redraws the ribbon while it moves. After that, it lies still.",
    uses: ["Gift cards, launches and birthday pages.", "A thank-you after an order."], avoid: ["Hiding prices, terms or anything people came for.", "More than one in a list."],
    tips: ["Open it from your own code with open and onOpenChange.", "What's inside sets the size, so give it some height.", "It keeps 76 pixels free above and below, where the ribbon comes to rest."], access: ["The bow is a real button that says what it does.", "Nobody can tab into what's inside until it's open. Then focus moves there.", FOCUS], keyboard: [["Enter or Space", "Pulls the ribbon."]], states: ["Tied", "Opening", "Open"],
    related: ["wax-seal-reveal", "ribbon-toggle", "ink-bloom"], tags: "ribbon bow gift present wrap unwrap satin reveal birthday surprise open", aesthetics: ["coquette", "french-patisserie", "quiet-luxury"], ask: "Wrap this gift card in a Bloom ribbon that people can untie.",
  }),
  b("pressed-flowers", "motion", "Pressed Flowers", {
    about: "Dried plants settle into the margins as people read down the page.", rendering: "svg", performance: "low", triggers: ["scroll", "view"],
    controls: [range("count", "How many", 1, 8, 1), range("scale", "Size", 0.5, 1.5, 0.05), range("opacity", "Strength", 0.3, 1, 0.02), range("duration", "Time to settle", 0.3, 3, 0.05, "s"), range("gutter", "Margin", 60, 220, 5, "px")],
    demo: { count: 4 }, inside: "<h1>What came up by itself</h1>\n<p>We didn't plant the lavender by the wall.</p>", reduced: "The plants are there from the start.", mobile: "With no room at the sides, two small ones stay at the top and the rest are left out.", speed: `${SVG} Each one moves once.`,
    uses: ["Essays, recipes and journals.", "A long story about a place."], avoid: ["Dashboards and forms.", "Pages with something in the margins already."],
    tips: ["Choose the plants yourself with specimens, and give one a note.", "There are twelve plants to choose from. Pick ones that belong to the story."], access: [DECOR, "They stay in the margin and never cover words."],
    related: ["growing-garden", "handwritten-underline", "scrapbook-gallery"], tags: "pressed dried flowers herbarium botanical chrysanthemum violet carnation margin article scroll decoration", aesthetics: ["botanical", "vintage-journal", "soft-editorial", "porcelain", "quiet-luxury"], ask: "Press a few dried plants into the margins of my blog posts.",
  }),
  b("pearl-loading", "motion", "Pearl Loading", {
    about: "Pearls slide down a thread and settle against each other while something loads.", rendering: "svg", performance: "low", triggers: ["auto"],
    controls: [words("label", "Label"), choice("shape", "Shape", "strand", "ring"), range("value", "Progress", 0, 100, 1, "%"), range("pearls", "Pearls", 5, 22, 1), tint("color", "Pearl", "pearl"), range("size", "Size", 90, 320, 5, "px"), range("duration", "One round", 1.5, 7, 0.1, "s")],
    demo: { label: "Finding your letters", size: 220 }, reduced: "The whole strand and the label, standing still. With a value, the right number of pearls.", mobile: SAME, speed: `Moves a few small drawings. ${RESTS}`,
    uses: ["A wait of more than a second.", "An upload, with a value."], avoid: ["Waits shorter than a second. Show nothing.", "Several on one page."],
    tips: ["Leave value out when you don't know how long it takes.", "Say what's loading, and not only Loading."], access: ["Screen readers hear a progress bar with your label.", "With a value, they hear how far along it is."], states: ["Unknown wait", "Known progress"],
    related: ["embroidery-progress", "tea-timer", "growing-garden"], tags: "pearls loading spinner loader necklace wait progress jewellery beads", aesthetics: ["coquette", "quiet-luxury", "midnight-feminine", "soft-editorial"], ask: "Replace this spinner with Pearl Loading that says what's loading.",
  }),
  b("ink-bloom", "motion", "Ink Bloom", {
    about: "Watercolour spreads through wet paper, darkest at its edge, and uncovers what's below.", rendering: "canvas", performance: "medium", triggers: ["view", "mount", "click"],
    controls: [color("ink", "Ink"), choice("origin", "First drop", "center", "top left", "top right", "bottom left", "bottom right"), range("drops", "Drops", 1, 9, 1), range("bleed", "Ragged edge", 0, 1, 0.02), range("duration", "Time to spread", 0.8, 6, 0.1, "s"), trigger],
    demo: { drops: 4 }, inside: '<img src="/studio.jpg" alt="My studio, with brushes drying on the sill" />', reduced: "The content is there from the start.", mobile: SAME, speed: "Works on a small grid and lets the browser smooth it, then takes itself away when it's done.",
    uses: ["One picture or opening line.", "An artist's portfolio or a gallery."], avoid: ["Several at once.", "Text people need quickly."],
    tips: ["If the background isn't --bloom-paper, set paper to its colour. Otherwise people see a box.", "Pick the ink from the picture itself."], access: ["The content is on the page from the start, so screen readers don't wait.", DECOR],
    related: ["wax-seal-reveal", "handwritten-underline", "pressed-flowers"], tags: "ink watercolour watercolor paint spread bleed reveal image mask art portfolio", aesthetics: ["soft-editorial", "botanical", "vintage-journal", "porcelain", "midnight-feminine"], ask: "Reveal my portfolio's first picture with a watercolour bloom.",
  }),
  b("handwritten-underline", "motion", "Handwritten Underline", {
    about: "A line drawn by hand under a few words, in pencil, ink, brush or highlighter.", rendering: "svg", performance: "low", triggers: ["view", "mount", "hover", "click"],
    controls: [words("children", "Words"), choice("tool", "Drawn with", "ink", "pencil", "brush", "highlighter"), choice("shape", "Line", "line", "double", "wave", "loop"), tint("color", "Colour", "petal-deep"), range("weight", "Thickness", 0.5, 2.4, 0.05), range("seed", "Another hand", 1, 20, 1), range("duration", "Time to draw", 0.2, 2.5, 0.05, "s"), easing, choice("trigger", "Starts when", "view", "mount", "hover", "click")],
    demo: { children: "by the river", tool: "brush", duration: 0.9 }, reduced: "The line is there from the start.", mobile: "On phones there's no hover, so use view.", speed: SVG,
    uses: ["The few words that matter in a heading.", "Links in a personal piece of writing."], avoid: ["Whole sentences.", "More than two on a screen."],
    tips: ["Give each one its own seed, so they don't match.", "Keep the words on one line."], access: ["The words are normal text.", "A link needs its own underline until it's hovered, so people can see it's a link."],
    related: ["pressed-flowers", "ink-bloom", "scrapbook-gallery"], tags: "underline handwritten hand drawn pencil ink brush highlighter marker heading link emphasis", aesthetics: ALL, ask: "Underline the last three words of my heading by hand, in ink.",
  }),
  b("growing-garden", "motion", "Growing Garden", {
    about: "A flower bed that grows with progress, from bare soil to full bloom.", rendering: "svg", performance: "medium", triggers: ["view", "auto"],
    controls: [range("value", "Progress", 0, 100, 1, "%"), choice("arrangement", "Planted as", "border", "meadow", "rows"), choice("order", "They grow", "in turn", "together"), range("plants", "Plants", 3, 18, 1), range("rise", "Taller to one side", -1, 1, 0.1), colors("colors", "Flowers", 4), range("seed", "Another planting", 1, 30, 1), range("duration", "Time to grow", 0.4, 5, 0.1, "s")],
    demo: { value: 78, label: "Course progress", colors: ["#E3A9B6", "#A9A2D8", "#D0705C", "#EBCB93"] }, reduced: "The garden is shown at its new size at once.", mobile: "Works on phones. It gets smaller as a whole, so use fewer plants.", speed: `Draws while it grows, and then stops. ${RESTS}`,
    uses: ["Courses, savings goals and charity totals.", "A streak that shouldn't feel like pressure."], avoid: ["Exact numbers people compare. Use a bar or a table.", "Progress that goes down often."],
    tips: ["Write the number next to it.", "Mark the points that matter with milestones."], access: ["Screen readers hear a progress bar with your label and value.", DECOR],
    related: ["habit-garden", "embroidery-progress", "pressed-flowers"], tags: "garden flowers grow progress goal milestone course completion plants rose daisy lily", aesthetics: ["botanical", "soft-editorial", "vintage-journal", "french-patisserie", "porcelain"], ask: "Show course progress as a Growing Garden with a marker at each module.",
  }),
  /* ---------- Interface ---------- */
  b("habit-garden", "ui", "Habit Garden", {
    about: "A habit tracker. Tick the days, and each habit grows its own plant.", rendering: "svg", performance: "low", triggers: ["click"], featured: true,
    controls: [range("days", "Looks back", 7, 60, 1, " days"), choice("locale", "Language", "en-GB", "fr", "de", "ja"), toggle("editable", "People can change it")],
    demo: { habits: [{ id: "pages", name: "Morning pages", goal: 5, plant: "cosmos" }, { id: "walk", name: "Walk outside", goal: 6, plant: "lily", petals: "#A9A2D8" }, { id: "read", name: "Read a chapter", goal: 4, plant: "rose", petals: "#E0B45C" }, { id: "call", name: "Call someone", goal: 2, plant: "violet", petals: "#D0705C" }], days: 14, today: "2027-01-16", defaultLog: { pages: ["2027-01-04", "2027-01-05", "2027-01-06", "2027-01-07", "2027-01-09", "2027-01-11", "2027-01-12", "2027-01-13", "2027-01-14", "2027-01-15"], walk: ["2027-01-04", "2027-01-05", "2027-01-06", "2027-01-08", "2027-01-09", "2027-01-10", "2027-01-11", "2027-01-12", "2027-01-13", "2027-01-15", "2027-01-16"], read: ["2027-01-05", "2027-01-07", "2027-01-09", "2027-01-12", "2027-01-14", "2027-01-15"], call: ["2027-01-10"] } },
    reduced: "Plants change size at once, and ticks appear without being drawn.", mobile: "The days move under each habit's name.", speed: "Redraws a plant only when its habit changes.",
    uses: ["Habit, journal and wellbeing apps.", "Two to six habits."], avoid: ["Medical tracking, where a drawing could hide a missed dose.", "Tasks with a deadline."],
    tips: ["Plants slow down when a day is missed. They never die, so nobody is punished.", "Save what onChange gives you, and pass it back as log."], access: ["Each day is a toggle button with its full name.", "The picture has a written version for screen readers.", "Changes are read out, and so is a plant coming into flower."], keyboard: [["Tab", "Moves between days."], ["Enter or Space", "Ticks or unticks a day."]], states: ["Empty", "Growing", "In flower", "Days still to come", "Read only"],
    related: ["growing-garden", "embroidery-progress", "journal-date-picker"], tags: "habit tracker garden streak daily routine wellbeing journal goals productivity calendar plants dashboard", aesthetics: ["botanical", "soft-editorial", "vintage-journal", "french-patisserie", "porcelain"], ask: "Create a productivity dashboard with a Habit Garden and an Embroidery Progress Bar.",
  }),
  b("embroidery-progress", "ui", "Embroidery Progress Bar", {
    about: "A needle sews along a strip of linen as progress goes up.", rendering: "svg", performance: "low", triggers: ["auto"], featured: true,
    controls: [range("value", "Progress", 0, 100, 1, "%"), words("label", "Label"), choice("stitch", "Stitch", "back", "running", "cross", "chain", "feather", "satin"), tint("thread", "Thread", "petal-deep"), tint("cloth", "Cloth", "surface"), toggle("needle", "Needle"), toggle("showValue", "Show the number"), range("duration", "Time to sew", 0, 3, 0.05, "s"), easing],
    demo: { value: 64, label: "Quilt fund", stitch: "chain" }, reduced: "The thread jumps to the new value, and the needle stays level.", mobile: SAME, speed: "The stitches are one small repeating pattern, at any width.",
    uses: ["Uploads, goals and profile completion."], avoid: ["Very thin spaces. It needs 28 pixels.", "A row of many bars to compare."],
    tips: ["Say how much in words with format, such as 3 of 8 rows.", "Match the thread to your accent colour."], access: ["A real progress bar with a name and a value.", "The number is written next to it, so it isn't told by length alone."], states: ["Empty", "Sewing", "Finished"],
    related: ["pearl-loading", "growing-garden", "habit-garden"], tags: "progress bar embroidery thread needle stitch sewing cross stitch upload goal linen craft", aesthetics: ["vintage-journal", "botanical", "coquette", "soft-editorial", "french-patisserie"], ask: "Show upload progress as cross stitch, in our brand colour.",
  }),
  b("journal-date-picker", "ui", "Journal Date Picker", {
    about: "A calendar page from a journal. The day you choose is circled by hand.", rendering: "svg", performance: "low", triggers: ["click"],
    controls: [words("label", "Label"), choice("mark", "Mark", "circle", "cross", "heart", "highlight"), choice("locale", "Language", "en-GB", "fr", "de", "ja")],
    demo: { label: "Delivery day", defaultValue: "2027-01-21", today: "2027-01-12", min: "2027-01-05", notes: { "2027-01-18": "Mei's birthday", "2027-01-29": "seeds arrive" } }, reduced: "The mark appears without being drawn.", mobile: "Fits a phone. Each day is about 43 pixels wide and 40 tall.", speed: SVG,
    uses: ["Delivery days, bookings and planners.", "Picking a date that's close to today."], avoid: ["A birth date. Typing is much quicker.", "Long date ranges."],
    tips: ["Say why a day can't be chosen, near the calendar.", "Give the form a name and the chosen day is sent with it."], access: ["It follows the standard pattern for a calendar grid.", "Each day is read with its weekday, month, year and note.", FOCUS],
    keyboard: [["Arrow keys", "Move by a day or a week."], ["Home and End", "Go to the first or last day of the week."], ["Page Up and Page Down", "Change the month. With Shift, the year."], ["Enter or Space", "Chooses the day."]], states: ["No day yet", "Chosen", "Today", "With a note", "Not available"],
    related: ["habit-garden", "tea-timer", "bloom-bookmark-tabs"], tags: "date picker calendar journal planner day booking schedule delivery handwritten diary form", aesthetics: ["vintage-journal", "soft-editorial", "botanical", "porcelain", "midnight-feminine", "quiet-luxury"], ask: "Use the Journal Date Picker for the delivery day, and block Sundays.",
  }),
  b("postage-notification", "ui", "Vintage Postage Notification", {
    about: "A notice on an airmail envelope, with a stamp and a postmark for each kind of news.", rendering: "svg", performance: "low", triggers: ["mount"],
    controls: [words("title", "Title"), choice("tone", "Kind", "success", "info", "warning", "error"), words("postmark", "Postmark"), toggle("flat", "Without a landing")],
    demo: { title: "Your order is on its way", tone: "success" }, inside: "It should reach you on Thursday.", reduced: "It appears and leaves without moving.", mobile: "Gets as narrow as the screen. On very small ones, the postmark is left out.", speed: SVG,
    uses: ["Orders, messages and saved changes."], avoid: ["Several at once.", "Alarms that need an answer now. Use a dialog."],
    tips: ["Put the reason and the next step in the text.", "Errors never close by themselves, whatever closeAfter says."], access: ["News is read politely. Warnings and errors are read at once.", "Each kind has its own stamp and postmark, so colour isn't the only sign.", "The timer waits while someone points at it or tabs into it."], keyboard: [["Tab", "Reaches the action and Dismiss."]], states: ["Information", "Success", "Warning", "Error"],
    related: ["wax-seal-reveal", "bloom-button", "pearl-loading"], tags: "notification toast alert message envelope airmail stamp postmark mail success error warning", aesthetics: ["vintage-journal", "soft-editorial", "porcelain", "french-patisserie"], ask: "Use Bloom's postage notification when an order is sent or fails.",
  }),
  b("scrapbook-gallery", "ui", "Scrapbook Gallery", {
    about: "Photos taped, pinned and tucked into corners, with notes in handwriting.", rendering: "svg", performance: "low", triggers: ["click"],
    controls: [choice("hold", "Held by", "mixed", "tape", "corners", "pin"), range("tilt", "Lean", 0, 8, 0.2, "°"), range("size", "Photo width", 130, 320, 5, "px"), colors("tapes", "Tape", 4), range("seed", "Lay them again", 1, 30, 1)],
    demo: { label: "First year of pots", size: 150, photos: [{ src: "/examples/vase.webp", alt: "A speckled white vase with two green stems", note: "first one that held" }, { src: "/examples/jug.webp", alt: "A shiny green jug next to a small white cup", note: "for the milk" }, { src: "/examples/bowls.webp", alt: "Four bowls stacked by size" }, { src: "/examples/moon.webp", alt: "A large round white jar", note: "took 3 tries" }, { src: "/examples/mugs.webp", alt: "Three red and pink mugs", note: "Mei's favourite" }, { src: "/examples/bottles.webp", alt: "Three tall bottles against a dark wall", note: "shelf by the window" }] }, reduced: "Photos don't lift, and the large one opens at once.", mobile: "Two in a row on phones. Set size to 280 for one.", speed: "Photos load as people reach them. The tape and pins are SVG.",
    uses: ["Travel, family and studio photos.", "Four to twenty pictures."], avoid: ["Product photos people compare.", "Pictures that need to be seen straight."],
    tips: ["Leave some notes out. Real scrapbooks aren't complete.", "Send a larger file with large."], access: ["Every photo is a button with its description.", "The large photo is a dialog. Focus goes back to where it was.", "Notes are real text, in a clear size."], keyboard: [["Enter or Space", "Opens a photo."], ["Left and Right", "Show the one before or after."], ["Escape", "Closes it."]], states: ["Album", "One photo open"],
    related: ["pressed-flowers", "bloom-bookmark-tabs", "handwritten-underline"], tags: "gallery photos scrapbook album polaroid tape pin pictures lightbox travel memories images", aesthetics: ["vintage-journal", "coquette", "botanical", "soft-editorial"], ask: "Turn my travel photos into a Scrapbook Gallery with short notes.",
  }),
  b("bloom-bookmark-tabs", "ui", "Bookmark Tabs", {
    about: "Tabs made of ribbed ribbon. The open one is pulled out furthest.", rendering: "css", performance: "low", triggers: ["click"],
    controls: [choice("layout", "Layout", "horizontal", "vertical"), colors("colors", "Ribbons", 4)],
    demo: { label: "Rose care", tabs: [{ id: "soil", title: "Soil", content: "Loam with a little sand. Turn it in October, and leave it alone until the frost has gone." }, { id: "pruning", title: "Pruning", content: "Cut above a bud that faces outwards, in late winter. Take out anything dead first." }, { id: "notes", title: "Notes", content: "The one by the gate likes shade more than the label says." }] }, reduced: "Ribbons change length at once.", mobile: "Horizontal ribbons scroll sideways. Vertical ones get narrower.", speed: "All CSS. Only the ribbon you press moves.",
    uses: ["Recipes, journals and product details.", "Two to five short titles."], avoid: ["Steps in order.", "Things people compare side by side."],
    tips: ["Keep titles to a word or two.", "Give each ribbon a colour of its own only if it helps people find it again."], access: ["It follows the standard pattern for tabs.", "The open tab is longer and underlined for screen readers by its state, so colour isn't the only sign.", FOCUS], keyboard: [["Arrow keys", "Move between tabs."], ["Home and End", "Go to the first or last tab."], ["Tab", "Goes into the page."]], states: ["Open", "Closed", "Pointed at"],
    related: ["scrapbook-gallery", "journal-date-picker", "ribbon-toggle"], tags: "tabs bookmark ribbon fabric navigation sections recipe book vertical horizontal", aesthetics: ["vintage-journal", "french-patisserie", "coquette", "soft-editorial", "quiet-luxury"], ask: "Split this recipe into Bookmark Tabs: ingredients, method and notes.",
  }),
  b("perfume-color-picker", "ui", "Perfume Bottle Colour Picker", {
    about: "A colour picker with a glass bottle. The scent inside takes the colour you mix.", rendering: "svg", performance: "low", triggers: ["click"],
    controls: [words("label", "Label"), choice("bottle", "Bottle", "round", "square", "tall"), choice("defaultFormat", "Starts as", "hex", "rgb", "hsl")],
    demo: { label: "Label colour", defaultValue: "#BE7889" }, reduced: "The liquid changes without moving.", mobile: "The bottle goes above the sliders. The handles are 26 pixels tall.", speed: SVG,
    uses: ["Theme settings and custom orders.", "Choosing a colour by eye."], avoid: ["Choosing from a few brand colours. Show those instead.", "Tight toolbars."],
    tips: ["Offer a few good colours with swatches.", "onChange always gives a hex value, whatever people type."], access: ["Three normal sliders with names and values.", "People can type or paste a colour instead.", "A colour that can't be read gets a message that shows how to write it."], keyboard: [["Arrow keys", "Move a slider by one."], ["Page Up and Page Down", "Move it further."], ["Enter", "Reads what you typed."]], states: ["Ready", "Typing", "Can't be read", "Copied"],
    related: ["tea-timer", "ribbon-toggle", "bloom-bookmark-tabs"], tags: "colour color picker perfume bottle glass liquid hex rgb hsl palette theme swatch", aesthetics: ["quiet-luxury", "coquette", "soft-editorial", "midnight-feminine", "french-patisserie"], ask: "Let people choose their label colour with the Perfume Bottle Colour Picker.",
  }),
  b("tea-timer", "ui", "Tea Timer", {
    about: "A countdown that pours a cup of tea. When it's full, time is up.", rendering: "svg", performance: "low", triggers: ["click"],
    controls: [words("label", "Label"), range("seconds", "Time", 5, 1800, 5, "s"), tint("tea", "Tea", "#B4682A"), choice("cup", "Cup", "sprig", "band", "plain"), words("doneText", "When it's done")],
    demo: { label: "Green tea", seconds: 120 }, reduced: "The cup still fills, without the pour or the steam.", mobile: SAME, speed: `Looks at the clock four times a second. Steam and pour are CSS, and rest off screen.`,
    uses: ["Brewing, focus sessions and breaks.", "Breathing or stretching exercises."], avoid: ["Exams and auctions, where people need seconds in large type.", "Medicine and safety."],
    tips: ["It goes by the real clock, so it's right even if the tab was asleep.", "Play a sound from onDone if you like. Browsers allow it after a press."], access: ["The time is real text. It isn't read out every second.", "Start, pause and the end are read out.", FOCUS], keyboard: [["Enter or Space", "Starts, pauses or resets."]], states: ["Ready", "Running", "Paused", "Finished"],
    related: ["pearl-loading", "journal-date-picker", "habit-garden"], tags: "timer countdown tea cup focus pomodoro break clock pause brew kitchen", aesthetics: ["porcelain", "french-patisserie", "vintage-journal", "botanical", "soft-editorial"], ask: "Add a 25 minute focus timer that fills a cup of tea.",
  }),
  b("botanical-checkbox", "ui", "Botanical Checkbox", {
    about: "Tick it, and a small sprig grows out of the box.", rendering: "svg", performance: "low", triggers: ["click"],
    controls: [words("label", "Label"), words("hint", "Second line"), choice("plant", "Plant", "sprig", "flower", "fern"), P.petals, toggle("indeterminate", "Partly ticked"), toggle("disabled", "Turned off")],
    demo: { label: "Water the seedlings", hint: "Every other day", defaultChecked: true, plant: "flower" }, reduced: "The plant appears at once.", mobile: "The area you tap is 44 pixels.", speed: SVG,
    uses: ["To-do lists, packing lists and preferences."], avoid: ["Accepting terms, where a plain box is clearer.", "Tables with hundreds of rows."],
    tips: ["Write the label as something people do or want.", "Use one plant for the whole list."], access: ["A real checkbox, so forms, labels and screen readers work.", "Partly ticked is a line, and ticked is a plant, so colour isn't the only sign.", FOCUS], keyboard: [["Space", "Ticks or unticks it."]], states: ["Empty", "Ticked", "Partly ticked", "Turned off"],
    related: ["ribbon-toggle", "habit-garden", "bloom-button"], tags: "checkbox tick check leaf sprig flower form todo list plant", aesthetics: ["botanical", "soft-editorial", "vintage-journal", "porcelain", "french-patisserie"], ask: "Use Botanical Checkboxes in my plant care list.",
  }),
  b("ribbon-toggle", "ui", "Ribbon Toggle", {
    about: "A switch where a ribbon is drawn through a small gold buckle.", rendering: "svg", performance: "low", triggers: ["click"],
    controls: [words("label", "Label"), words("hint", "Second line"), tint("color", "Ribbon", "petal-deep"), choice("side", "Words go", "before", "after"), toggle("disabled", "Turned off")],
    demo: { label: "Remind me on Sundays", hint: "At nine in the morning", defaultChecked: true }, reduced: "The ribbon changes length at once.", mobile: "The area you tap is 44 pixels tall.", speed: "Redraws one ribbon for about half a second.",
    uses: ["Settings that take effect at once."], avoid: ["Choices that need a Save button. Use a checkbox.", "Picking between two things with names."],
    tips: ["Name what it turns on, and not the state.", "Tell people if the change couldn't be saved, and put it back."], access: ["A real switch. Screen readers say on or off.", "On has a tick and a longer ribbon, so colour isn't the only sign.", FOCUS], keyboard: [["Space", "Turns it on or off."]], states: ["Off", "On", "Turned off for good"],
    related: ["botanical-checkbox", "ribbon-reveal", "bloom-bookmark-tabs"], tags: "toggle switch ribbon buckle setting on off preference form", aesthetics: ["coquette", "quiet-luxury", "french-patisserie", "soft-editorial"], ask: "Swap the switches on my settings page for Ribbon Toggles.",
  }),
];
