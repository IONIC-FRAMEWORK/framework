# Examples — @ionicfw/shared

```ts
import { ok, err, isOk, createDiagnostic, notImplemented } from "@ionicfw/shared";

const found = ok({ id: "1" });
const missing = err(new Error("not found"));

if (isOk(found)) {
  console.log(found.value.id);
}

const diagnostic = createDiagnostic({
  code: "IONIC001",
  message: "Route file must export a default component",
  hint: "Add `export default function Page() { ... }`",
  file: "app/index.tsx",
  fixes: [{ title: "Add default export", fixId: "add-default-export" }],
});

// Phase-gated stubs:
notImplemented("file-based routing", "Phase 6");
```
