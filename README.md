# SPA Lighthouse Optimizer

An installable Agent Skill that helps a coding agent **audit and improve an existing single-page app (SPA)** across Lighthouse Performance, Accessibility, Best Practices, and SEO. It works with any frontend framework because it measures the finished website, then guides evidence-based changes in that website's own repository.

- **Live showcase:** [cajesjm.github.io/spa-lighthouse-optimizer](https://cajesjm.github.io/spa-lighthouse-optimizer/)
- **Local showcase preview:** Run `python -m http.server 8000 --directory docs` (or add `--bind 127.0.0.1` on Windows) and open `http://localhost:8000`.

## How it works

| Step | Action | What happens |
| --- | --- | --- |
| **1. Install once** | Install into your agent's skills directory | Lives outside your website repo with its own locked Lighthouse dependency. |
| **2. Open your project** | Start a new agent session in your SPA repo | Ask the agent to use `$spa-lighthouse-optimizer` on your routes. |
| **3. Measure & diagnose** | Audit a production build or deployed URL | Runs repeated mobile and desktop audits, then traces failing evidence to code. |
| **4. Verify honestly** | Rebuild, retest interactions, and compare | Compares matching before/after reports and reports measured results. |

> **100 is a goal, not a guarantee.** Scores vary between runs and depend on hosting, third-party scripts, and the tested page. The skill reports measured results and unresolved blockers; it does not deploy your site without authorization.

## Requirements

- **Node.js 20 or newer** (`engines.node >= 20`)
- **Local Chrome/Chromium** (or compatible Chromium-based browser via `--chrome-path`) for running Lighthouse audits
- **An AI coding agent** that supports `SKILL.md`-style skills (defaults to **Codex**; pass `--target` for other agents)
- **Access to the website's repository** if you want the agent to apply fixes (a deployed URL alone permits diagnosis only)

## 1. Install the skill

### From source (recommended until published to npm)

Clone this repository and run the installer from its root:

```sh
git clone https://github.com/CajesJM/spa-lighthouse-optimizer.git
cd spa-lighthouse-optimizer
npm ci
node scripts/install.mjs
```

By default, this installs into `$CODEX_HOME/skills/spa-lighthouse-optimizer` (or `~/.codex/skills/spa-lighthouse-optimizer` if `CODEX_HOME` is unset) and installs Lighthouse inside the skill folder. **Restart your agent session** after installation.

To install into another compatible agent's parent skills directory:

```sh
node scripts/install.mjs --target /path/to/agent/skills
```

### Via npm / Yarn (available once published)

| Package manager | Default (Codex) | Custom skills directory |
| --- | --- | --- |
| npm | `npx spa-lighthouse-optimizer` | `npx spa-lighthouse-optimizer --target /path/to/agent/skills` |
| Yarn 2+ | `yarn dlx spa-lighthouse-optimizer` | `yarn dlx spa-lighthouse-optimizer --target /path/to/agent/skills` |

The installer will not overwrite an existing installation; move or remove the previous `spa-lighthouse-optimizer` skill folder before reinstalling.

## 2. Ask your agent to use it

Open your **website's repository** in a new agent session. For an audit with authorized fixes:

```text
Use $spa-lighthouse-optimizer to audit this SPA on mobile and desktop.
The deployed URL is https://example.com. Fix issues in this project that the
reports support, preserve its design and behavior, and report measured
before/after scores. Do not deploy.
```

For a read-only prioritized report without code changes:

```text
Use $spa-lighthouse-optimizer to audit this SPA and give me a prioritized
report. Do not change files.
```

Replace the example URL with your site (or local production preview URL). Specify which routes matter, whether edits are allowed, and whether deployment is authorized. The agent should audit a production build or deployed site—never only a development server.

## 3. Run the audit tools yourself (optional)

Run these commands **from the installed skill directory or this checkout**, not from inside your website repository. Target a deployed URL or a locally served production build.

```sh
node scripts/audit-site.mjs --url https://example.com --url https://example.com/about --out-dir reports/baseline
node scripts/analyze-report.mjs reports/baseline/route-1-mobile-1.json
```

By default, `audit-site.mjs` runs **three times per route on both mobile and desktop**, saving individual JSON reports and `summary.md` with median scores and Core Web Vitals. The output directory must not already exist. Use `--runs 1` for a quick diagnostic pass, not a final score claim.

After making changes, audit the **same URLs** into a new directory and compare matching individual runs:

```sh
node scripts/audit-site.mjs --url https://example.com --url https://example.com/about --out-dir reports/current
node scripts/compare-reports.mjs --before reports/baseline/route-1-mobile-1.json --after reports/current/route-1-mobile-1.json
```

Treat generated reports as potentially sensitive and keep them out of version control. A local production-build result does not prove the deployed site has the same score.

### Included scripts

| Script | Purpose | Key flags |
| --- | --- | --- |
| `scripts/install.mjs` | Install the skill and locked Lighthouse dependency | `--target <skills-dir>` |
| `scripts/audit-site.mjs` | Sequential multi-route, multi-run audits + `summary.md` medians | `--url`, `--out-dir`, `--runs 1-10`, `--form-factor`, `--chrome-path` |
| `scripts/run-lighthouse.mjs` | Single Lighthouse JSON report run | `--url`, `--out`, `--form-factor`, `--chrome-path` |
| `scripts/analyze-report.mjs` | Summarize scores, Core Web Vitals, and ranked failing audits | `<report.json>` |
| `scripts/compare-reports.mjs` | Compare matching before/after JSON reports | `--before <file>`, `--after <file>` |

Run any script with `--help` for full usage details.

## Troubleshooting

- **Chrome not found by Lighthouse:** Pass `--chrome-path <executable>` to `audit-site.mjs` or `run-lighthouse.mjs` (works with Chrome, Chromium, Brave, or Edge).
- **`Already installed at ...`:** Move or delete the existing `spa-lighthouse-optimizer` folder inside your skills directory before reinstalling.
- **`Reports use different final URLs`:** `compare-reports.mjs` requires matching final URLs, form factors, throttling, screen emulation, and Lighthouse versions. When auditing a local production build before and after changes, serve it on the same localhost port both times.

## What the skill will and will not do

It diagnoses before editing, aims for the smallest evidence-based changes, verifies affected interactions, and distinguishes local results from deployed results. It will not remove required features merely to boost a score, claim full accessibility from an automated audit, or promise four 100s. See [the skill workflow](SKILL.md) and [audit guidance](references/audit-workflow.md) for the full process.
