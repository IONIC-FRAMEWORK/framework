import type { CommandDefinition, CliCommandName } from "./types.js";
import { CliError } from "./errors.js";

export class CommandRegistry {
  private readonly commands = new Map<CliCommandName, CommandDefinition>();

  register(command: CommandDefinition): void {
    if (this.commands.has(command.name)) {
      throw new CliError(`Duplicate command registration: ${command.name}`, {
        code: "IONIC_CLI_DUP",
        exitCode: 2,
      });
    }
    this.commands.set(command.name, command);
  }

  get(name: CliCommandName): CommandDefinition | undefined {
    return this.commands.get(name);
  }

  list(): readonly CommandDefinition[] {
    return [...this.commands.values()].sort((a, b) =>
      a.name.localeCompare(b.name),
    );
  }

  has(name: string): boolean {
    return this.commands.has(name as CliCommandName);
  }
}

export function createRegistry(
  commands: readonly CommandDefinition[],
): CommandRegistry {
  const registry = new CommandRegistry();
  for (const command of commands) {
    registry.register(command);
  }
  return registry;
}
