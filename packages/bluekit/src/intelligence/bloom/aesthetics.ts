// The eight Bloom aesthetics. Each one is a full direction: colours, type, space, edges, surfaces, drawing and movement.
// Bloom components read the --bloom- names, so setting them on a page or a section is all it takes to change the look.
// A test checks the contrast of every set.

export type Vars = Record<`--bloom-${string}`, string>;
export type Aesthetic = {
  id: string; name: string;
  about: string;
  /** What makes it recognisable with the colours taken away. */
  signature: string;
  palette: [name: string, hex: string][];
  light: Vars;
  dark?: Vars;
  /** Said when there is no dark or no light version. */
  modes: string;
  type: { display: string; body: string; hand?: string; google: string[]; why: string; sizes: string };
  spacing: string; edges: string; surfaces: string; illustration: string; motion: string;
  /** Bloom components that belong together here, and what each is for. */
  components: [id: string, why: string][];
  examples: [what: string, how: string][];
  /** When to leave decoration out. */
  leaveOut: string[];
  tags: string[];
};
const SANS = "system-ui, sans-serif", SERIF = "Georgia, serif";
/** Names in this order: paper, surface, ink, soft, line, accent, on-accent, petal, petal-deep, heart, leaf, stem, wash, butter, pearl. */
const set = (colours: string, radius: string, rule: string, shadow: string, gap: string, title: string, display: string, body: string, hand?: string): Vars => {
  const names = ["paper", "surface", "ink", "soft", "line", "accent", "on-accent", "petal", "petal-deep", "heart", "leaf", "stem", "wash", "butter", "pearl"];
  const bad = parseInt(colours.slice(0, 2), 16) < 128 ? "#FFA79C" : "#94283A";
  return { ...Object.fromEntries(colours.split(" ").map((c, i) => [`--bloom-${names[i]}`, `#${c}`])), "--bloom-radius": radius, "--bloom-rule": rule, "--bloom-shadow": shadow, "--bloom-gap": gap, "--bloom-title": title, "--bloom-display": display, "--bloom-body": body, "--bloom-bad": bad, ...(hand ? { "--bloom-hand": hand } : {}) };
};
const HAND = '"Reenie Beanie", "Bradley Hand", cursive';

