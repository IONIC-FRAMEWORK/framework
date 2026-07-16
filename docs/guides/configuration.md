# Guide: Configuration

## Zero config first

Most apps need no config file. See [Zero configuration](../concepts/zero-config.md).

## Optional `ionic.config.ts`

Holds plugins, non-default ports, AI/deploy registrations — shapes live in `@ionicfw/shared` when published.

## Environment

| Variable (examples) | Use |
|---------------------|-----|
| `DATABASE_URL` | Future DB |
| `AUTH_SECRET` | Future auth |
| `OPENAI_API_KEY` | AI provider (env *name* in config) |
| `IONIC_COMPILER` | `ts` \| `rust` (compiler swap) |

Never commit `.env`. Use `.env.example` for documentation only.

## Best practices

- Prefer conventions (`app/` layout) over flags
- Document every custom env in your app README

## Next

→ [Architecture conventions](../architecture/conventions.md)
