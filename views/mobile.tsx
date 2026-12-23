import { Code } from "../components/code";
import { MobileAuditLab, MobileDirectionLab } from "../components/intel/labs";
import { OpenTarget } from "../components/intel/open-target";
import { Phone } from "../components/intel/phone";
import { KIND_TO_SAMPLE } from "../components/intel/phone-data";
import { QuietLink as Link } from "../components/link";
import { EVIDENCE } from "../packages/bluekit/src/intelligence/design/types.ts";
import * as m from "../packages/bluekit/src/intelligence/mobile/index.ts";
import { ACCESSIBILITY_PROOF } from "../packages/bluekit/src/intelligence/mobile/accessibility.ts";
import { ASSETS } from "../packages/bluekit/src/intelligence/mobile/bloom.ts";
import { NEXT_CLICHES } from "../packages/bluekit/src/intelligence/mobile/anti-slop.ts";
import { MOBILE_CATEGORIES, PROOF, type Topic } from "../packages/bluekit/src/intelligence/mobile/types.ts";
import { Sources } from "./design";
import { Ask } from "./docs";
import { Intel } from "./intel";

const List = ({ of }: { of: readonly string[] }) => <ul>{of.map((l) => <li key={l}>{l}</li>)}</ul>;
const low = (s: string) => s[0].toLowerCase() + s.slice(1);