export const aesthetics: Aesthetic[] = [
  {
    id: "soft-editorial", name: "Soft Editorial", about: "A well-made magazine: ivory paper, chocolate ink and one muted rose.",
    signature: "Columns, thin rules and a large light serif. Pictures sit on the grid and bleed off one side.",
    palette: [["Ivory", "#FAF6EF"], ["Chocolate", "#49352F"], ["Muted rose", "#B5717F"], ["Blush paper", "#F1E1DC"], ["Moss", "#6F7A5E"]],
    light: set("FAF6EF FFFDF9 3A2A25 6E5750 DCCFC4 7A3E4B FFF8F4 C98A96 9A5262 D3A24C 8D9779 5E6A4D F1E1DC F2E3B8 EBD9CF", "0px", "1px solid #49352F", "none", "32px", "clamp(44px, 7vw, 92px)", `"Newsreader", ${SERIF}`, `"Instrument Sans", ${SANS}`, HAND),
    dark: set("241A17 2E221E F3E9DF BFA99D 4A3831 E0A3AF 2B1218 D59AA5 B56E7D D9AE5E 98A285 7F8B6C 3A2926 5A4B2D 6A5148", "0px", "1px solid #F3E9DF", "none", "32px", "clamp(44px, 7vw, 92px)", `"Newsreader", ${SERIF}`, `"Instrument Sans", ${SANS}`, HAND),
    modes: "Works light and dark.",
    type: { display: "Newsreader, light", body: "Instrument Sans", hand: "Reenie Beanie, for one note at most", google: ["Newsreader", "Instrument Sans", "Reenie Beanie"], why: "Newsreader was drawn for reading on screens, and gets finer as it gets larger, like magazine headings.", sizes: "92 / 40 / 20 / 16. Skip the sizes in between." },
    spacing: "A 12 column grid with 32 pixel gaps. Leave whole columns empty, and let sections differ in height.", edges: "Square corners. One dark line, 1 pixel thick, above a section. No boxes.", surfaces: "Flat ivory. No shadows and no gradients.",
    illustration: "Real photographs first. One pressed plant in a margin is enough.", motion: "Slow and once: ink spreading over the lead picture, or a line drawn under a few words. Nothing on hover but underlines.",
    components: [["ink-bloom", "Opens the lead picture."], ["handwritten-underline", "Marks the few words that matter in a heading."], ["pressed-flowers", "Sits in the margins of a long read."], ["bloom-bookmark-tabs", "Splits an issue into parts."], ["journal-date-picker", "Books a visit or a talk."]],
    examples: [["An independent magazine", "Contents set in columns, with one large picture and page numbers people can press."], ["A writer's portfolio", "A list of essays with dates, and no thumbnails."], ["A ceramics studio", "Photos in different sizes, with materials and prices in a narrow column."]],
    leaveOut: ["Ribbons, seals and pearls. They argue with the typography.", "Decoration next to prices and forms."], tags: ["editorial", "magazine", "ivory", "chocolate", "serif", "essay", "blog", "portfolio", "studio", "elegant", "article", "writer"],
  },
  {
    id: "botanical", name: "Botanical", about: "A herbarium: plants on pale green paper, with careful labels.",
    signature: "Specimens lie across the grid, with Latin names and small typed labels. The plants set the layout.",
    palette: [["Herbarium paper", "#F1F2E6"], ["Sage", "#A8B59D"], ["Forest", "#344D40"], ["Dried rose", "#B9788A"], ["Seed", "#8A6A3E"]],
    light: set("F1F2E6 FBFBF3 26352C 55634F CBD1BC 344D40 F6F7EC C58A9A 8E4F63 C9A04A 8FA083 4B6350 DFE6D2 EFE3B4 E4E0CC", "2px", "1px solid #A8B59D", "0 1px 2px #26352C1F", "28px", "clamp(38px, 5.4vw, 68px)", `"Alegreya", ${SERIF}`, `"Alegreya Sans", ${SANS}`, HAND),
    dark: set("17211B 1F2B24 E9EEDD A9B79F 35453A B5C8A4 17211B D19BAA A96779 D3AE5F 93A685 7B927A 293A2F 4B4527 535846", "2px", "1px solid #4F6454", "none", "28px", "clamp(38px, 5.4vw, 68px)", `"Alegreya", ${SERIF}`, `"Alegreya Sans", ${SANS}`, HAND),
    modes: "Works light and dark.",
    type: { display: "Alegreya, with its italic for Latin names", body: "Alegreya Sans", hand: "Reenie Beanie, for field notes", google: ["Alegreya", "Alegreya Sans", "Reenie Beanie"], why: "Both come from the same hand, with a calligraphic rhythm that suits plant names.", sizes: "68 / 30 / 19 / 17. Alegreya is small on its body, so set it a little larger." },
    spacing: "28 pixels between things that belong together, and 96 between subjects. Let a plant cross from one part to the next.", edges: "Corners of 2 pixels. Thin sage lines around labels only.", surfaces: "Matt paper. A plant casts a faint shadow, and a panel doesn't.",
    illustration: "Real species, drawn from the side, pressed flat. Say what each one is. Never use a leaf as a bullet.", motion: "Growth: from the root up, slower at the end. People should see it once and then find it finished.",
    components: [["growing-garden", "Shows progress towards a goal."], ["habit-garden", "Tracks care, one plant for each habit."], ["botanical-checkbox", "Ticks off tasks."], ["pressed-flowers", "Fills the margins of an article."], ["butterfly-hover", "Rests on one specimen."]],
    examples: [["A plant care app", "One sheet for each plant, with its label, its last watering and what's next."], ["A garden shop", "Seeds sorted by the month to sow them."], ["A walking journal", "What was found, where, and a pressed drawing of it."]],
    leaveOut: ["More than one kind of plant in a small space.", "Flowers around errors, warnings and doses."], tags: ["botanical", "plant", "garden", "nature", "sage", "green", "flower", "leaf", "herb", "organic", "florist", "seed", "walk"],
  },
  {
    id: "coquette", name: "Coquette", about: "A gift box: dusty pink, satin ribbon, pearls and a scalloped edge.",
    signature: "Scalloped edges, double hairlines and a slanted high-contrast serif, all centred like a perfume label.",
    palette: [["Powder", "#FBF1F0"], ["Dusty pink", "#E3B4BC"], ["Rose satin", "#B9566E"], ["Cherry", "#7B2137"], ["Pearl", "#EFE0D8"]],
    light: set("FBF1F0 FFFAF9 43202A 7C4F5B E9C9CC 8E2C46 FFF5F5 DE9AA9 B04A64 D8AE62 A3AD91 6D7A5E F6DCDD F6E6C6 F1DFD9", "3px", "3px double #DDA3AE", "0 6px 18px #7B21371A", "24px", "clamp(42px, 6vw, 76px)", `"Bodoni Moda", "Bodoni 72", Didot, ${SERIF}`, `"Jost", Futura, ${SANS}`, HAND),
    modes: "Light only. In the dark, the satin and pearls lose what makes them read as satin and pearl. Use Midnight Feminine instead.",
    type: { display: "Bodoni Moda italic", body: "Jost", google: ["Bodoni Moda", "Jost"], why: "Thin and thick strokes, slanted, next to round geometric letters: the pairing on old perfume boxes.", sizes: "76 / 32 / 18 / 16. Keep Bodoni above 28 pixels, because its thin strokes disappear." },
    spacing: "Centred, with 24 pixels inside a frame and 72 around it. Short lines.", edges: "A double line, or a scallop, on one thing in view. Corners of 3 pixels elsewhere.", surfaces: "Smooth, with a soft warm shadow under objects people can pick up.",
    illustration: "One bow or one string of pearls, drawn as real satin and real pearl. Not both together.", motion: "Things come undone: a bow slips, a petal opens. Ease in gently, and stop without a bounce.",
    components: [["ribbon-reveal", "Opens a gift or a launch."], ["ribbon-toggle", "Turns gift wrap on."], ["bloom-button", "Confirms an order."], ["pearl-loading", "Covers a short wait."], ["wax-seal-reveal", "Holds a message."]],
    examples: [["A perfume house", "One bottle, three notes and a sample to order."], ["A bridal shop", "Appointments, with what to bring."], ["A gift card page", "A ribbon that the person who gets it unties."]],
    leaveOut: ["Hearts, and bows as bullets.", "Pink on every surface. Leave half of the page as paper.", "Any of it on a payment step."], tags: ["coquette", "ribbon", "bow", "pearl", "romantic", "pink", "gift", "perfume", "bridal", "wedding", "lingerie", "jewellery", "beauty"],
  },
  {
    id: "vintage-journal", name: "Vintage Journal", about: "A travel journal: aged paper, typed cards, stamps, tape and ink.",
    signature: "Separate pieces of paper, stuck down at slight angles over a ruled page. Typed facts, printed titles, written notes.",
    palette: [["Aged paper", "#EFE4CB"], ["Card", "#FAF3E1"], ["Iron gall ink", "#2B2C3A"], ["Postal red", "#A3392F"], ["Faded blue", "#5D7A93"]],
    light: set("EFE4CB FAF3E1 2B2C3A 5F564B CDBB96 8C2F27 FFF7E8 C98B7C 93473B C99A3F 93936F 5C6146 E6D5B2 F0D98F E2D2B0", "1px", "1px solid #A8946A", "0 1px 3px #4A371B40", "20px", "clamp(36px, 5.2vw, 64px)", `"IM Fell English", "Iowan Old Style", ${SERIF}`, '"Courier Prime", "Courier New", monospace', HAND),
    modes: "Light only. Aged paper is a light thing. For the evening, dim the page around it and keep the paper.",
    type: { display: "IM Fell English", body: "Courier Prime", hand: "Reenie Beanie, for notes on photos", google: ["IM Fell English", "Courier Prime", "Reenie Beanie"], why: "Fell types keep the uneven ink of old printing. Courier Prime is a typewriter face that stays clear at small sizes.", sizes: "64 / 28 / 16 / 15. Keep typed lines under 60 characters." },
    spacing: "Close, like things kept in one book: 20 pixels, with pieces overlapping by a few. Then a clear margin around it all.", edges: "Cut paper, so square. Perforations on stamps only.", surfaces: "Each piece of paper has its own small shadow. Faint rules on the page beneath.",
    illustration: "Stamps, postmarks, tape and photo corners, each doing its job: holding, dating or sending.", motion: "Paper: it lands, lifts and turns by a degree or two. Fast at first and quickly still.",
    components: [["scrapbook-gallery", "Shows the photos."], ["postage-notification", "Says that something was sent."], ["wax-seal-reveal", "Opens a letter."], ["journal-date-picker", "Picks a day."], ["bloom-bookmark-tabs", "Splits the journal by place."]],
    examples: [["A personal portfolio", "Work as a journal: a page for each project, with photos, a typed card of facts and a note."], ["A travel blog", "Places as postcards, sorted by date."], ["A family recipe book", "Cards with stains left out, and names left in."]],
    leaveOut: ["Fake stains, burnt edges and coffee rings.", "Handwriting for anything people must read exactly.", "Tilting text longer than a few lines."], tags: ["vintage", "journal", "travel", "postcard", "stamp", "scrapbook", "paper", "retro", "letter", "portfolio", "personal", "diary", "recipe", "antique"],
  },
  {
    id: "quiet-luxury", name: "Quiet Luxury", about: "A good hotel: warm neutrals, a little burgundy, and a lot of room.",
    signature: "Nearly empty. Small type, very wide margins, one object, and everything lined up on one edge.",
    palette: [["Oat", "#F3EEE6"], ["Champagne", "#D9C5A0"], ["Stone", "#B9AEA0"], ["Burgundy", "#5C1F33"], ["Espresso", "#2C2422"]],
    light: set("F3EEE6 FAF7F2 2C2422 6A5D55 D8CEC0 5C1F33 F8F1E7 B98A92 6E3345 C7A96B 98977F 62634E E8DFD1 E3D2AC E6DACA", "0px", "1px solid #D8CEC0", "none", "48px", "clamp(30px, 3.6vw, 46px)", `"Cormorant Garamond", Garamond, ${SERIF}`, `"Hanken Grotesk", ${SANS}`),
    dark: set("1C1716 241E1C EFE6DA B3A496 3B322E D9C5A0 1C1716 B98A92 A0596C C7A96B 9A9980 7D7E66 2F2724 5A4D33 5D5147", "0px", "1px solid #3B322E", "none", "48px", "clamp(30px, 3.6vw, 46px)", `"Cormorant Garamond", Garamond, ${SERIF}`, `"Hanken Grotesk", ${SANS}`),
    modes: "Works light and dark.",
    type: { display: "Cormorant Garamond, medium", body: "Hanken Grotesk", google: ["Cormorant Garamond", "Hanken Grotesk"], why: "A fine Garamond needs no size to feel expensive. The sans keeps rates and times easy to read.", sizes: "46 / 24 / 16 / 15. The largest text is small. The space around it does the work." },
    spacing: "48 pixels between things, and 160 or more between parts. If in doubt, remove something and keep its space.", edges: "Square, with pale lines. No frames.", surfaces: "Flat and matt. Change the material in a photograph, not in CSS.",
    illustration: "One stem on an empty page, or none.", motion: "Barely there: one slow entrance, or a stem that opens when someone books. Nothing follows the pointer.",
    components: [["journal-date-picker", "Chooses the nights."], ["bloom-button", "Confirms a request."], ["pressed-flowers", "One stem in a wide margin. Set count to 1."], ["ribbon-toggle", "Sets one or two preferences."], ["perfume-color-picker", "Chooses a finish or a scent."], ["pearl-loading", "Covers a short wait."]],
    examples: [["A small hotel", "One room, its rate and the nights it's free."], ["A tailor", "Fabrics by name and weight, and how to book a fitting."], ["A fragrance page", "One bottle, its notes and where to try it."]],
    leaveOut: ["Nearly everything. One Bloom detail for each screen.", "Handwriting, tape, bows and butterflies.", "Words such as exclusive and luxury. Say what it's made of."], tags: ["quiet", "luxury", "minimal", "hotel", "burgundy", "champagne", "neutral", "restrained", "tailor", "fragrance", "premium", "calm", "spa", "interior"],
  },
  {
    id: "porcelain", name: "Porcelain", about: "Painted china: cobalt brushwork on cool white, inside a careful border.",
    signature: "One colour, painted thin to thick. Pattern lives in the borders and the middle stays white, like a plate.",
    palette: [["Glaze", "#F5F8FA"], ["Wash", "#CEDDEF"], ["Brush blue", "#5F86BD"], ["Cobalt", "#1F3F86"], ["Kiln ink", "#16264A"]],
    light: set("F5F8FA FFFFFF 16264A 4A5B7C C9D6E6 1F3F86 F7FAFF 7E9FD0 2F559E 5F86BD 6F8FBF 2A4C8F DCE7F4 E5ECF5 DDE6F0", "2px", "2px solid #1F3F86", "inset 0 0 0 5px #FFFFFF, inset 0 0 0 6px #7E9FD0", "24px", "clamp(38px, 5vw, 62px)", `"Shippori Mincho", "Hiragino Mincho ProN", ${SERIF}`, `"Zen Kaku Gothic New", "Hiragino Sans", ${SANS}`),
    dark: set("101A33 16223F EDF3FB AEBEDA 2B3D66 A9C4EE 101A33 8FB0E4 6B90CC B9CFF0 7F9FD2 88A9DC 1E2F57 2A3D6B 31456F", "2px", "2px solid #8FB0E4", "inset 0 0 0 5px #16223F, inset 0 0 0 6px #45629A", "24px", "clamp(38px, 5vw, 62px)", `"Shippori Mincho", "Hiragino Mincho ProN", ${SERIF}`, `"Zen Kaku Gothic New", "Hiragino Sans", ${SANS}`),
    modes: "Works light and dark. Dark is white brushwork on cobalt.",
    type: { display: "Shippori Mincho", body: "Zen Kaku Gothic New", google: ["Shippori Mincho", "Zen Kaku Gothic New"], why: "Mincho letters have brush-like ends that match the painting, and both include Japanese.", sizes: "62 / 28 / 18 / 16." },
    spacing: "Even on every side, 24 pixels inside a border. Symmetry is welcome here, and rare elsewhere.", edges: "A thick line and a thin one, 4 pixels apart. Corners of 2 pixels.", surfaces: "Clean white, with no shadows. The wash is for table rows and chosen things.",
    illustration: "Plants in one blue, on borders and in roundels. Set petals, leaves and stems to blues, and they paint themselves.", motion: "Brushwork: borders paint in once, from one corner. Then the page is as still as a plate.",
    components: [["tea-timer", "Times a brew, in a painted cup."], ["journal-date-picker", "Books a workshop."], ["growing-garden", "Paints a border that fills up."], ["pressed-flowers", "Blue sprigs in the margins."], ["botanical-checkbox", "Ticks off steps."]],
    examples: [["A tea shop", "Leaves by origin, with water, grams and minutes in a table."], ["A pottery school", "Courses with dates and what you'll make."], ["A restaurant", "One set menu inside a painted border."]],
    leaveOut: ["A second colour. A single red is for errors only.", "Pattern behind text."], tags: ["porcelain", "blue", "white", "ceramic", "china", "tile", "tea", "japanese", "pottery", "floral", "delft", "plate"],
  },
  {
    id: "french-patisserie", name: "French Pâtisserie", about: "A shop window: butter, pistachio and cherry, with stripes and hand-lettered prices.",
    signature: "Flat blocks of colour, awning stripes and a heavy round serif. Big prices, short words, some of it upside down on purpose.",
    palette: [["Butter", "#F7E3A1"], ["Cream", "#FFF9EA"], ["Pistachio", "#BFCF9E"], ["Cherry", "#B3202F"], ["Cocoa", "#4A2A20"]],
    light: set("FFF9EA FFFDF6 3F241C 6F5145 EBD9AE B3202F FFF8EA E98C8F C3323F E2A93B A9BE83 5F7443 F7E3A1 F7E3A1 F3E2C4", "8px", "2px solid #3F241C", "4px 4px 0 #3F241C", "20px", "clamp(48px, 8vw, 104px)", `"Young Serif", "Cooper Black", ${SERIF}`, `"Karla", ${SANS}`, HAND),
    modes: "Light only. A pâtisserie is a daytime place.",
    type: { display: "Young Serif", body: "Karla", hand: "Reenie Beanie, for prices on a board", google: ["Young Serif", "Karla", "Reenie Beanie"], why: "Young Serif is heavy and soft, like shop lettering. Karla is slightly odd up close, which keeps it from being plain.", sizes: "104 / 36 / 20 / 17. Be bold with the largest one." },
    spacing: "Tight blocks, 20 pixels apart, that fill the width like cakes in a case. Vary their widths.", edges: "Corners of 8 pixels, and a 2 pixel cocoa line around things for sale.", surfaces: "Solid colour with no gradients. One hard shadow for the thing to order.",
    illustration: "Stripes, scallops and one flower as icing. The food should be a photo or a careful drawing.", motion: "Quick and cheerful: a flower opens when an order is in. No bouncing.",
    components: [["bloom-button", "Takes the order."], ["ribbon-toggle", "Ties a ribbon on the box."], ["tea-timer", "Times a bake."], ["embroidery-progress", "Shows how many boxes are left."], ["bloom-bookmark-tabs", "Splits the menu by day."]],
    examples: [["A bakery", "Today's bake, what's left and when to collect."], ["A café menu", "Two columns, prices first."], ["A cookery class", "A date, a dish and a place to book."]],
    leaveOut: ["Pastel gradients.", "French words where English says more.", "Ribbons on top of stripes."], tags: ["patisserie", "bakery", "cake", "cafe", "butter", "pistachio", "cherry", "food", "menu", "playful", "french", "dessert", "restaurant", "sweet"],
  },
  {
    id: "midnight-feminine", name: "Midnight Feminine", about: "An evening page: plum and navy, silver lines, and a real moon.",
    signature: "Dark, with thin silver circles and arcs like a star chart. Wide, light capitals and small precise figures.",
    palette: [["Midnight", "#141A33"], ["Plum", "#3B1F3F"], ["Silver", "#C5CAD6"], ["Moonlight", "#ECE6DA"], ["Mauve", "#A87C9F"]],
    light: set("141A33 1C2342 ECE6DA B1B5C8 343C60 C5CAD6 141A33 B58AB0 8E6291 D8C58E 7C8AA0 8E9DB4 3B1F3F 5A5038 D5D3DA", "2px", "1px solid #C5CAD666", "none", "28px", "clamp(38px, 5.6vw, 72px)", `"Italiana", Didot, ${SERIF}`, `"Albert Sans", ${SANS}`, HAND),
    modes: "Dark only. It's built from the night. For daytime pages of the same product, use Quiet Luxury.",
    type: { display: "Italiana", body: "Albert Sans", google: ["Italiana", "Albert Sans"], why: "Italiana has one thin, even elegance that holds up as light on dark. Albert Sans has clear figures for times and dates.", sizes: "72 / 30 / 18 / 16. Light text on dark looks heavier, so don't go bold." },
    spacing: "28 pixels, arranged around a centre or along an arc. Leave dark space empty. It's the sky.", edges: "Silver lines, 1 pixel, partly see-through. Corners of 2 pixels.", surfaces: "Navy, with plum for the thing that's open. No glow and no blur.",
    illustration: "Moon phases, star charts and night flowers, in silver line. The moon should show the right phase.", motion: "Slow turns and slow light. Stars don't twinkle.",
    components: [["journal-date-picker", "Shows the month, with its nights."], ["pearl-loading", "Pearls that look like moons."], ["butterfly-hover", "One moth, on one card."], ["wax-seal-reveal", "A letter for the evening."], ["bloom-button", "Saves an entry."]],
    examples: [["A dream or sleep journal", "Tonight's moon, last night's entry and one button."], ["An evening event", "Doors, times and a map, set around a dial."], ["A jewellery maker", "Silver on dark, with weight and hallmark."]],
    leaveOut: ["Purple gradients, glows and sparkles.", "Zodiac signs, unless the product is about them.", "Decoration near medical or sleep data."], tags: ["midnight", "night", "plum", "navy", "silver", "moon", "star", "celestial", "dark", "sleep", "dream", "evening", "jewellery"],
  },
];
export const findAesthetic = (id: string | null | undefined): Aesthetic | undefined => { const plain = (id ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z]+/g, "-").replace(/^-|-$/g, ""); return aesthetics.find((a) => a.id === plain || plain === a.id.replace("french-", "") || plain === a.id.split("-")[0]); };
/** The variables as CSS, ready to paste. */
export function aestheticCss(a: Aesthetic, selector = ":root") {
  const lines = (vars: Vars, pad: string) => Object.entries(vars).map(([k, v]) => `${pad}${k}: ${v};`).join("\n");
  const changed = a.dark && Object.fromEntries(Object.entries(a.dark).filter(([k, v]) => a.light[k as keyof Vars] !== v)) as Vars;
  return `${selector} {\n${lines(a.light, "  ")}\n}${changed ? `\n\n@media (prefers-color-scheme: dark) {\n  ${selector} {\n${lines(changed, "    ")}\n  }\n}` : ""}\n`;
}
/** The same as design tokens in the W3C community group's format. */
export function aestheticTokens(a: Aesthetic) {
  const colours = (vars: Vars) => Object.fromEntries(Object.entries(vars).filter(([, v]) => /^#[\dA-F]{6}$/.test(v)).map(([k, v]) => [k.slice(8), { $type: "color", $value: v }]));
  const family = (v: string) => ({ $type: "fontFamily", $value: v.split(",").map((f) => f.trim().replaceAll('"', "")) });
  return { bloom: { color: colours(a.light), ...(a.dark ? { "color-dark": colours(a.dark) } : {}), font: { display: family(a.light["--bloom-display"]), body: family(a.light["--bloom-body"]) }, radius: { $type: "dimension", $value: a.light["--bloom-radius"] }, gap: { $type: "dimension", $value: a.light["--bloom-gap"] } } };
}
