# Qaulium AI Product Requirements Document

Version: 2.0
Status: Founder Review Draft (Repository-Grounded)
Owner: Founder-Operator Office
Program: Langflow to Qaulium AI Transformation
Runtime Policy: Docker-only
Scope Constraint: No CI/CD implementation in product scope
Last Updated: 2026-04-01

---

## 1. Purpose

This PRD is the execution contract for transforming the current Langflow repository into Qaulium AI.

Unlike a generic product brief, this version is grounded in an actual repository audit of the local workspace and is optimized for immediate transformation work. It defines:

- what must be preserved from the current codebase
- what must be rebranded, refactored, or removed first
- what Phase 0 must deliver before major feature expansion
- how to protect runtime integrity while aggressively cleaning legacy scope

This document supersedes planning-only drafts and is intended to drive implementation sequencing.

---

## 2. Source of Truth and Constraint Lock

### 2.1 Hard Constraints

1. Product name is Qaulium AI.
2. Base project is the existing Langflow repository.
3. Existing useful foundations must be preserved where economical.
4. Runtime model is Docker-only for local and production-like operation.
5. CI/CD and pipeline automation are explicitly out of scope for the product program.
6. Cleanup is allowed and expected, but every removal must be classified and traceable.
7. Logbook must remain append-only.
8. Status must reflect actual implementation truth, not aspirational plans.

### 2.2 Source Material Note

The user request referenced a full Qaulium AI source vision document, but the complete text was not embedded in the conversation payload. Therefore this PRD is based on:

- explicit user constraints and directives
- existing PRD intent
- repository-level technical evidence from the code audit

Action: once the full source vision text is provided, this PRD must be reconciled in a non-destructive revision.

---

## 3. Repository Reality Snapshot

Audit Date: 2026-04-01
Repository Root: d:/Quanta/langflow

### 3.1 Monorepo Shape

- Python backend package family (`langflow`, `langflow-base`, `lfx`)
- React/TypeScript frontend (`src/frontend`)
- Extensive docs site (`docs` with Docusaurus)
- Multi-Docker build and compose surfaces (`docker`, `deploy`, `docker_example`)
- Legacy release/CI/cloud artifacts still present in tree history and docs references

### 3.2 Backend Reality

- FastAPI app entry and lifecycle are centered on Langflow naming
- Large API surface already exists (v1 and v2 routes)
- SQLModel/SQLAlchemy + Alembic data layer is in place
- Workflow execution and graph foundations are substantial and reusable

### 3.3 Frontend Reality

- Robust routing, auth pages, flow pages, admin/settings surfaces already exist
- State and data orchestration are production-grade enough to preserve
- Large branding debt is present in copy, constants, and route labels

### 3.4 Configuration and Environment Reality

Critical hotspot: `lfx` settings model currently enforces `LANGFLOW_` prefix contracts and Langflow defaults.

Examples confirmed in settings layer:

- `env_prefix = "LANGFLOW_"`
- `LANGFLOW_FEATURE_` prefix usage
- defaults referencing `langflow` app names, db names, and user-agent values

This is a high-risk migration area that must be handled with compatibility shims.

### 3.5 Qaulium Namespace Status

`qaulium` folders exist in parts of frontend/backend tree but are mostly placeholders and not feature-complete implementations.

Implication: no false assumption of existing Qaulium functionality.

---

## 4. Product Outcome Definition

Qaulium AI must become a coherent quantum/AI workflow platform built on top of the current runtime and orchestration strengths, not a cosmetic rename.

Success means:

1. Users experience one unified Qaulium identity.
2. Core Langflow technical strengths remain operational.
3. Deprecated legacy surfaces are removed or clearly quarantined.
4. Docker is the single supported runtime path.
5. Platform architecture is prepared for multi-module expansion.

---

## 5. Keep/Refactor/Remove Matrix (Program-Level)

### 5.1 Retain

- Backend API/service skeleton and lifecycle patterns
- Database service, models, migrations baseline
- Frontend shell, routing framework, state/query infrastructure
- Docker build know-how and compose baselines
- Testing frameworks and local quality tooling (non-CI usage)

### 5.2 Retain with Refactor

- All Langflow naming in runtime logs, app titles, and user-facing copy
- Route semantics and IA labels to align with Qaulium terminology
- Settings/env contracts with compatibility mode
- Docs architecture with rewritten branding and product taxonomy
- Packaging metadata and CLI naming strategy

### 5.3 Deprecate

- Legacy cloud deployment narratives that conflict with Docker-only policy
- Public-facing docs for unsupported deployment tracks
- Legacy ecosystem terms that do not map to Qaulium UX

### 5.4 Remove

- Product-facing CI/CD instructions and pipeline operational docs
- Non-essential release automation artifacts from active product docs
- stale contributor templates not aligned to the private founder-led program

---

## 6. Phase 0 (Rebrand and Cleanup First)

Phase 0 is mandatory and must finish before major new feature development.

### 6.1 Phase 0 Objectives

1. Establish canonical Qaulium naming and identity in code and docs.
2. Remove or quarantine non-scope surfaces (CI/CD and conflicting deployment guidance).
3. Preserve runtime behavior through compatibility strategies.
4. Produce a clean baseline branch for Phase 1 feature expansion.

### 6.2 Phase 0 Deliverables

1. Brand migration baseline committed.
2. Environment variable migration layer committed.
3. Documentation baseline aligned to Docker-only policy.
4. Cleanup manifest executed and logged.
5. Regression checks completed on Docker run path.

### 6.3 File-Level Rebrand Manifest (Priority Order)

