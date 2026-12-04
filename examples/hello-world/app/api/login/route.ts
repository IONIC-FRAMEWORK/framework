import { login } from "../../_auth.js";

const json = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

export async function POST({ request }: { request: Request }) {
  const input = (await request.json().catch(() => null)) as {
    username?: unknown;
    password?: unknown;
  } | null;
  const token = await login(input?.username, input?.password);
  return token
    ? json({ accessToken: token, tokenType: "Bearer" }, 200)
    : json({ error: "invalid credentials" }, 401);
}
