# IonicIR JSON Schema

This directory will hold the machine-readable **IonicIR v1** JSON Schema used by:

- TypeScript `serialize` / validate stages  
- Rust compiler interop  
- Contract tests  

Phase 1–2: schema files are not required yet; architecture lock is documented in [../../docs/architecture/compiler-ir.md](../../docs/architecture/compiler-ir.md) and [../../docs/architecture/MASTER.md](../../docs/architecture/MASTER.md).

When Phase 3 starts, add `ionic-ir.v1.json` here and wire contract tests to it.
