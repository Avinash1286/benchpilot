# BenchPilot

BenchPilot is an agent-native, human-in-the-loop troubleshooting canvas for safe low-voltage electronics.

> The human supplies physical truth. The agent organizes it. Every step stays visible, safe, and reversible.

## Current status

BenchPilot is under active development for [The WebMCP Challenge](https://webmcp.devpost.com/). The seeded NEMA 17 demonstration, manual workflow, WebMCP tools, judge guide, and public deployment are being completed phase by phase. This README will be expanded with verified links, screenshots, architecture, tool contracts, and judge prompts before the submission release.

## Safety boundary

BenchPilot supports only low-voltage educational and maker electronics, visual inspection, configuration review, label lookup, and template-approved de-energized measurements. It does not provide energized probing instructions or support mains voltage, high-energy batteries, medical devices, automotive safety systems, microwave high-voltage sections, or industrial machinery energy isolation.

## Local development

Requirements: Node.js 22.13 or newer and npm.

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Quality checks

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

## License

[MIT](LICENSE) © 2026 Abinash Yadav.
