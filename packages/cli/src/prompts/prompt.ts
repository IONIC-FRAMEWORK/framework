import * as readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

export interface PromptOptions {
  /** Non-interactive: skip prompts and use defaults / provided values */
  readonly yes?: boolean;
}

function createRl(): readline.Interface {
  return readline.createInterface({ input, output });
}

export async function confirm(
  message: string,
  defaultValue = true,
  options: PromptOptions = {},
): Promise<boolean> {
  if (options.yes) return true;
  if (!input.isTTY || !output.isTTY) return defaultValue;

  const rl = createRl();
  try {
    const suffix = defaultValue ? "Y/n" : "y/N";
    const answer = (await rl.question(`${message} (${suffix}) `)).trim().toLowerCase();
    if (answer === "") return defaultValue;
    return answer === "y" || answer === "yes";
  } finally {
    rl.close();
  }
}

export async function text(
  message: string,
  defaultValue = "",
  options: PromptOptions = {},
): Promise<string> {
  if (options.yes && defaultValue !== "") return defaultValue;
  if (!input.isTTY || !output.isTTY) return defaultValue;

  const rl = createRl();
  try {
    const suffix = defaultValue ? ` (${defaultValue})` : "";
    const answer = (await rl.question(`${message}${suffix}: `)).trim();
    return answer === "" ? defaultValue : answer;
  } finally {
    rl.close();
  }
}

export async function select<T extends string>(
  message: string,
  choices: readonly { value: T; label: string }[],
  options: PromptOptions & { defaultValue?: T } = {},
): Promise<T> {
  const fallback =
    options.defaultValue ?? choices[0]?.value ?? ("" as T);

  if (options.yes) return fallback;
  if (!input.isTTY || !output.isTTY) return fallback;
  if (choices.length === 0) return fallback;

  const rl = createRl();
  try {
    output.write(`${message}\n`);
    choices.forEach((choice, index) => {
      output.write(`  ${index + 1}) ${choice.label}\n`);
    });
    const answer = (await rl.question("Choice: ")).trim();
    const asNumber = Number.parseInt(answer, 10);
    if (!Number.isNaN(asNumber) && asNumber >= 1 && asNumber <= choices.length) {
      return choices[asNumber - 1]!.value;
    }
    const byValue = choices.find((c) => c.value === answer || c.label === answer);
    return byValue?.value ?? fallback;
  } finally {
    rl.close();
  }
}
