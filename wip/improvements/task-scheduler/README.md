# Task Scheduler — partial queue review

MIT derivative of [timofeycacti/Bloxd-Task-Scheduler](../../github-repositories/timofeycacti/Bloxd-Task-Scheduler/) at `8909598da6378452d0e720df357b3b187dc26ab3`. Upstream remains unchanged.

The variant fixes the original one-shot fall-through, removes automatic example tasks, rejects malformed callbacks and loop counts, caps submissions through its methods at 10,000 queued entries, isolates ordinary callback errors, and resets the tick counter when invalid or at the safe-integer limit. Seven mock tests run via `node --test scripts/test-task-scheduler.cjs`; the combined improvements suite also tests one-shot/loop behavior.

This is not a durable or real-time scheduler. It still installs global `tick`, `csch` and `Schedules`; merge callbacks manually. External code can directly mutate the queue or `csch`, bypassing guards; `millis` now resets if invalid or at the safe-integer limit. The cap does not bound work inside a callback. Jobs are removed before execution, can be lost on interruption/reload, have no cancellation and can partially mutate state before throwing. Native interruption semantics, tick timing and live Bloxd behavior are unverified.
