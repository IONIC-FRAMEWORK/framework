# Best Practices — @ionicfw/cli

1. Prefer `runCli` over spawning processes in tests — pass a temp `cwd` and `argv`.
2. Emit `Diagnostic` objects instead of throwing for expected user errors.
3. Keep command modules focused; put shared IO helpers next to the command.
4. Never log secret values — doctor only reports presence.
5. Use `--yes` in CI to skip prompts.
6. Do not import `@ionicfw/compiler` / `runtime` until those packages expose stable orchestration APIs.
