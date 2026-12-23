# Bloxd GitHub repository collection

This is a **partial collection**, not every Bloxd repository and not a Bloxdhub Workshop mirror. Sources are untrusted community material, not verified Bloxd-compatible code. Do not execute them or installers without inspection. No imported repository has been tested in Bloxd in this session.

- [Browse all imported projects by creator](PROJECTS.md): direct links to snapshots, recorded scope, licenses, and reviews.
- [Import manifest](imports.json): 57 pinned GitHub repositories, their source URLs, licenses and import scope. Each imported directory retains its upstream license. Fifty-three contain the tracked tree. BloxdStudio excludes installer files, Tridentify/animation-editor excludes fonts and images pending asset-rights review, kentaki65/WorldGenerator excludes the generated output.js, and Souls-equal/Silkbound excludes texture-pack assets and archives pending rights review. See the manifest for exact scopes. Imports are snapshots, not Git submodules, and will not update automatically.
- [Search inventory](inventory.json): 1,410 public repositories found on 2026-12-19 by searching for `bloxd` **in the repository name**, including forks, partitioned by creation year. All recorded partitions returned complete results according to GitHub. The inventory is metadata, not downloaded source, a quality audit, or a comprehensive list: it misses repositories whose names don't contain the term, private/deleted repositories, and anything GitHub search failed to index. It may include unrelated projects. `owcer/simple-utils`, included in the imports, illustrates why a name-only search is incomplete.
- [Souls-equal / K4miNoK4mi assessment](souls-equal-review.md): games, tools, shaders, test results and licensing limitations.
- [Requested creator candidates](requested-creators.md): candidate account matches, unresolved names, and links to their public-repository inventory.
- [First-pass review of all 45 imports](review-2026-12-19.md): repository-by-repository triage and test limits.
- [Deeper callback and scheduler review](deeper-review-2026-12-19.md): focused reviews and reproducible mock tests.
- [Detailed quality notes](quality-notes.md): selected findings and mock tests. An empty placeholder was removed; see the manifest removal record.

Regenerate the metadata snapshot with `python3 scripts/inventory_github.py` using authenticated `gh`; failures and GitHub search limits are recorded per partition. Verify licenses and file-level attribution before redistributing more content; GitHub license metadata is not a substitute for checking a repository's files and third-party assets. GitHub-reported size is a repository estimate, not the size of an archive.

- [Local improvements](../improvements/README.md): selectively corrected variants, with original imports preserved and remaining limitations documented.
