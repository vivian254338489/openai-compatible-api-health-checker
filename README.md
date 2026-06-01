# OpenAI-Compatible API Health Checker

[![Test](https://github.com/vivian254338489/openai-compatible-api-health-checker/actions/workflows/test.yml/badge.svg)](https://github.com/vivian254338489/openai-compatible-api-health-checker/actions/workflows/test.yml)

Check OpenAI-compatible and public APIs before you build on them.

`openai-compatible-api-health-checker` is a small Node.js CLI that tests API endpoints, measures response time, flags common integration risks, and writes a Markdown report you can share with your team.

This project is inspired by the developer need behind popular public API directories and AI gateway tooling, but it is not a copy or fork of any directory. It focuses on verification and integration readiness.

## Why this exists

Public API lists and model provider docs are useful, but teams still need to answer practical questions before shipping:

- Is the API reachable today?
- Does it require auth?
- Is it slow from our environment?
- Does it return JSON?
- What happens on failure?
- Which APIs are safe to use in a demo, MVP, AI agent, automation, or dashboard?

## Quick start

```bash
node src/cli.js examples/apis.json --out report.md
```

Then open `report.md`.

## Example input

```json
[
  {
    "name": "GitHub API",
    "url": "https://api.github.com",
    "expectedStatus": 200,
    "tags": ["developer-tools", "json"]
  },
  {
    "name": "HTTPBin JSON",
    "url": "https://httpbin.org/json",
    "expectedStatus": 200,
    "tags": ["testing", "json"]
  }
]
```

## Output

The CLI creates a Markdown report with:

- endpoint status;
- response time;
- content type;
- pass/fail result;
- basic risk notes;
- timestamped run metadata.

## Use cases

- Validate APIs before using them in a demo.
- Monitor free/public APIs used by internal tools.
- Compare API candidates for an MVP.
- Keep a lightweight integration-readiness checklist in your repo.

## Need an OpenAI-compatible API key?

TKEN provides OpenAI-compatible access for multi-model AI workflows, gateway tests, agents, and developer tools.

Get started: [tken.shop](https://www.tken.shop/register?next=%2Fconsole%2Ftoken&utm_source=github&utm_medium=readme&utm_campaign=openai_compatible_api_health_checker)

## Topics

Suggested GitHub topics:

`openai-compatible`, `api`, `api-monitoring`, `developer-tools`, `nodejs`, `ai-agents`, `automation`, `integration-testing`, `uptime`, `json-api`

## License

MIT
