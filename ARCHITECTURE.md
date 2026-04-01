# Qaulium AI Architecture Baseline

Version: 1.0
Status: Working Architecture Guide
Last Updated: 2026-04-01

---

## 1. Purpose

This document provides a practical architecture baseline for transforming the current repository into Qaulium AI while preserving runtime integrity.

It is intentionally implementation-oriented and tied to observed repository structure.

---

## 2. Current Architecture Snapshot

### 2.1 Monorepo Composition

- Root Python package and workspace metadata
- Backend base package under `src/backend/base/langflow`
- Frontend app under `src/frontend`
- Shared/auxiliary package under `src/lfx`
- Documentation site under `docs`
- Docker and deployment manifests under `docker`, `deploy`, and `docker_example`

### 2.2 Backend Layers

Observed logical layering:

1. API routing layer (`api/v1`, `api/v2`)
2. service layer (`services/*`)
3. persistence layer (`services/database/*`)
4. domain/workflow execution foundations
5. settings and runtime configuration in `lfx`

### 2.3 Frontend Layers

Observed logical layering:

1. route composition and app shell
2. page-level feature surfaces
3. shared components/modals/hooks/stores
4. API client and state orchestration

### 2.4 Runtime and Packaging

- Docker is the canonical runtime with `docker-compose.qaulium.yml` as the primary stack
- Runtime includes backend, frontend, and a dedicated `qaulium-maintainer` health supervision container
- Naming and metadata are still Langflow-oriented
- Env contract is currently anchored to `LANGFLOW_*`

---

## 3. Target Architecture Principles

1. Identity-safe transformation: preserve proven mechanics while converging terminology to Qaulium.
2. Runtime-safe migration: compatibility first, abrupt breakage last.
3. Modular expansion: enable new Qaulium domains without destabilizing core workflow engine.
4. Single runtime doctrine: Docker-only for supported operation.
5. Explicit boundaries: API, service, and persistence concerns remain separable.

---

## 4. Architecture Decision Boundaries

### 4.1 Keep Stable

- Core request lifecycle and app startup model
- Existing persistence abstraction and migration mechanisms
- Frontend app shell and route infrastructure

### 4.2 Introduce Compatibility

- Environment variable alias layer (`QAULIUM_*` primary, `LANGFLOW_*` fallback)
- Route/label aliasing where user or API compatibility requires staged transition

### 4.3 Refactor Aggressively

- User-facing naming
- docs taxonomy and onboarding pathways
- module naming where legacy semantics create confusion

### 4.4 Remove or Quarantine

- active product references to CI/CD workflows
- deployment instructions that conflict with Docker-only support strategy

---

## 5. Proposed Logical Architecture (Near-Term)

### 5.1 Product Surface Layer

- workspace and navigation shell
- workflow authoring and execution surfaces
- settings/admin/auth surfaces

### 5.2 Application Layer

- orchestration of workflow operations
- policy checks and user/session-level control
- translation between API payloads and domain services

### 5.3 Domain/Service Layer

- workflow lifecycle service
- execution service
- file and asset service
- auth/account service
- observability and trace service

### 5.4 Persistence Layer

- database models and repositories
- migration scripts and schema evolution
- storage adapters

### 5.5 Infrastructure Layer

- settings loader
- cache and external integration adapters
- Docker deployment packaging

---

## 6. Migration Architecture Strategy

### 6.1 Stage A: Identity and Contract Stabilization

- Add env alias support
- normalize branding in startup/UI/docs
- preserve behavior and API wiring

### 6.2 Stage B: Namespace Convergence

- move from placeholder `qaulium` directories to meaningful module boundaries
- avoid big-bang file moves; use adapters and progressive relocation

### 6.3 Stage C: Domain Expansion

- add Qaulium-native modules behind stable interfaces
- retire temporary compatibility shims with versioned deprecation policy

---

## 7. Risks and Architecture Controls

### Risk: Hidden coupling to legacy naming

Control:

- maintain migration map for env, labels, and route semantics
- run startup and key-path verification after each incremental pass

### Risk: Over-fragmented architecture during transition

Control:

- enforce clear ownership of compatibility code
- assign retirement conditions to each temporary adapter

### Risk: Operational ambiguity from multiple runtime stories

Control:

- canonical Docker runbook
- remove conflicting instructions from active docs

---

## 8. Architecture Artifacts Required in Phase 1

1. Env migration map (`LANGFLOW_*` to `QAULIUM_*`)
2. route semantic mapping and alias policy
3. module ownership map for backend services
4. frontend information architecture map
5. compatibility shim retirement checklist

---

## 9. Definition of Done for This Baseline

This baseline is complete when:

1. It accurately describes the current repository shape.
2. It defines migration-safe architecture direction.
3. It can be used by implementation contributors without ambiguity.

End of document.
