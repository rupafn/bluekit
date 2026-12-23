import type { ComponentType, CSSProperties } from "react";
import { Code } from "../components/code";
import { QuietLink as Link } from "../components/link";
import { Shell } from "../components/shell";
import { SpecimenFrame } from "../components/bloom/specimens/frame";
import "../components/bloom/specimens/specimens.css";
import { CopyAction } from "../registry/components/action_buttons/copy-action/copy-action";
import { findBloom } from "../packages/bluekit/src/bloom.ts";
import { aesthetics, aestheticCss, aestheticTokens, type Aesthetic } from "../packages/bluekit/src/intelligence/bloom/index.ts";

/** What each example shows, for people who can't see it. */
const SHOWS: Record<string, string> = { "soft-editorial": "a magazine article", botanical: "a plant's page in a care app", coquette: "a perfume, with gift wrap", "vintage-journal": "a set designer's portfolio", "quiet-luxury": "a small hotel", porcelain: "a tea shop", "french-patisserie": "a bakery's page for today", "midnight-feminine": "a dream journal" };

export function BloomAesthetic({ look, Specimen }: { look: Aesthetic; Specimen: ComponentType }) {
  const { id, name, light, dark, type } = look, ask = `Use BlueKit Bloom's ${name} aesthetic for [the page]. Call get_bloom_aesthetic with the id ${id}, set its variables once, and keep to its spacing, edges and illustration rules. Leave decoration out where it says to.`;
  const said = [["Spacing", look.spacing], ["Borders and corners", look.edges], ["Surfaces", look.surfaces], ["Illustration", look.illustration], ["Motion", look.motion], ["Light and dark", look.modes]];
  return (
    <Shell>
      <div className="bloom bl-look">
        <header><p><Link href="/bloom#aesthetics">Bloom aesthetics</Link></p><h1 style={{ fontFamily: light["--bloom-display"], fontStyle: id === "coquette" ? "italic" : undefined }}>{name}</h1><p>{look.about}</p><p>{look.signature}</p></header>
        <SpecimenFrame id={id} label={`Example: ${SHOWS[id]}`} light={light} dark={dark}><Specimen /></SpecimenFrame>
        <p className="bl-look-note">An example made for this page: {SHOWS[id]}. Its type, corners and main colours come from the variables below.</p>

        <section><h2>Colours</h2><ul className="bl-swatches">{look.palette.map(([title, hex]) => <li key={hex}><span style={{ background: hex }} /><b>{title}</b><CopyAction text={hex} aria-label={`Copy ${title}, ${hex}`}>{hex}</CopyAction></li>)}</ul></section>

        <section><h2>Type</h2><div className="bl-type" style={light as CSSProperties}>
          <p style={{ fontFamily: light["--bloom-display"], fontStyle: id === "coquette" ? "italic" : undefined }}>Quince, 3 pears &amp; rain</p><p style={{ fontFamily: light["--bloom-body"] }}>We open at nine on Saturdays, and earlier if the bread is ready. Bring your own jar and we&apos;ll weigh it first.</p>{light["--bloom-hand"] && type.hand && <p style={{ fontFamily: light["--bloom-hand"] }}>ask for the blue lid</p>}</div>
          <dl className="bl-said"><div><dt>Headings</dt><dd>{type.display}.</dd></div><div><dt>Text</dt><dd>{type.body}.</dd></div>{type.hand && <div><dt>Handwriting</dt><dd>{type.hand}.</dd></div>}<div><dt>Why</dt><dd>{type.why}</dd></div><div><dt>Sizes</dt><dd>{type.sizes}</dd></div><div><dt>Where from</dt><dd>All of them are free, on Google Fonts. Serve them from your own site.</dd></div></dl></section>

        <section><h2>The rules</h2><dl className="bl-said">{said.map(([title, text]) => <div key={title}><dt>{title}</dt><dd>{text}</dd></div>)}</dl></section>

        <section><h2>Goes with</h2><dl className="bl-said">{look.components.map(([other, why]) => <div key={other}><dt><Link href={`/bloom/${other}`}>{findBloom(other)!.title}</Link></dt><dd>{why}</dd></div>)}</dl></section>

        <section><h2>Where it fits</h2><dl className="bl-said">{look.examples.map(([what, how]) => <div key={what}><dt>{what}</dt><dd>{how}</dd></div>)}</dl>
          <h3>Leave out</h3><ul>{look.leaveOut.map((line) => <li key={line}>{line}</li>)}</ul></section>

        <section><h2>Use it</h2><div><p>Put the variables on :root, or on one wrapper to change only a part. Bloom components follow them.</p>
          <Code tabs={[{ name: "CSS variables", code: aestheticCss(look) }, { name: "Design tokens", code: JSON.stringify(aestheticTokens(look), null, 2) }, { name: "Fonts in Next.js", code: `import { ${type.google.map((f) => f.replaceAll(" ", "_")).join(", ")} } from "next/font/google";` }]} />
          <div className="ask"><p>{ask}</p><CopyAction text={ask}>Copy</CopyAction></div></div></section>

        <nav aria-label="Other aesthetics"><h2>The other seven</h2><ul>{aesthetics.filter((a) => a !== look).map((a) => <li key={a.id}><Link href={`/bloom/aesthetics/${a.id}`} style={{ fontFamily: a.light["--bloom-display"], fontStyle: a.id === "coquette" ? "italic" : undefined }}>{a.name}</Link></li>)}</ul></nav>
      </div>
    </Shell>
  );
}