export function MobileHome() {
  const { ios, android } = m.platforms, rules = Object.keys(m.MOBILE_RULES).length;
  return (
    <Intel set="mobile" here="/design/mobile" title="Design intelligence for mobile apps" lead="Coding agents tend to build the same app again and again. BlueKit helps yours decide what this app should be, on iOS and Android, and checks the React Native code it writes."
      sections={[["what-it-does", "What it does"], ["just-ask", "Just ask"], ["the-numbers", "iOS and Android"], ["tools", "What your agent calls"], ["native-not-web", "Native, not web"], ["on-a-device", "Look at the real app"], ["limits", "What it can't do"]]}>
      <h2 id="what-it-does">What it does</h2>
      <ul className="ways">
        <li><h2><Link href="/design/mobile/direction">Find a direction</Link></h2><p>For {m.appCategories.length} kinds of app and {m.screens.length} kinds of screen. You always get three looks to choose from, and what can be left out.</p></li>
        <li><h2><Link href="/design/mobile/audit">Check a screen</Link></h2><p>{rules} rules that read React Native. They follow your theme, dark mode and platform styles, and say what they couldn't work out.</p></li>
        <li><h2><Link href="/design/mobile/habits">Question the habits</Link></h2><p>{m.slop.length} things that make apps look alike, with why, and when each one is fine.</p></li>
        <li><h2><Link href="/design/mobile/guides">Look something up</Link></h2><p>{m.guides.length} short guides and {m.mobilePrinciples.length} <Link href="/design/mobile/principles">principles</Link>, each with how strong the evidence is and how to check it.</p></li>
      </ul>
      <h2 id="just-ask">Just ask</h2>
      <p>First <Link href="/docs/agents">connect BlueKit to your agent</Link>. Then use your own words.</p>
      <Ask>Design a calm Today screen for my Expo app. People come back to unfinished goals. Show me the direction first.</Ask>
      <Ask>Check my React Native screens in src with BlueKit, and show me a plan. Keep my colours and navigation.</Ask>
      <Ask>Make a light and dark theme from #3F5F4B for React Native, and check the contrast.</Ask>
      <Ask>Compare all my screens. Which colours, sizes and buttons could be brought together?</Ask>
      <h2 id="the-numbers">iOS and Android</h2>
      <p>These come from Apple&apos;s and Google&apos;s own pages.</p>
      <dl className="props">
        {([["Targets", (p) => p.target.note], ["Text", (p) => p.text.note], ["Contrast", (p) => p.contrast]] as [string, (p: typeof ios) => string][]).flatMap(([name, say]) => [ios, android].map((p) => <div key={name + p.id}><dt>{name}, {p.name}</dt><dd>{say(p)}</dd></div>))}
      </dl>
      <div className="do-dont"><div><h3>Navigation on iOS</h3><List of={ios.navigation} /></div><div><h3>Navigation on Android</h3><List of={android.navigation} /></div></div>
      <Sources ids={[...ios.refs, ...android.refs]} />
      <h2 id="tools">What your agent calls</h2>
      <p>These are the tools BlueKit already had. With <code>framework: &quot;react-native&quot;</code>, they answer for apps. The two at the end are new.</p>
      <dl className="props">
        {[["get_design_direction", "What the app or screen should be like, with other looks to choose from."], ["get_design_guidelines", "Principles, guides and platform habits for a task or a topic."], ["recommend_components", "The native parts to build. BlueKit's own are for the web."], ["recommend_motion", "If something should move, how long, and with what."], ["recommend_bloom", "How to build a drawn piece natively. These are concepts, and there's nothing to install."], ["audit_ui", "Checks each file with the rules that understand it, web or native."], ["suggest_ui_improvements", "A short plan, with barriers first."], ["generate_mobile_theme", "A theme file with light, dark, type, spacing and checked contrast."], ["audit_mobile_consistency", "What the whole app uses, and what could be brought together."]].map(([a, b]) => <div key={a}><dt><code>{a}</code></dt><dd>{b}</dd></div>)}
      </dl>
      <Code tabs={[{ name: "get_design_direction", code: `{\n  "platform": ["ios", "android"],\n  "framework": "react-native",\n  "appType": "productivity",\n  "screenType": "today",\n  "objective": "Help users resume incomplete goals",\n  "aesthetic": "calm-minimal",\n  "preserveBrand": true\n}` }, { name: "audit_ui", code: `{\n  "paths": ["src/today", "src/goals"],\n  "config": {\n    "platforms": ["ios", "android"],\n    "rules": { "uppercase-labels": "off" }\n  }\n}` }, { name: "An exception in code", code: `// bluekit-ignore touch-target: the whole row reacts too\n<Pressable accessibilityRole="button" onPress={open} style={styles.dot} />` }]} />
      <h2 id="native-not-web">Native, not web</h2>
      <List of={m.adapters["react-native"].facts} />
      <dl className="props">{m.adapters["react-native"].incompatible.map((x) => <div key={x.what}><dt>{x.what}</dt><dd>{x.use}</dd></div>)}</dl>
      <h2 id="on-a-device">Look at the real app</h2>
      <p>{m.MOBILE_REVIEW.when} {m.MOBILE_REVIEW.honesty}</p>
      <dl className="notes">{m.MOBILE_REVIEW.look.map((l) => <div key={l.check}><dt>{l.check}</dt><dd>{l.how}</dd></div>)}</dl>
      <h2 id="limits">What it can&apos;t do</h2>
      <List of={["It has no native components to install. It gives advice, themes and checks.", ACCESSIBILITY_PROOF.promise, "It can't see your app. Your agent can look at a simulator, if it has one. If it doesn't, it should say so.", "It reads React Native only. SwiftUI, Jetpack Compose and Flutter get the principles and directions, without code or an audit.", "Which look is right is a judgement. That's why it shows three."]} />
    </Intel>
  );
}

export function MobileDirection() {
  return <Intel wide set="mobile" here="/design/mobile/direction" title="Find a direction" lead="Say what kind of app it is and what people want to do. You get a place to start, two other looks, and a theme to copy. These are design judgements, not rules."><MobileDirectionLab /></Intel>;
}

