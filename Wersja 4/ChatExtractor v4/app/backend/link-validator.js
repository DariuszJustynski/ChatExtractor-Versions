// app/backend/link-validator.js
const { listAllFiles, readFile } = require("./file-system");

function extractApiRoutes(js) {
  const routeRegex = /router\.(get|post|put|delete)\(["'`](.+?)["'`]/g;
  const routes = [];
  let m;
  while ((m = routeRegex.exec(js))) {
    routes.push({ method: m[1], path: m[2] });
  }
  return routes;
}

function validateApiAgainstDocumentation(plan, documentation) {
  const files = listAllFiles();
  const routes = [];

  for (const f of files) {
    if (!f.includes("routes") || !f.endsWith(".js")) continue;

    const content = readFile(f);
    routes.push(...extractApiRoutes(content));
  }

  // bardzo prosty walidator -> rozszerzymy w v5
  return {
    extractedRoutes: routes,
    documentationSummaryHash: documentation.length,
  };
}

module.exports = {
  validateApiAgainstDocumentation,
};
