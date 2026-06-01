#!/usr/bin/env node

const fs = require("fs");
const path = require("path");
const { checkApis, renderMarkdownReport } = require("./lib");

const DEFAULT_WEBSITE_URL = "https://www.tken.shop/register?next=%2Fconsole%2Ftoken";

async function main(argv) {
  const args = parseArgs(argv);

  if (args.help || !args.input) {
    printHelp();
    return args.help ? 0 : 1;
  }

  const inputPath = path.resolve(args.input);
  const apis = JSON.parse(fs.readFileSync(inputPath, "utf8"));

  if (!Array.isArray(apis)) {
    throw new Error("Input file must be a JSON array.");
  }

  const timeoutMs = Number(args.timeout || 8000);
  const results = await checkApis(apis, { timeoutMs });
  const report = renderMarkdownReport(results, {
    sourceFile: inputPath,
    websiteUrl: args.website || DEFAULT_WEBSITE_URL
  });

  if (args.out) {
    fs.writeFileSync(path.resolve(args.out), report, "utf8");
  } else {
    process.stdout.write(report);
  }

  return results.some((result) => !result.ok) ? 2 : 0;
}

function parseArgs(argv) {
  const parsed = {};

  for (let index = 0; index < argv.length; index += 1) {
    const value = argv[index];

    if (value === "--help" || value === "-h") {
      parsed.help = true;
    } else if (value === "--out") {
      parsed.out = argv[++index];
    } else if (value === "--timeout") {
      parsed.timeout = argv[++index];
    } else if (value === "--website") {
      parsed.website = argv[++index];
    } else if (!parsed.input) {
      parsed.input = value;
    } else {
      throw new Error(`Unknown argument: ${value}`);
    }
  }

  return parsed;
}

function printHelp() {
  process.stdout.write(`API Health Checker

Usage:
  node src/cli.js <apis.json> [--out report.md] [--timeout 8000] [--website https://example.com]

Input:
  A JSON array of API definitions with name, url, expectedStatus, and tags.

`);
}

main(process.argv.slice(2))
  .then((code) => {
    process.exitCode = code;
  })
  .catch((error) => {
    process.stderr.write(`${error.message}\n`);
    process.exitCode = 1;
  });
