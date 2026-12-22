export { auditUi } from "./audit/audit.ts";
export { FINDING_CATEGORIES } from "./audit/types.ts";
export { RULES } from "./audit/rules.ts";
import { getDesignDirection as direction, type DirectionInput } from "./directions.ts";
import { motionAdvice } from "./motion.ts";

export { products, pageKinds } from "./directions.ts";
/** A design direction, with a line about animation. The website's own demo uses directions.ts, which is smaller. */
export const getDesignDirection = (input: DirectionInput) => ({ ...direction(input), motion: motionAdvice(`${input.productType ?? ""} ${input.pageType ?? ""}`) });
export { suggestImprovements } from "./improve.ts";
export { motionContexts, motionFit, recommendMotion, searchMotion } from "./motion.ts";
export { principleById, principles } from "./principles.ts";
export { componentGuidance, getDesignGuidelines, guidanceText, recommendComponents } from "./recommend.ts";
export { referenceById, references } from "./references.ts";
export { VISUAL_REVIEW } from "./review.ts";
export { EVIDENCE, PRINCIPLE_CATEGORIES } from "./types.ts";
