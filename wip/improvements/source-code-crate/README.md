# Bloxd Source Code — experimental Mythical Crate checks

This partial MIT-licensed derivative of `mythcal-crate.js` from [hackrband/Bloxd-Source-Code](../../github-repositories/hackrband/Bloxd-Source-Code/) at `2142a3a5d59798fe62d38b5cfe5f28a1e77a801e` leaves all original scripts untouched.

A mock reproduces the original reporting and broadcasting a reward even when `giveItem` returns zero. The variant validates positive key-stack counts, rechecks source stacks before removal, preserves attributes on a partially consumed stack, and warns instead of claiming success when removal throws or the documented returned reward count is not one. Six focused VM tests run with `node --test scripts/test-source-code-crate.cjs`.

**Not transactional:** keys can be partially removed, a write can silently fail or mutate before throwing, an item grant can succeed before throwing, and another action can change inventory after preflight. Warnings require owner reconciliation; there is no automatic refund or exactly-once guarantee. The return value and `setItemSlot` attribute behavior require live verification. Do not use for valuable items without backups and a tested recovery policy. Other imported scripts remain unreviewed; in particular `admin_pass.js` is an item purchase/teleport example, not established authentication, and has hard-coded coordinates. No live Bloxd test was performed.
