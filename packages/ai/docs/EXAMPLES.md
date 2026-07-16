# Examples — @ionicfw/ai

```ts
import { createAiClient, defineAiProvider } from '@ionicfw/ai'
const provider = defineAiProvider({ name: 'local', generate: async () => ({ text: '', provider: 'local', model: 'local' }) })
const ai = createAiClient({ provider })
```

Full working examples ship when Phase 11 is complete.