export function MobileAudit() {
  const groups = Object.entries(m.MOBILE_RULES).reduce<Record<string, [string, (typeof m.MOBILE_RULES)[keyof typeof m.MOBILE_RULES]][]>>((all, [id, r]) => { (all[r.topic] ??= []).push([id, r]); return all; }, {});
  const TITLES: Record<string, string> = { accessibility: "Accessibility", touch: "Touch", typography: "Type", colour: "Colour", layout: "Layout", surfaces: "Surfaces", navigation: "Navigation", motion: "Motion", performance: "Speed", consistency: "Consistency", words: "Words", platform: "Platform" };
  return (
    <Intel wide set="mobile" here="/design/mobile/audit" title="Check a screen" lead="Paste a React Native screen. This is the same checker your agent uses. Your code stays in your browser, and it's never run.">
      <MobileAuditLab />
      <h2>What it looks for</h2>
      <p>Only a missing name on a control counts as critical, because it stops people. Anything about taste is a suggestion.</p>
      {Object.entries(groups).sort(([a], [b]) => TITLES[a].localeCompare(TITLES[b])).map(([topic, rules]) => <section key={topic}><h3>{TITLES[topic]}</h3><dl className="props">{rules.map(([id, r]) => <div key={id}><dt>{r.title}<br /><code>{id}</code></dt><dd>{r.recommendation} <span className="soft">{r.severity === "suggestion" ? "A suggestion." : `Usually ${r.severity}.`} {EVIDENCE[r.evidence].label}.</span></dd></div>)}</dl></section>)}
      <h2>When a rule doesn&apos;t fit</h2>
      <p>Write the reason in the code, one line above. Without a reason, the finding stays.</p>
      <Code tabs={[{ name: "In JSX", code: `{/* bluekit-ignore touch-target: the whole row reacts too */}` }, { name: "For a file", code: `// bluekit-ignore-file uppercase-labels: airport codes are written this way` }]} />
    </Intel>
  );
}

export function MobilePrinciples() {
  return (
    <Intel set="mobile" here="/design/mobile/principles" title="Principles on a phone" lead="What each idea means for an app, how well it's supported, and when to leave it aside." sections={Object.entries(MOBILE_CATEGORIES)}>
      <OpenTarget />
      {Object.entries(MOBILE_CATEGORIES).map(([id, name]) => (
        <section key={id}><h2 id={id}>{name}</h2>
          <div className="findings">{m.mobilePrinciples.filter((p) => p.category === id).map((p) => (
            <details key={p.id} id={p.id}>
              <summary><span><strong>{p.title}</strong><small>{EVIDENCE[p.evidence].label}</small></span></summary>
              <div>
                <p>{p.explanation}</p><p>{p.rationale}</p><p><strong>In React Native.</strong> {p.implementation["react-native"]}</p>
                <div className="do-dont"><div><h3>Use it for</h3><List of={p.when} /></div><div><h3>Not for</h3><List of={p.whenNot} /></div></div>
                <Code tabs={[{ name: "Better", code: p.good.code }, { name: "Worse", code: p.poor.code }]} />
                <p>Better: {p.good.note} Worse: {p.poor.note}</p>
                <p><strong>Limits.</strong> {p.limits.join(" ")}</p><p><strong>Exceptions.</strong> {p.exceptions.join(" ")}</p>
                {p.base && <p>More about the research: <Link href={`/design/principles/${p.base}`}>{p.base.replace(/-/g, " ")}</Link>.</p>}
                {p.references.length > 0 && <Sources ids={p.references} />}
              </div>
            </details>
          ))}</div>
        </section>
      ))}
    </Intel>
  );
}

