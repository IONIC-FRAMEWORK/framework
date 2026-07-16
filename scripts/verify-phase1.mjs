/**
 * Phase 1 gate checks: package docs + allowed dependency graph.
 * Run: node scripts/verify-phase1.mjs
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const packagesDir = join(root, "packages");

/** @type {Record<string, string[]>} */
const allowedDeps = {
  shared: [],
  signals: [],
  compiler: ["@ionicfw/shared"],
  runtime: ["@ionicfw/signals", "@ionicfw/shared"],
  router: ["@ionicfw/runtime", "@ionicfw/shared"],
  server: ["@ionicfw/router", "@ionicfw/runtime", "@ionicfw/shared"],
  database: ["@ionicfw/shared"],
  auth: ["@ionicfw/server", "@ionicfw/shared"],
  deploy: ["@ionicfw/shared"],
  ai: ["@ionicfw/shared"],
  cli: ["@ionicfw/shared"],
  devtools: ["@ionicfw/runtime", "@ionicfw/shared"],
  ui: ["@ionicfw/signals", "@ionicfw/runtime", "@ionicfw/shared"],
};

const requiredDocs = [
  "README.md",
  "docs/ARCHITECTURE.md",
  "docs/API.md",
  "docs/EXAMPLES.md",
  "docs/BEST_PRACTICES.md",
];

const errors = [];

for (const name of readdirSync(packagesDir)) {
  const pkgDir = join(packagesDir, name);
  const pkgJsonPath = join(pkgDir, "package.json");
  if (!existsSync(pkgJsonPath)) continue;

  for (const doc of requiredDocs) {
    if (!existsSync(join(pkgDir, doc))) {
      errors.push(`Missing ${doc} in packages/${name}`);
    }
  }

  const pkg = JSON.parse(readFileSync(pkgJsonPath, "utf8"));
  const deps = Object.keys(pkg.dependencies ?? {}).filter((d) =>
    d.startsWith("@ionicfw/"),
  );
  const allowed = allowedDeps[name];
  if (!allowed) {
    errors.push(`No allowlist entry for package "${name}"`);
    continue;
  }

  for (const dep of deps) {
    if (!allowed.includes(dep)) {
      errors.push(`packages/${name} has disallowed dependency ${dep}`);
    }
  }

  for (const dep of allowed) {
    if (!deps.includes(dep)) {
      errors.push(`packages/${name} missing expected dependency ${dep}`);
    }
  }

  // Boundary: signals & shared must have zero @ionicfw deps
  if ((name === "signals" || name === "shared") && deps.length > 0) {
    errors.push(`packages/${name} must have zero @ionicfw dependencies`);
  }

  // Boundary: compiler must not depend on runtime
  if (name === "compiler" && deps.includes("@ionicfw/runtime")) {
    errors.push("compiler must not depend on runtime");
  }
  if (name === "runtime" && deps.includes("@ionicfw/compiler")) {
    errors.push("runtime must not depend on compiler");
  }
}

const archDocs = [
  "docs/architecture/overview.md",
  "docs/architecture/packages.md",
  "docs/architecture/compiler-ir.md",
  "docs/architecture/reactivity.md",
  "docs/architecture/runtime.md",
  "docs/architecture/ai-providers.md",
  "docs/architecture/performance.md",
  "docs/architecture/conventions.md",
  "docs/roadmap.md",
  "docs/README.md",
  "docs/SITE.md",
  "docs/SEARCH.md",
  "docs/VERSIONING.md",
  "docs/getting-started.md",
  "docs/getting-started/index.md",
];

for (const file of archDocs) {
  if (!existsSync(join(root, file))) {
    errors.push(`Missing architecture doc: ${file}`);
  }
}

if (errors.length) {
  console.error("Phase 1 verification FAILED:\n");
  for (const e of errors) console.error(` - ${e}`);
  process.exit(1);
}

console.log("Phase 1 verification PASSED");
console.log(` - ${Object.keys(allowedDeps).length} packages dependency graph OK`);
console.log(` - docs present for all packages`);
console.log(` - framework architecture docs present`);
