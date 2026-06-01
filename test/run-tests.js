const assert = require("assert");
const { checkApis, renderMarkdownReport } = require("../src/lib");

async function run() {
  const originalFetch = global.fetch;

  global.fetch = async () => ({
    status: 200,
    headers: {
      get(name) {
        return name === "content-type" ? "application/json" : "";
      }
    }
  });

  try {
    const results = await checkApis([
      {
        name: "Example",
        url: "https://example.com",
        expectedStatus: 200
      }
    ]);

    assert.strictEqual(results.length, 1);
    assert.strictEqual(results[0].ok, true);
    assert.strictEqual(results[0].status, 200);

    const report = renderMarkdownReport(results, {
      sourceFile: "examples/apis.json",
      websiteUrl: "https://example.com"
    });

    assert(report.includes("# API Health Report"));
    assert(report.includes("1/1 checks passed"));
    assert(report.includes("https://example.com?utm_source=github"));
  } finally {
    global.fetch = originalFetch;
  }
}

run()
  .then(() => {
    console.log("Tests passed.");
  })
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
