---
"@drizzle-run/runtime": patch
"@drizzle-run/app": patch
---

Finish in-memory MySQL runs faster in the browser by releasing the database worker once its queued queries have completed. Start downloading and compiling the MySQL engine when Run is pressed and reuse the compiled module across workers and subsequent runs. Limit the MySQL shared memory reservation on iOS so small projects can start, and keep both guide actions visible on narrow screens.