export function MobileGuides() {
  const topics = (Object.keys(m.TOPICS) as Topic[]).filter((t) => t !== "states");
  return (
    <Intel set="mobile" here="/design/mobile/guides" title="Guides" lead="Short advice for iOS and Android. Each one says how strong its support is, and what it takes to check it."
      sections={[...topics.map((t) => [t, m.TOPICS[t]] as const), ["typefaces", "Typefaces"], ["movement-jobs", "Jobs for movement"], ["states", "States"], ["bloom", "Bloom on a phone"]]}>
      {topics.map((t) => (
        <section key={t}><h2 id={t}>{m.TOPICS[t]}</h2>
          <div className="findings">{m.guides.filter((g) => g.topic === t).map((g) => (
            <details key={g.id}><summary><span><strong>{g.title}</strong><small>{EVIDENCE[g.evidence].label}{g.platforms.length === 1 ? `, ${m.platforms[g.platforms[0]].name} only` : ""}</small></span></summary>
              <div><p>{g.advice}</p><p>{g.why}</p>{g.how?.["react-native"] && <p><strong>In React Native.</strong> {g.how["react-native"]}</p>}{g.avoid && <p><strong>Avoid.</strong> {g.avoid}</p>}<p className="soft">{PROOF[g.proof]}</p>{g.refs && <Sources ids={g.refs} />}</div>
            </details>
          ))}</div>
        </section>
      ))}
      <h2 id="typefaces">Typefaces</h2>
      <p>Places to start, not a ranking. File sizes were measured from the regular weight in Expo&apos;s font packages on 23 December 2026. All of them are under the SIL Open Font License.</p>
      <dl className="props">{m.typeDirections.map((d) => <div key={d.id}><dt>{d.name}</dt><dd><strong>{[d.display, d.body, d.numeric].map((x, i) => (x ? `${m.FONTS[x].name} (${m.FONTS[x].kb} KB)` : i < 2 ? "The phone's own font" : "")).filter((x, i, all) => x && all.indexOf(x) === i).join(", ")}.</strong> {d.why} {d.careful}</dd></div>)}</dl>
      <h2 id="movement-jobs">Jobs for movement</h2>
      <dl className="props">{Object.values(m.PURPOSES).map((p) => <div key={p.name}><dt>{p.name}</dt><dd>{p.job} {p.how} <span className="soft">{p.ms[0] ? `${p.ms[0]} to ${p.ms[1]} ms` : `Up to ${p.ms[1]} ms`}, {p.budget}. With less movement switched on: {low(p.still)}</span></dd></div>)}</dl>
      <h2 id="states">States</h2>
      <p>A screen is more than its perfect version. Plan these.</p>
      <dl className="notes">{Object.entries(m.STATES).map(([id, [name, show]]) => <div key={id}><dt>{name}</dt><dd>{show}</dd></div>)}</dl>
      <h2 id="bloom">Bloom on a phone</h2>
      <p>BlueKit has no native Bloom components. These are concepts for building one from your own parts. The <Link href="/bloom">Bloom pieces</Link> on this site are for the web.</p>
      <div className="findings">{m.bloomIdeas.map((b) => <details key={b.id}><summary><span><strong>{b.name}</strong><small>{b.for}</small></span></summary><div><p>{b.build}</p><p><strong>For screen readers.</strong> {b.accessible}</p><p><strong>Without movement.</strong> {b.still}</p><p><strong>Cost.</strong> {b.cost} {b.careful}</p></div></details>)}</div>
      <h3>Your own drawings</h3>
      <List of={[...ASSETS.fromProcreate, ...ASSETS.formats.map((f) => `${f.format}: ${low(f.use)} ${f.limit}`), ASSETS.dark]} />
    </Intel>
  );
}

