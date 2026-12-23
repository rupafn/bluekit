# Security

## Report a problem

Please don't open a public issue. On the repository's **Security** tab, choose **Report a vulnerability**. Only the maintainer sees it.

Say what can go wrong, the steps to make it happen, and your version (`npx bluekitmcp --version`). Leave out real keys and private code.

Fixes go into the newest version on npm. Older versions don't get their own.

## What counts

BlueKit runs on people's own computers, next to their code, so these matter most:

- Reading files outside the project, or files it says it skips, such as `.env`.
- Writing a file without asking first, or changing another tool's settings.
- Running a command that came from a project or a settings file.
- A web page reaching the local visual editor when it shouldn't.
- A component that lets someone else's script run in an app.

[What it reads](docs/agents.md#what-it-reads) describes how it should behave.

An agent that ignores BlueKit's advice isn't a security problem. BlueKit can't control your agent, so keep its confirmation prompts on.
