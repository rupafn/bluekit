# Publishing

For the maintainer. Nothing here runs by itself, except that every push to `main` updates the website.

## The website

The website runs on Firebase App Hosting, with its settings in `apphosting.yaml`. Every push to `main` puts a new version online. If you use a domain other than `bluekit.dev`, change `HOME` in `components/config.ts`.

## npm

Only `packages/bluekit` goes on npm. `npm test` packs it, installs it in an empty project and runs it, and stops if anything is in it that shouldn't be.

1. Sign in with `npm login`. npm asks for two-factor authentication when you publish.
2. Set the version with `npm version patch -w packages/bluekit --no-git-tag-version`. Use `minor` for new features and `major` for changes that break things.
3. Look at it with `npm publish -w packages/bluekit --dry-run`, then publish with `npm publish -w packages/bluekit`.
4. Wait a few minutes. npm scans each upload before people can install it. Until then, `npm view` shows the old version (`0.0.0-stage` for a brand new package), and publishing again fails with “previously staged version”. If it takes much longer, look under **Staged Packages** on npmjs.com.
5. Check what people get with `npm view bluekitmcp version`.

To use another name, run `npm run name-package -- the-new-name`, then `npm install`.

Before you publish, move the **Not on npm yet** part of `CHANGELOG.md` under the new version and its date. Afterwards, add a release on GitHub with the same words.
