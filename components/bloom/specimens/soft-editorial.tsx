import { HandwrittenUnderline } from "@/registry/bloom/motion/handwritten-underline/handwritten-underline";
import { InkBloom } from "@/registry/bloom/motion/ink-bloom/ink-bloom";

export default function SoftEditorial() {
  return (
    <div className="sp sp-se">
      <div className="sp-se-top"><span>Slow Hands</span><span>Issue 12, spring</span><span>Writing about people who make things</span></div>
      <p className="sp-h">The jug that <HandwrittenUnderline duration={1.1} seed={4}>took nine years</HandwrittenUnderline></p>
      <InkBloom className="sp-se-lead" ink="#49352F" drops={3}><img src="/examples/jug.webp" alt="A shiny green jug next to a small white cup" width={1200} height={900} /></InkBloom>
      <div className="sp-se-text"><p>Ines Marques threw the first one in 2015, and broke it the same evening. The handle was wrong. She tells me this while making tea, in a cup with a handle that is exactly right.</p><p>There are eleven jugs on the shelf behind her. Ten of them pour badly. She keeps them in order, so that she can see where the mistake went.</p><p>Words by Tomas Reid</p></div>
      <ol className="sp-se-list">{[["8", "A field guide to glue", "What holds, and for how long"], ["21", "Letters from a loom", "Four weavers on boredom"], ["34", "The price of a button", "And who pays it"], ["52", "Nine jugs", "Photographs by Lu Sato"]].map(([page, title, about]) => <li key={page}><span>{page}</span><span>{title}</span><span>{about}</span></li>)}</ol>
    </div>
  );
}
