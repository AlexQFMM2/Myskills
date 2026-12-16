# Myskills

Personal, reusable Codex skills for product design, implementation, code review, container releases, and interactive fiction.

See the [release log](docs/releaseLog.md) for changes published to GitHub.

## Skills

- [store-game](store-game/SKILL.md) hosts short Chinese interactive stories in chat. Give it a premise, then choose left or right as four story-specific variables shape the ending. Try `$store-game 来一局荒岛求生，直接开始。`
- [maintainable-ui-engineering](maintainable-ui-engineering/SKILL.md) covers component ownership, scoped styles, design tokens, and [desktop and mobile overlay interactions](maintainable-ui-engineering/references/overlay-interactions.md).
- `reference-ui-reconstruction`: evidence-based screenshot and design reconstruction.
- [admin-ui-usability](admin-ui-usability/SKILL.md) covers operational tables, image galleries, business forms, account linking, and state-dependent actions.
- [application-error-handling](application-error-handling/SKILL.md) connects readable API errors to desktop and mobile notification cards with safe, copyable diagnostics.
- `kiss-solution-design`: simplest complete solution design without dropping necessary safeguards.
- `ai-code-review`: evidence-based code and PR reviews with explicit scope, verified findings, impact-based priorities, and separate open questions and optional suggestions.
- [requirements-kickoff](requirements-kickoff/SKILL.md): project kickoff from a single user-designated authoritative requirements document, with source-linked features, business flows, acceptance outcomes and open decisions.
- `plan-governance`: external project plans and task test materials, construction-ready implementation batches, frozen specifications, progress ledgers and per-agent handoffs tracked under repository docs.
- `docker-release-safety`: disk-space gates before container builds/releases, verified local-image reuse, and scoped artifact retention with executable helpers.
- `git-release-discipline`: a solo owner's agent workflow with one workspace/environment, versioned handoffs and reviewed feature/fix merges into `release`, the only production deployment source.
- [api-surface-crud](api-surface-crud/SKILL.md) defines separate user, admin and secret API contracts and includes a single-file Xstack CRUD generator. Follow the [project integration guide](docs/handoffs/api-surface-crud/README.md) to configure a table, generate its API and register it in your project.

### Git Release Discipline: one workspace, separate tasks

Use [git-release-discipline](git-release-discipline/SKILL.md) for one project owned by one person working with their agent team. Keep one local directory and development environment, switch task branches in place, and coordinate agent phases around the active branch. The coordinating agent saves and hands off progress before switching to a production-compatible hotfix branch, then brings the repair back into continuing development. Do not automatically create worktrees, clones or per-agent environments.

At a task switch, commit the unfinished work together with the acting agent's `docs/handoffs/<task-id>/<agent-name>.md` on the task branch, push the checkpoint when authorized, and verify its remote record. The handoff describes actual progress, checks, blockers and the next action; it follows the branch and is read again after switching back. External plan/test materials persist across switches and must be matched to the task and revision before reuse. A completed agent round does not imply a completed feature.

The sole production source is the branch named `release`: task branch → review and corrections → merge into `release` → verify → deploy. Other branches may push checkpoints and run checks but cannot deploy, including urgent fixes. Tags identify verified release versions without bypassing this path; rollback reuses a verified prior release through the same entrypoint.

The skill separates local commits, remote backup, fresh upstream synchronization, code review, business eligibility and deployment. Review can be a sequential agent phase in the same directory, with honestly labeled self-review when no independent reviewer is available and project rules permit it; a corporate PR/approval structure is not required. Releases require committed, remotely recorded source and verification of the chosen commit/artifact. Existing controls must be checked for conflicting deploy triggers; the skill does not configure controls or authorize external actions by itself.

### Docker Release Safety: resource gates

Use [docker-release-safety](docker-release-safety/SKILL.md) before Docker builds, pulls, exports and deployments, or when investigating Docker disk pressure. Its Python helper checks the actual allocation filesystems, enforces a 20 GiB reserve plus estimated additional peak usage, fingerprints stable build inputs, finds matching local images, and previews or applies explicitly scoped image retention. Required recovery/build-source images and all container references remain protected; cache and temporary-file handling have separate ownership rules.

