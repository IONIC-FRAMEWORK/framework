import type { CommandRegistry } from "../core/registry.js";

export function getCliHelp(registry?: CommandRegistry): string {
  const lines = [
    "IONIC Framework CLI",
    "",
    "Usage: ionic <command> [options]",
    "",
    "Commands:",
  ];

  const commands = registry?.list() ?? [];
  if (commands.length === 0) {
    lines.push(
      "  create    Scaffold a new project",
      "  install   Install project dependencies",
      "  dev       Start the development server",
      "  build     Build for production",
      "  test      Run tests",
      "  lint      Lint the project",
      "  deploy    Deploy to a target",
      "  doctor    Diagnose environment issues",
      "  upgrade   Upgrade framework packages",
      "  benchmark Run framework performance benchmarks",
    );
  } else {
    const width = Math.max(...commands.map((c) => c.name.length));
    for (const command of commands) {
      if (command.name === "help") continue;
      lines.push(`  ${command.name.padEnd(width)}  ${command.description}`);
    }
  }

  lines.push(
    "",
    "Options:",
    "  -h, --help       Show help",
    "  -v, --version    Show version",
    "  --cwd <path>     Working directory",
    "  --verbose        Debug logging",
    "  -y, --yes        Skip interactive prompts",
    "  -q, --quiet      Errors only",
    "",
    "Exit codes: 0 success | 1 user/operational error | 2 unexpected failure",
  );

  return lines.join("\n");
}
