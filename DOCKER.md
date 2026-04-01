# Qaulium AI Docker Operations Guide

Version: 1.0
Status: Active Runtime Guide
Last Updated: 2026-04-01

---

## 1. Purpose

This document defines the supported runtime and local operation model for Qaulium AI.

Policy: Docker is the only supported runtime path for this program.

---

## 2. Runtime Policy

1. Use Docker (and Docker Compose) as the canonical way to run services.
2. Do not require CI/CD pipelines for local or production-like operation in this phase.
3. Keep startup paths explicit and minimal.
4. Ensure docs and scripts do not conflict with this policy.

---

## 3. Repository Docker Surfaces

The repository includes several Docker-related entry points:

- `docker-compose.qaulium.yml`
- `src/backend/base/Dockerfile`
- `src/frontend/Dockerfile`
- `docker/qaulium-maintainer/Dockerfile`

During transformation, one path should be treated as canonical for contributors, with alternatives clearly labeled as advanced or legacy.

---

## 4. Recommended Canonical Local Path

### Option A: Qaulium production compose stack

1. `docker compose -f docker-compose.qaulium.yml up --build`

Detached mode:

1. `docker compose -f docker-compose.qaulium.yml up -d --build`

Stop:

1. `docker compose -f docker-compose.qaulium.yml down`

### Option B: Maintainer-only restart

Rebuild and restart only the health maintainer container:

1. `docker compose -f docker-compose.qaulium.yml up -d --build maintainer`

---

## 5. Environment Configuration Guidance

### 5.1 Current State

The codebase currently uses legacy `LANGFLOW_*` environment conventions in runtime settings.

### 5.2 Transition State (Required)

Implement and document dual support:

- preferred: `QAULIUM_*`
- fallback: `LANGFLOW_*`

This ensures non-breaking migration while rebranding operational contracts.

---

## 6. Verification Checklist (Docker)

After any substantial runtime/configuration change, verify:

1. containers build successfully
2. backend health endpoint responds
3. frontend can reach backend APIs
4. startup logs present Qaulium AI identity
5. legacy env fallback still works (during transition window)
6. maintainer container reports healthy backend/frontend checks

---

## 7. Cleanup Rules for Docker Artifacts

1. Keep Docker assets that directly support canonical runtime.
2. Remove or quarantine Docker docs/configs that conflict with supported operation model.
3. Standardize image/service naming over time to Qaulium conventions.

---

## 8. Troubleshooting Baseline

### Build issues

- run a clean build with compose `--build`
- verify Docker daemon state and available disk space

### Port conflicts

- check host ports bound by local processes/containers
- adjust compose overrides if required

### Config issues

- verify env files and variable names
- check compatibility behavior between `QAULIUM_*` and `LANGFLOW_*`

---

## 9. Operational Guardrails

1. Do not introduce non-Docker quick-start instructions in primary docs.
2. Do not couple runtime success to CI/CD pipelines.
3. Keep one canonical startup path in top-level onboarding docs.

End of document.
