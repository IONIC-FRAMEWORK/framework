# Plugin system

Framework-wide extension model. AI providers, deploy adapters, auth providers, and middleware share one discovery and hook mechanism.

## Goals

- Swap OpenAI / Anthropic / Gemini / local models without core changes  
- Add deploy targets and auth providers without forking the framework  
- Keep a single mental model: `IonicPlugin` + named hooks  

## Core contracts (conceptual)

Types belong in `@ionicfw/shared` when implemented. Documented here for architecture lock.

```ts
type HookName =
  | "cli:before"
  | "cli:after"
  | "build:before"
  | "build:after"
  | "server:middleware"
  | "auth:providers"
  | "deploy:targets"
  | "ai:providers"

interface PluginApi {
  on(hook: HookName, handler: (...args: never[]) => unknown): void
  log(message: string): void
  /** Config snapshot for this process */
  readonly config: IonicConfig
}

interface IonicPlugin {
  name: string
  setup(api: PluginApi): void
}
```

Specialized interfaces **extend** this model rather than creating parallel registries:

| Specialization | Hook | Payload |
|---|---|---|
| `AiProvider` | `ai:providers` | register provider instance |
| `DeployAdapter` | `deploy:targets` | register target name + adapter |
| Auth provider factory | `auth:providers` | register OAuth/email strategies |
| Middleware | `server:middleware` | push Middleware into chain |

## Discovery order

1. **Built-ins** shipped with `@ionicfw/cli` / `@ionicfw/server`  
2. **`ionic.config.ts`** → `plugins: IonicPlugin[]` (or resolvable module specifiers)  
3. **`package.json`** field `"ionicfw.plugins": ["./plugins/my-plugin.js"]`  

Later entries can override earlier ones only when names collide **and** the plugin opts into `override: true` (future flag). Default: duplicate names → diagnostic error.

## Host responsibilities

| Host | Hooks executed |
|---|---|
| CLI | `cli:*`, `build:*`, `ai:providers`, `deploy:targets` (for deploy command) |
| Server | `server:middleware`, `auth:providers` |

Hosts create a `PluginApi`, call `setup`, and invoke hooks at lifecycle points described in [cli-lifecycle.md](./cli-lifecycle.md) and [runtime-lifecycle.md](./runtime-lifecycle.md).

## Security constraints for plugins

- Plugins run in-process with the CLI/server — treat third-party plugins as trusted code  
- AI plugins must honor the **file allowlist** for read/write (see [security.md](./security.md))  
- Deploy plugins must not print secret values  

## Non-goals

- Sandboxed third-party plugin VM in Phase 2–11  
- Hot-swapping plugins without process restart  

Related: [ai-providers.md](./ai-providers.md), [cli-lifecycle.md](./cli-lifecycle.md), [MASTER.md](./MASTER.md).
