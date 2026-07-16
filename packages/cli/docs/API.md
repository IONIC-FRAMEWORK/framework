# API Reference — @ionicfw/cli

## Entry

| Export | Description |
|---|---|
| `runCli({ argv?, cwd?, registry })` | Run the CLI pipeline; returns `CliResult` |
| `createDefaultRegistry()` | Built-in commands registry |
| `createRegistry(commands)` | Custom registry |
| `parseArgv(argv)` | Parse CLI arguments |
| `getCliHelp(registry?)` | Help text |
| `loadConfig(cwd)` | Load `ionic.config.json` + defaults |
| `createLogger(options?)` | Structured logger |
| `CliError` | Typed CLI failure |

## Types

- `CliCommandName`, `CliContext`, `CliResult`, `CommandDefinition`
- `IonicConfig`, `GlobalFlags`, `IonicPlugin`, `HookName`

## Exit codes

| Code | Meaning |
|---|---|
| 0 | Success |
| 1 | Operational / user error |
| 2 | Unexpected internal failure |

## Binary

```bash
ionic <command> [options]
```