#### Priority A (must change in Phase 0)

- `README.md`
- `pyproject.toml`
- `src/backend/base/langflow/main.py`
- `src/backend/base/langflow/__main__.py`
- `src/lfx/src/lfx/services/settings/base.py`
- `src/lfx/src/lfx/services/settings/auth.py`
- `src/frontend/src/App.tsx`
- `src/frontend/src/routes.tsx`
- `docs/docusaurus.config.js`

#### Priority B (change in same phase after runtime-safe layer exists)

- `src/frontend/src/flow_constants.tsx`
- `src/backend/base/langflow/api/*` user-visible descriptions
- `docs/docs/**` product naming and examples
- `docker/**/*.Dockerfile` labels and image naming conventions
- `deploy/README.md`

### 6.4 Environment Contract Migration Plan

To avoid breaking existing installations, implement dual-read support first:

1. Continue to accept `LANGFLOW_*` variables short-term.
2. Add `QAULIUM_*` aliases as primary.
3. Emit deprecation warnings when only legacy keys are used.
4. After transition window, remove legacy keys in a controlled major upgrade.

### 6.5 Cleanup Manifest for Out-of-Scope Surface

#### Remove from active product docs and onboarding

- CI/CD workflow instructions
- release automation walkthroughs
- cloud provider guides that bypass Docker-only policy

#### Keep but quarantine (if needed for archival reasons)

- legacy release scripts
- historical workflows
- old issue templates

Quarantine path recommendation:

- `archive/legacy-ci-cd/`
- `archive/legacy-release/`

If repository policy allows hard deletion, prefer deletion over archive for low-value artifacts.

### 6.6 Phase 0 Acceptance Criteria

1. No primary UI surface shows Langflow branding.
2. Local Docker run path succeeds using documented Qaulium instructions.
3. `QAULIUM_*` env vars work for core startup path.
4. Legacy env vars still function with warnings.
5. Product docs no longer instruct CI/CD automation as a user requirement.
6. Logbook includes immutable evidence of what was removed/refactored.

---

## 7. Information Architecture Target

### 7.1 Primary Product Areas

1. Workspace
2. Workflows
3. Models and Tools
4. Data and Assets
5. Experiments
6. Observability
7. Settings and Access
8. Admin

### 7.2 Routing Strategy

- Preserve existing route skeleton where practical
- Map old route names to new semantic labels
- add redirects/aliases to prevent immediate hard breaks

Example policy:

- existing `/flows` can map to Qaulium workflow terminology while maintaining compatibility endpoint aliases during transition.

---

## 8. Architecture Strategy

### 8.1 Near-Term

- Keep Langflow core modules operational.
- Introduce Qaulium domain layer without destabilizing old interfaces.
- Build adapters rather than rewrite entire subsystems in one pass.

### 8.2 Mid-Term

- Incrementally move domain semantics from Langflow namespace assumptions to Qaulium-native abstractions.
- Reduce legacy terminology at model/API boundary.
- tighten module boundaries between workflow engine, runtime services, and product modules.

### 8.3 Long-Term

- retire compatibility shims once usage telemetry and migration windows permit.
- formalize Qaulium package identity and distribution model.

---

## 9. Delivery Phases After Phase 0

### Phase 1: Identity-Safe Runtime Stabilization

- complete rebrand sweep
- finalize env compatibility layer
- lock Docker runbook
- establish baseline regression tests

### Phase 2: Core Product Baseline

- workflow and workspace UX normalization
- unified nav and design system pass
- API naming and response metadata normalization

### Phase 3: Domain Expansion

- add Qaulium-specific modules incrementally
- maintain backward compatibility only where justified

### Phase 4+: Advanced Ecosystem Capabilities

- execution, observability, simulation/analysis, and collaboration modules according to business priority.

---

## 10. Risks and Mitigations

### Risk 1: Runtime Breakage from Branding Refactor

Mitigation:

- dual env key support
- compatibility aliases for routes/labels
- phased rename strategy with test checkpoints

### Risk 2: Cleanup Deletes Operationally Needed Assets

Mitigation:

- classify each target as remove/deprecate/retain-with-refactor before deletion
- enforce delete manifest review

### Risk 3: Scope Explosion

Mitigation:

- Phase 0 gate with hard acceptance criteria
- no new major feature tracks before gate passes

### Risk 4: Hidden Coupling in Langflow-Named Modules

Mitigation:

- incremental adapter pattern
- avoid large-bang namespace rewrites

---

## 11. Governance and Documentation Discipline

1. Logbook is append-only.
2. Status is updated each run with concrete progress state.
3. PRD revisions must include reason for change.
4. Decisions with architectural impact should receive DEC IDs in Status and Logbook.

---

## 12. Immediate Execution Backlog (Actionable)

### P0.1 Branding Pass Core

- Replace visible product identity in startup surfaces and primary docs.

### P0.2 Env Migration Layer

- Add `QAULIUM_*` support with compatibility fallback.

### P0.3 Docker Runbook Rewrite

- Publish one canonical Docker-only local and prod-like run path.

### P0.4 Legacy Scope Cleanup

- Remove/quarantine CI/CD and conflicting deployment narratives.

### P0.5 Baseline Verification

- Confirm backend and frontend startup via Docker.
- confirm key API and route health checks.

---

## 13. Definition of Done for This PRD Version

This PRD version is complete when:

1. It reflects actual repository conditions.
2. It defines a concrete Phase 0 manifest.
3. It provides explicit acceptance criteria.
4. It is aligned with the hard program constraints.

End of document.
