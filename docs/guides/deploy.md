# Deployment

Status: **Docker and VPS (systemd) generators implemented.** Railway, Coolify, Cloudflare, Vercel and Netlify are planned.

```bash
ionic build
ionic deploy --target docker     # writes Dockerfile + .dockerignore
docker build -t my-app . && docker run -p 3000:3000 my-app

ionic deploy --target vps        # writes deploy/<name>.service (systemd, hardened)
```

Existing files are never overwritten unless you pass `--force`. Nothing is uploaded anywhere: the command only writes files. The production server is `node .ionic/dist/server.mjs`; configure it with `PORT` and `HOST` (default `0.0.0.0` in builds). Put secrets in environment variables, never in the image or repo.

Note: the generated Dockerfile runs `pnpm install --prod`, so `@ionicfw/*` packages must be installable from the npm registry (they are not published yet — until then, build the image from a workspace layout).
