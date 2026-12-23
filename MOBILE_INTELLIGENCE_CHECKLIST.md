# Mobile design intelligence

What was asked for, and where it is. A box is ticked only when the part works and has a test, or has been looked at in a browser. Everything is in `packages/bluekit/src/intelligence/mobile/` unless it says otherwise.

## 1. Architecture

- [x] Read the design, audit, Bloom and block intelligence, the MCP tools, the pages and the tests before writing anything
- [x] `types.ts`, and `platforms/` with iOS, Android and React Native
- [x] Shared with the web: evidence levels, references, the parser, contrast and the limits of the shared principles
- [x] An adapter for each framework. SwiftUI, Jetpack Compose and Flutter have a place, and say that they aren't built
- [x] A plain "mobile" still means a small web page, so old requests get the same answers

## 2. Knowledge

- [x] 30 principles, each with reasons, limits, exceptions, a good and a poor example, and sources (`principles.ts`)
- [x] 117 guides: type, colour, spacing, layout, navigation, touch, motion, accessibility, performance and feelings
- [x] 21 states (`states.ts`)
- [x] 26 new sources in `design/references.ts`, each with what was checked

## 3. Habits to question

- [x] 77 patterns, each with why, when it's fine, and what to do instead (`anti-slop.ts`)
- [x] 9 patterns that work against people, with how sure we are
- [x] Taste is never more than a suggestion. A test checks it

## 4. Recommendations

- [x] 22 kinds of app, with three looks each, from 12 looks (`directions.ts`)
- [x] 22 kinds of screen (`screens.ts`)
- [x] Type: 13 directions and 12 roles. File sizes and languages were measured from the files
- [x] Colour: 5 schemes, light and dark, 30 roles, real pairs checked, and pairs that look alike to colour-blind people
- [x] A theme file for React Native in TypeScript or JavaScript
- [x] Bloom on a phone: 9 concepts, the 8 aesthetics as native values, and notes on Procreate drawings

## 5. Audit

- [x] Reads the syntax tree and never runs the code (`audit/`)
- [x] StyleSheet, inline styles, arrays, theme files, hooks, conditions, `Platform.select`, dark mode and NativeWind
- [x] 49 rules. Each finding has every field that was asked for
- [x] What can't be known is listed, and not guessed
- [x] Settings for rules, and exceptions with a reason
- [x] A comparison of the whole app, with a proposed theme
- [x] A list for looking at the real app (`review.ts`)
- [x] The web audit refuses native files, so it can't pass them by mistake

## 6. MCP

- [x] Seven tools extended: guidelines, direction, components, motion, Bloom, the audit and the improvement plan
- [x] Two new ones: `generate_mobile_theme` and `audit_mobile_consistency`
- [x] Resources for principles, screens and the review, and an `improve_app` prompt
- [x] Old requests give the same answers. Tests check it

## 7. Website

- [x] Nine pages under `/design/mobile`
- [x] Direction generator with a drawn phone, marked as a simulation
- [x] Audit that runs in the browser
- [x] Before and after, and one app in three looks

## 8. Tests

- [x] Fixtures for Expo, bare React Native, JavaScript, TypeScript, NativeWind, one platform, Bloom, plain native and unknown styles (`test/fixtures/mobile.ts`)
- [x] A scenario based on Steadily. No Steadily repository was opened
- [x] No advice contains web code. A test checks it
- [x] Tried on published code: Expo's templates, React Native Paper, React Navigation, Bottom Sheet and Calendars. False alarms were fixed

## Not checked

- [ ] A real app on a simulator or a phone. There's none in the workspace, so nothing was run in React Native. The generated themes and two example screens were type-checked against React Native 0.88
- [ ] Apple's table of Dynamic Type sizes and Material 3's own site. They couldn't be opened, so no number is quoted from them
- [ ] Safari and Firefox, and a screen reader on the new pages

## Known limits

- `analyze_project_structure` wasn't changed. It already reads React Native projects as React projects, and has no rules of its own for them
- Tailwind settings, styled-components, Tamagui and Unistyles aren't read. Their values are listed as unresolved, or not seen
- Missed re-renders, large images, slow starts and network use are covered by guides, not by the audit