export function MobileHabits() {
  return (
    <Intel set="mobile" here="/design/mobile/habits" title="Habits to question" lead="These make a bank, a diary and a running app look like the same app. Each one is fine somewhere. The problem is when nobody chose it." sections={[...Object.entries(m.SLOP_GROUPS), ["pressure", "Pressure and tricks"], ["next", "Don't swap clichés"]]}>
      <p>{m.SLOP_NOTE}</p>
      {Object.entries(m.SLOP_GROUPS).map(([id, name]) => <section key={id}><h2 id={id}>{name}</h2><dl className="props">{m.slop.filter((s) => s.group === id).map((s) => <div key={s.id}><dt>{s.pattern}</dt><dd>{s.why} <strong>Instead:</strong> {low(s.instead)} <span className="soft">Fine when: {low(s.fineWhen)} {EVIDENCE[s.evidence].label}.</span></dd></div>)}</dl></section>)}
      <h2 id="pressure">Pressure and tricks</h2>
      <p>These work against people. The last part says how sure we are.</p>
      <dl className="props">{m.HARMFUL.map((h) => <div key={h.id}><dt>{h.name}</dt><dd>{h.looksLike} {h.why} <strong>Instead:</strong> {low(h.instead)} <span className="soft">{EVIDENCE[h.evidence].label}.</span></dd></div>)}</dl>
      <Sources ids={[...new Set(m.HARMFUL.flatMap((h) => h.refs))]} />
      <h2 id="next">Don&apos;t swap clichés</h2>
      <p>Taking out one habit and putting in another doesn&apos;t help. These are already turning into the next ones.</p>
      <List of={NEXT_CLICHES} />
    </Intel>
  );
}

const by = <T extends { name: string }>(list: T[]) => [...list].sort((a, b) => a.name.localeCompare(b.name));
export function MobileApps() {
  return (
    <Intel set="mobile" here="/design/mobile/apps" title="Kinds of app" lead="What people come for, and what follows from it. Two apps of the same kind shouldn't look the same, so each has three looks." sections={by(m.appCategories).map((c) => [c.id, c.name])}>
      {by(m.appCategories).map((c) => (
        <section key={c.id}><h2 id={c.id}>{c.name}</h2><p>{c.objective}</p>
          <dl className="props">
            <div><dt>What comes first</dt><dd><ol>{c.hierarchy.map((h) => <li key={h}>{h}</li>)}</ol></dd></div>
            <div><dt>Navigation</dt><dd>{c.navigation}</dd></div><div><dt>Parts</dt><dd>{c.components.join(". ")}.</dd></div>
            <div><dt>Looks</dt><dd>{c.looks.map((id) => m.looks.find((l) => l.id === id)!).map((l) => `${l.name}: ${low(l.feels)}`).join(" ")}</dd></div>
            <div><dt>Colour</dt><dd>{c.palette}</dd></div><div><dt>Movement</dt><dd>{c.motion}</dd></div><div><dt>Words</dt><dd>{c.tone}</dd></div>
            <div><dt>For everyone</dt><dd>{c.accessibility.join(". ")}.</dd></div><div><dt>Mistakes</dt><dd>{c.mistakes.join(". ")}.</dd></div><div><dt>Seen too often</dt><dd>{c.generic.join(". ")}.</dd></div><div><dt>When it&apos;s different</dt><dd>{c.exceptions}</dd></div>
          </dl>
        </section>
      ))}
    </Intel>
  );
}
export function MobileScreens() {
  return (
    <Intel set="mobile" here="/design/mobile/screens" title="Kinds of screen" lead="What each screen is for, what comes first, and what to look at when it's built." sections={by(m.screens).map((s) => [s.id, s.name])}>
      {by(m.screens).map((s) => (
        <section key={s.id}><h2 id={s.id}>{s.name}</h2><p>{s.purpose}</p>
          <dl className="props">
            <div><dt>Main action</dt><dd>{s.primary}</dd></div>{s.secondary.length > 0 && <div><dt>Other actions</dt><dd>{s.secondary.join(", ")}</dd></div>}
            <div><dt>What comes first</dt><dd><ol>{s.hierarchy.map((h) => <li key={h}>{h}</li>)}</ol></dd></div>
            <div><dt>Navigation</dt><dd>{s.navigation}</dd></div><div><dt>Interaction</dt><dd>{s.interaction}</dd></div><div><dt>States</dt><dd>{m.statesFor(s).map((x) => x.name).join(", ")}.</dd></div>
            <div><dt>For everyone</dt><dd>{s.accessibility.join(". ")}.</dd></div><div><dt>Mistakes</dt><dd>{s.mistakes.join(". ")}.</dd></div><div><dt>Look at</dt><dd><List of={s.review} /></dd></div>
          </dl>
        </section>
      ))}
    </Intel>
  );
}

