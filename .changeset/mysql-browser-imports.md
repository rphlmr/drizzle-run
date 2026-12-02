---
"@drizzle-run/runtime": patch
---

Reduce MySQL startup latency in browsers by bundling the startup imports, downloading the engine data and initial data directory in parallel, and starting the database worker while QuickJS prepares the project schema.
