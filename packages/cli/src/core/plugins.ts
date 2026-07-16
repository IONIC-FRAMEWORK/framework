import type {
  HookHandler,
  HookName,
  HookPayload,
  IonicConfig,
  IonicPlugin,
  PluginApi,
} from "./types.js";
import type { Logger } from "../logging/logger.js";

/**
 * Minimal plugin host for CLI lifecycle hooks.
 * Discovery: built-ins (none yet beyond registry) → config plugin specifiers (Phase 2+: dynamic import deferred safely).
 */
export class PluginHost {
  private readonly hooks = new Map<HookName, HookHandler[]>();
  private readonly plugins: IonicPlugin[] = [];

  constructor(
    private readonly cwd: string,
    private readonly config: IonicConfig,
    private readonly logger: Logger,
  ) {}

  register(plugin: IonicPlugin): void {
    this.plugins.push(plugin);
  }

  async setupAll(): Promise<void> {
    for (const plugin of this.plugins) {
      const api = this.createApi();
      await plugin.setup(api);
      this.logger.debug(`Plugin ready: ${plugin.name}`);
    }
  }

  async emit(hook: HookName, payload: HookPayload): Promise<void> {
    const handlers = this.hooks.get(hook) ?? [];
    for (const handler of handlers) {
      await handler(payload);
    }
  }

  private createApi(): PluginApi {
    return {
      config: this.config,
      cwd: this.cwd,
      log: (message: string) => this.logger.info(message),
      on: (hook: HookName, handler: HookHandler) => {
        const list = this.hooks.get(hook) ?? [];
        list.push(handler);
        this.hooks.set(hook, list);
      },
    };
  }
}

/** Built-in no-op placeholder proving extensibility without side effects */
export function createCorePlugin(): IonicPlugin {
  return {
    name: "@ionicfw/cli-core",
    setup(api) {
      api.on("cli:before", async () => {
        /* extension point */
      });
      api.on("cli:after", async () => {
        /* extension point */
      });
    },
  };
}
