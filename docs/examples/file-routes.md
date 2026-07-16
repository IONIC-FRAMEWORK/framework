# Example: File routes

```ts
import { createFileRouter, createMemoryHistory } from "@ionicfw/router";

const router = createFileRouter({
  files: [
    "page.tsx",
    "about.tsx",
    "dashboard/users.tsx",
    "users/[id].tsx",
  ],
  history: createMemoryHistory("/"),
});

await router.push("/users/42");
console.log(router.params()); // { id: "42" }
```

Tree → URLs: [File-based routing](../concepts/file-based-routing.md)
