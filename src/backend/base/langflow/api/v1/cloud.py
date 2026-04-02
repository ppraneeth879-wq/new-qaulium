"""Qaulium Cloud - Quantum workload submission, monitoring, and result inspection."""
import asyncio
import uuid
from datetime import datetime, timezone
from typing import Any

from fastapi import APIRouter

router = APIRouter(prefix="/cloud", tags=["Cloud"])

# In-memory store for jobs (replace with DB-backed store in production)
_jobs: dict[str, dict[str, Any]] = {}

BACKENDS = [
    {"id": "qaulium-sim-1", "name": "Qaulium Simulator (Local)", "qubits": 32, "status": "online", "type": "simulator"},
    {"id": "qaulium-vqpu-1", "name": "Qaulium vQPU Alpha", "qubits": 127, "status": "online", "type": "vqpu"},
    {"id": "ibm-kyoto", "name": "IBM Kyoto (127q)", "qubits": 127, "status": "queued", "type": "real"},
    {"id": "ionq-harmony", "name": "IonQ Harmony (11q)", "qubits": 11, "status": "online", "type": "real"},
]


@router.get("/backends")
async def list_backends():
    """Return available quantum backends."""
    return {"backends": BACKENDS}


@router.post("/jobs")
async def submit_job(body: dict[str, Any]):
    """
    Submit a quantum workload job.
    body: { backend_id, circuit_qasm, shots, description }
    """
    job_id = f"job-{uuid.uuid4().hex[:8]}"
    backend_id = body.get("backend_id", "qaulium-sim-1")
    shots = body.get("shots", 1024)
    circuit_qasm = body.get("circuit_qasm", "")
    description = body.get("description", "Unnamed job")

    backend = next((b for b in BACKENDS if b["id"] == backend_id), BACKENDS[0])

    job = {
        "id": job_id,
        "backend_id": backend_id,
        "backend_name": backend["name"],
        "description": description,
        "shots": shots,
        "circuit_qasm": circuit_qasm,
        "status": "queued",
        "submitted_at": datetime.now(timezone.utc).isoformat(),
        "completed_at": None,
        "results": None,
    }
    _jobs[job_id] = job

    # Simulate async job execution in background
    asyncio.create_task(_run_job(job_id, shots))
    return job


async def _run_job(job_id: str, shots: int):
    """Simulate job execution and produce mock results."""
    import random

    await asyncio.sleep(random.uniform(3, 8))
    job = _jobs.get(job_id)
    if not job:
        return

    job["status"] = "running"
    await asyncio.sleep(random.uniform(2, 5))

    # Generate mock measurement distribution
    num_states = min(8, shots)
    counts: dict[str, int] = {}
    remaining = shots
    for i in range(num_states):
        state = format(random.randint(0, 255), "08b")
        count = random.randint(1, remaining // (num_states - i + 1)) if i < num_states - 1 else remaining
        counts[state] = counts.get(state, 0) + count
        remaining -= count
        if remaining <= 0:
            break

    total = sum(counts.values())
    probabilities = {k: round(v / total, 4) for k, v in counts.items()}

    job["status"] = "completed"
    job["completed_at"] = datetime.now(timezone.utc).isoformat()
    job["results"] = {
        "counts": counts,
        "probabilities": probabilities,
        "shots": shots,
        "execution_time_ms": random.randint(120, 8000),
    }


@router.get("/jobs")
async def list_jobs():
    """Return all submitted jobs, newest first."""
    sorted_jobs = sorted(_jobs.values(), key=lambda j: j["submitted_at"], reverse=True)
    return {"jobs": sorted_jobs}


@router.get("/jobs/{job_id}")
async def get_job(job_id: str):
    """Return details and results of a specific job."""
    job = _jobs.get(job_id)
    if not job:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail=f"Job {job_id} not found")
    return job


@router.delete("/jobs/{job_id}")
async def cancel_job(job_id: str):
    """Cancel a queued job."""
    job = _jobs.get(job_id)
    if not job:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail=f"Job {job_id} not found")
    if job["status"] == "queued":
        job["status"] = "cancelled"
    return {"ok": True, "status": job["status"]}
