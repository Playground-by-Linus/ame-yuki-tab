# Third-party skills

Copied unmodified from the sources below, except where noted. Each folder keeps its upstream licence.

| Folder | Source | Commit | Licence |
|---|---|---|---|
| `logo-design` | kaankiziltug/logo-design-skill `skills/logo-design` | `9e92d677c1c4b971c13f492d62d81a3de7d27442` | MIT |
| `impeccable` | pbakaus/impeccable `plugin/skills/impeccable` (4.13.22) | `98b3a9d307d5e2477bac5fba66b557c8728bf3ad` | Apache-2.0 |
| `extension-*` (12) | quangpl/browser-extension-skills `skills/` | `d0c1c3e5e5b646ecb78595cb79bed94cd66b3b4a` | MIT |
| `chrome-extensions` | GoogleChrome/modern-web-guidance-src `skills-src/chrome-extensions` | `c51a67c728c91a5ae30a541af1c99cfc36ed8673` | Apache-2.0 |

Changes and things to know:

- `logo-design`: the bundled library of third-party logos (`assets/library/svg`) is left out.
- `impeccable`: the plugin's hooks and sub-agents are not installed. On first use its launcher downloads a native program
  from the project's GitHub releases into `~/.impeccable` and checks it against `scripts/engine-checksums.txt`.
  It also contacts impeccable.style for design directions.
- `extension-*`: each `SKILL.md` carries an advertisement for the author's paid version, and `extension-review`
  reports include a "Powered by Extension Booster" line.