const PAIRS: { id: string; title: string; why: string; kept: string; principles: string[]; before: string; after: string; poor: React.ReactNode; good: React.ReactNode }[] = [
  {
    id: "today", title: "Coming back to a goal", why: "The first thing people saw was what they had lost, in large letters. Now it's the goal they left open, with one tap to go on.", kept: "The same goals, and the same function that starts one.", principles: ["guilt-free-return", "contextual-relevance", "touch-target-size"],
    before: `<View style={{ flex: 1, backgroundColor: "#FFFFFF" }}>\n  <Text style={{ fontSize: 46, fontWeight: "800" }}>Let's crush your goals!</Text>\n  <Text style={{ fontSize: 14, color: "#F19A9A" }}>You lost your 12-day streak</Text>\n  {goals.map((g) => (\n    <Pressable key={g.id} onPress={() => start(g)}>\n      <Text>{g.title}</Text>\n    </Pressable>\n  ))}\n</View>`,
    after: `<View style={{ flex: 1, backgroundColor: c.background }}>\n  <Text accessibilityRole="header" style={[type.screenTitle, { color: c.text }]}>Today</Text>\n  <Pressable accessibilityRole="button" onPress={() => start(open)} style={({ pressed }) => [styles.resume, { backgroundColor: pressed ? c.primaryPressed : c.primary }]}>\n    <Text style={[type.button, { color: c.onPrimary }]}>Go on with {open.title}</Text>\n  </Pressable>\n  <GoalList goals={rest} onStart={start} />\n</View>`,
    poor: <div className="mini"><b className="mini-shout">Let&apos;s crush your goals!</b><small style={{ color: "#B93C3C" }}>You lost your 12-day streak</small><span>Read chapter 4</span><span>Water the plants</span></div>,
    good: <div className="mini"><b>Today</b><span className="mini-go">Go on with chapter 4</span><small>12 of 30 minutes done</small><hr /><span>Water the plants</span><span>Portuguese, unit 6</span></div>,
  },
  {
    id: "row", title: "Removing something", why: "A swipe was the only way, and it couldn't be undone. The menu does the same with a tap, screen readers offer it too, and Undo brings it back.", kept: "The swipe still works, for people who like it.", principles: ["gesture-alternatives", "mobile-errors", "screen-reader-names"],
    before: `<Swipeable onSwipeableOpen={() => deleteForever(goal.id)}>\n  <Text>{goal.title}</Text>\n  <Pressable onPress={edit} style={{ width: 20, height: 20 }}><Pencil size={16} /></Pressable>\n</Swipeable>`,
    after: `<Swipeable renderRightActions={() => <RemoveAction onPress={remove} />}>\n  <View style={styles.row} accessible accessibilityLabel={goal.title}\n    accessibilityActions={[{ name: "remove", label: "Remove" }]} onAccessibilityAction={remove}>\n    <Text style={type.body}>{goal.title}</Text>\n    <Pressable accessibilityRole="button" accessibilityLabel={\`More for \${goal.title}\`} onPress={openMenu} style={({ pressed }) => [styles.more, pressed && styles.pressed]}>\n      <Ellipsis size={24} />\n    </Pressable>\n  </View>\n</Swipeable>`,
    poor: <div className="mini"><span className="mini-row">Read chapter 4<i>✎</i></span><span className="mini-row">Water the plants<i>✎</i></span><small>Swiping deletes it. Nothing says so.</small></div>,
    good: <div className="mini"><span className="mini-row">Read chapter 4<i className="mini-more">•••</i></span><span className="mini-row">Portuguese, unit 6<i className="mini-more">•••</i></span><span className="mini-note">Goal removed<u>Undo</u></span></div>,
  },
  {
    id: "paywall", title: "Asking for money", why: "The price was missing, the clock was invented, and saying no meant insulting yourself. People can now decide with the facts.", kept: "The plan, the free week and the button that starts it.", principles: ["honest-persuasion", "mobile-control", "system-back"],
    before: `<Modal visible={open}>\n  <Text>Only 2 spots left!</Text>\n  <Button title="Unlock your potential" onPress={buy} />\n  <Text style={{ fontSize: 10 }} onPress={close}>No thanks, I don't want to improve</Text>\n</Modal>`,
    after: `<Modal visible={open} onRequestClose={close}>\n  <Text accessibilityRole="header" style={type.heading}>Goals on all your devices</Text>\n  <Text style={type.body}>€29.99 a year, after 7 free days. Cancel any time in Settings.</Text>\n  <Button title="Start the free week" onPress={buy} />\n  <TextButton title="Keep the free version" onPress={close} />\n</Modal>`,
    poor: <div className="mini"><b>Only 2 spots left!</b><span className="mini-go">Unlock your potential</span><small className="mini-tiny">No thanks, I don&apos;t want to improve</small></div>,
    good: <div className="mini"><b>Goals on all your devices</b><span>€29.99 a year, after 7 free days. Cancel any time in Settings.</span><span className="mini-go">Start the free week</span><u>Keep the free version</u></div>,
  },
];
const found = (jsx: string) => m.auditMobile({ files: [{ path: "Example.tsx", content: `import { Button, Modal, Pressable, Text, View } from "react-native"; import { Swipeable } from "react-native-gesture-handler"; import { Ellipsis, Pencil } from "lucide-react-native"; export function Example({ goals, rest, open, start, goal, edit, buy, close, remove, openMenu, deleteForever, c, type, styles }) { return ${jsx}; }` }] }).findings.length;
export function MobileExamples() {
  const palette = m.makePalette({ brandColor: "#3F5F4B" }).colours.light!;
  return (
    <Intel set="mobile" here="/design/mobile/examples" title="Before and after" lead="Small changes to screens that already work. What they do stays the same." sections={[...PAIRS.map((p) => [p.id, p.title] as const), ["one-app", "One app, three looks"]]}>
      <p>The pictures are simulations drawn in HTML, with made-up content. The code is React Native.</p>
      {PAIRS.map((p) => (
        <section key={p.id}><h2 id={p.id}>{p.title}</h2><p>{p.why}</p>
          <div className="pair"><figure><div className="demo">{p.poor}</div><figcaption>Before. The audit finds {found(p.before)}.</figcaption></figure><figure><div className="demo">{p.good}</div><figcaption>After. The audit finds {found(p.after) || "nothing"}.</figcaption></figure></div>
          <Code tabs={[{ name: "Before", code: p.before }, { name: "After", code: p.after }]} />
          <p><strong>What stayed.</strong> {p.kept}</p>
          <p>Reasons: <span className="inline-links">{p.principles.map((id) => <Link key={id} href={`/design/mobile/principles#${id}`}>{m.mobilePrincipleById(id)!.title}</Link>)}</span></p>
        </section>
      ))}
      <h2 id="one-app">One app, three looks</h2>
      <p>The same content and the same colour. Only the look changes, and with it the shape, the space and the order of attention.</p>
      <div className="phones">{["native-quiet", "printed-page", "poster"].map((id) => { const l = m.looks.find((x) => x.id === id)!; return <figure key={id}><Phone look={id} colours={palette} sample={KIND_TO_SAMPLE("productivity")} tabs={["Today", "Goals", "Progress"]} label={`A drawn example of ${l.name}`} /><figcaption>{l.name}. {l.feels}</figcaption></figure>; })}</div>
    </Intel>
  );
}
