# Website Agent Setup Report

Generated: 2026-11-06.
Repository sources bootstrapped per instructions in `WEBSITE_AGENT_STARTER.md` and `AGENTS.md`.

## Cloned Sources Status

| Repository URL | Local path | Commit or archive revision | Download status | Activation status | Limitation |
| --- | --- | --- | --- | --- | --- |
| `https://github.com/voltagent/awesome-design-md` | `.website-agent/sources/awesome-design-md` | `fcc70284932276d085f01ef9f83edde90b1258cb` | Downloaded | Reference material available | Reference collection only; not an executable skill |
| `https://github.com/pbakaus/impeccable` | `.website-agent/sources/impeccable` | `8c7b98c0ae139611ffb757b1cb61d7e151a156b8` | Downloaded | Manual instructions loaded | Ready for on-demand design critique, audit, and polish operations |
| `https://github.com/Leonxlnx/taste-skill` | `.website-agent/sources/taste-skill` | `9b4bf937a1f69348126959c15d2f99a73e65699b` | Downloaded | Manual instructions loaded | Loaded on demand for visual direction; respects existing design tokens |
| `https://github.com/vercel-labs/agent-skills` | `.website-agent/sources/vercel-agent-skills` | `1a2c79d4e6c4a2283dc2c614b6538cbe1ed5ca62` | Downloaded | Manual instructions loaded | Contains web-design-guidelines and react patterns; loaded during UI review |
| `https://github.com/vercel-labs/web-interface-guidelines` | `.website-agent/sources/web-interface-guidelines` | `434b7f91364665f2f733b310ec54809bf8f37937` | Downloaded | Reference material available | Guideline corpus for accessibility, focus, and interaction quality |
| `https://github.com/microsoft/playwright-mcp` | `.website-agent/sources/playwright-mcp` | `3d49ff2615216fcef64fb7748d9f660d3c000ad7` | Downloaded | MCP server requires configuration | Needs MCP server registration or local Playwright runner for browser testing |
| `https://github.com/DietrichGebert/ponytail` | `.website-agent/sources/ponytail` | `96608e078b2d5ea607c5c3b8b5a54d1c1fba6846` | Downloaded | Manual instructions loaded | Coding/refactoring workflow loaded on demand (reuse-first, smallest complete change) |
| `https://github.com/obra/superpowers` | `.website-agent/sources/superpowers` | `22f0b463e7a5e579904dd6211a520321035526f7` | Downloaded | Manual instructions loaded | Contains Writing Plans, TDD, Systematic Debugging, and Verification skills |
| `https://github.com/trailofbits/skills` | `.website-agent/sources/trailofbits-skills` | `470419e16f97e112d01fc32f4898aea1755015d9` | Downloaded | Manual instructions loaded | Differential Review plugin loaded on demand for security-sensitive changes |
| `https://github.com/upstash/context7` | `.website-agent/sources/context7` | `76d68b5d2b19eb0f5d96c3e44c12c710f6a7a5ab` | Downloaded | MCP/CLI requires service key | Requires Upstash API token for live remote lookup; fall back to official docs if unconfigured |

## Environment and Activation Notes
- **Source location:** `.website-agent/sources/` is excluded from git tracking via `.gitignore`.
- **Workflow alignment:** Per `AGENTS.md` §7, skills are loaded portably on demand at each phase of implementation.
- **Rules compliance:** No source files overwrite existing project rules (`AGENTS.md`, `docs/DESIGN.md`, etc.). All dependencies remain 100% free.