The skill includes a [runbook](docker-release-safety/references/runbook.md) and isolated regression tests. Integrate the helper's exit code into release entrypoints to enforce blocking; installing a skill alone does not intercept shell commands. Plan Governance references this capability for applicable release work without duplicating its policy.

### AI Code Review: implementation evidence

Use `ai-code-review` to review a PR, commit, staged/working changes, or a specified existing module. It follows the affected behavior across callers and dependencies, checks suspected defects against counterevidence, and reports precise locations, triggers, consequences, and repair directions. It accepts either a focused reproduction or a complete static argument; uncertain concerns and optional design improvements stay separate from confirmed defects.

The skill works independently. When relevant skills are available, KISS supplies design criteria, the UI skills supply their specialist criteria, and Plan Governance supplies the accepted scope and verification gates. AI Code Review owns the review evidence and findings; it does not rewrite plans or replace required acceptance tests. Review-only requests leave the implementation intact, while already-authorized review-and-fix work can continue through repair and verification.

The compact core routes to scope/evidence, coverage, reporting, and a complete imported reference catalog from [awesome-skills/code-review-skill](https://github.com/awesome-skills/code-review-skill): 24 language/framework guides and 11 cross-cutting/process guides. Select only the sections relevant to the reviewed code; the catalog is not loaded wholesale. The local coverage checklist records checked, not applicable, and unverified areas with evidence.

The imported guides are pinned to a specific upstream revision, retain the MIT license, and have source/package hashes in `ai-code-review/references/upstream/manifest.json`. Each guide links back to our review rules and adaptation notes, which qualify known security, framework, testing, and performance overgeneralizations. The local evidence gate and priorities govern findings; upstream examples and severity labels are investigation aids. Review does not automatically execute upstream commands or use line-count scoring.

### Plan Governance: the general contractor

Clarify the requirements and inspect the existing system before construction begins. Integrate applicable specialist skills into a detailed implementation blueprint, then organize execution by work type rather than repeatedly building and testing each feature in isolation.

For new tasks, use one project container with the Git repository, external `plan/` and external task `test/` as siblings. Each agent maintains a tracked task handoff under the repository's `docs/handoffs/`. See [workspace layout and migration boundaries](plan-governance/references/workspace-layout.md). Existing projects/tasks are not automatically moved or untracked. Versioned regression/CI tests remain with application code; the external test directory contains task workbench materials and raw evidence.

- **`README.md` — project overview:** goals, scope, architecture, key decisions, and acceptance principles.
- **`tasks.md` — construction blueprint:** Part I defines complete business requirements; Part II designs the database, API, API verification, UI, and automated UI verification batches across those requirements. Specify actual files, interfaces, processing steps, and role-based test scenarios with explicit assertions—not just objectives or file lists.
- **`taskList.md` — manager-facing progress:** one progress unit per production batch, showing its deliverable, status, remaining work, blockers, and evidence references.
- **`docs/handoffs/<task-id>/<agent-name>.md` — agent continuity inside Git:** each agent owns its task history, concise recovery context, checks, issues and next action; handoffs are committed/pushed with their task branch.

Resolve consequential design questions during planning. A full implementation plan is not ready if interfaces, data rules, routes, or test expectations are deferred to a future design batch. Once finalized, `README.md` and `tasks.md` stay frozen unless the user explicitly requests replanning; execution updates the progress ledger and handoff instead.

Database and API work is coordinated before broad UI implementation, with dependency-aware verification at batch gates and UI automation enabled by default. Applicable specialist skills supply solution simplicity, component/style boundaries, visual fidelity, and usable admin interactions. Planning does not itself authorize implementation, parallel agents, database changes, deployment, commits, or pushes.

## Installation

Each top-level skill directory is independently installable. To install from GitHub, ask Codex to use `skill-installer` with repository `AlexQFMM2/Myskills` and the desired directory paths. Installed skills become available on the next turn.

The repository copy is the source of truth. Keep credentials, private endpoints, customer data, and project-specific environment values out of every skill.
