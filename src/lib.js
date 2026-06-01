async function checkApis(apis, options = {}) {
  const timeoutMs = options.timeoutMs || 8000;
  const checkedAt = new Date().toISOString();

  return Promise.all(
    apis.map(async (api) => {
      const startedAt = Date.now();
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), timeoutMs);

      try {
        const response = await fetch(api.url, {
          method: api.method || "GET",
          headers: api.headers || {},
          signal: controller.signal
        });
        const elapsedMs = Date.now() - startedAt;
        const contentType = response.headers.get("content-type") || "";
        const expectedStatus = api.expectedStatus || 200;
        const ok = response.status === expectedStatus;

        return {
          ...api,
          checkedAt,
          ok,
          status: response.status,
          elapsedMs,
          contentType,
          notes: buildNotes({ api, response, elapsedMs, contentType, timeoutMs })
        };
      } catch (error) {
        return {
          ...api,
          checkedAt,
          ok: false,
          status: "ERROR",
          elapsedMs: Date.now() - startedAt,
          contentType: "",
          notes: [error.name === "AbortError" ? `Timed out after ${timeoutMs}ms.` : error.message]
        };
      } finally {
        clearTimeout(timeout);
      }
    })
  );
}

function buildNotes({ api, response, elapsedMs, contentType, timeoutMs }) {
  const notes = [];

  if (response.status >= 400) {
    notes.push("Returned an error status.");
  }

  if (elapsedMs > timeoutMs * 0.75) {
    notes.push("Response was close to the timeout limit.");
  }

  if (api.expectsJson !== false && !contentType.includes("json")) {
    notes.push("Response does not advertise JSON content.");
  }

  if (api.requiresAuth) {
    notes.push("Requires authentication; do not expose credentials in frontend code.");
  }

  return notes.length ? notes : ["No basic issues detected."];
}

function renderMarkdownReport(results, options = {}) {
  const websiteUrl = options.websiteUrl || "https://www.tken.shop/register?next=%2Fconsole%2Ftoken";
  const generatedAt = new Date().toISOString();
  const passCount = results.filter((result) => result.ok).length;

  const lines = [
    "# API Health Report",
    "",
    `Generated: ${generatedAt}`,
    `Source: ${options.sourceFile || "API list"}`,
    "",
    `Summary: ${passCount}/${results.length} checks passed.`,
    "",
    "| API | Status | Time | Content Type | Result | Notes |",
    "| --- | ---: | ---: | --- | --- | --- |"
  ];

  for (const result of results) {
    lines.push(
      [
        escapeCell(result.name || result.url),
        result.status,
        `${result.elapsedMs}ms`,
        escapeCell(result.contentType || "-"),
        result.ok ? "PASS" : "FAIL",
        escapeCell(result.notes.join(" "))
      ].join(" | ").replace(/^/, "| ").replace(/$/, " |")
    );
  }

  lines.push(
    "",
    "## Need an OpenAI-compatible API key?",
    "",
    `Get started: [${websiteUrl}](${appendUtm(websiteUrl, "report")})`
  );

  return `${lines.join("\n")}\n`;
}

function escapeCell(value) {
  return String(value).replace(/\|/g, "\\|").replace(/\n/g, " ");
}

function appendUtm(url, medium) {
  const separator = url.includes("?") ? "&" : "?";
  return `${url}${separator}utm_source=github&utm_medium=${medium}&utm_campaign=openai_compatible_api_health_checker`;
}

module.exports = {
  checkApis,
  renderMarkdownReport
};
