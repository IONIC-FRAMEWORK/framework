# Zero configuration

IONIC prefers **conventions** over config files.

## Defaults

- Routes from `app/`
- Signals + custom JSX runtime
- Session cookies as default auth strategy (when auth engine ships)
- SQLite as default DB provider name (scaffold)

## Optional config

```ts
// ionic.config.ts (conceptual)
export default {
  // plugins, ai providers, deploy targets…
};
```

Validated against shared `IonicConfig` types — no Zod runtime dependency ([architecture/conventions.md](../architecture/conventions.md)).

## Best practice

Add config only when defaults block you. Keep secrets in `.env`, never in config committed to git.

## Next

→ [Signals](./signals.md) · [Configuration guide](../guides/configuration.md)
