/** Text files that scripts/build.ts puts into the program. */
declare module "virtual:panel" {
  const script: string;
  export default script;
}
declare module "*.md" {
  const text: string;
  export default text;
}
