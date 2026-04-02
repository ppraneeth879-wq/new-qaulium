import subprocess
from fastapi import APIRouter, HTTPException

router = APIRouter(prefix="/hub", tags=["Hub"])

def run_git_cmd(command: list[str]) -> str:
    try:
        # Run command inside current working directory
        result = subprocess.run(
            command,
            cwd="/app/data",  # The mapped user data volume
            capture_output=True,
            text=True,
            check=True
        )
        return result.stdout.strip()
    except subprocess.CalledProcessError as e:
        # If it's simply not a git repo yet, initialize one
        if "not a git repository" in e.stderr.lower():
            subprocess.run(["git", "init"], cwd="/app/data", check=True)
            return run_git_cmd(command)
        raise HTTPException(status_code=500, detail=f"Git command failed: {e.stderr}")
    except FileNotFoundError:
        raise HTTPException(status_code=500, detail="Git is not installed in the container environment.")

@router.get("/status")
async def get_hub_status():
    """Get the current branch and uncommitted changes"""
    try:
        # Get current branch
        branch = run_git_cmd(["git", "rev-parse", "--abbrev-ref", "HEAD"])
        # Get status
        status_output = run_git_cmd(["git", "status", "-s"])
        
        # Determine if we have any changes
        is_dirty = len(status_output) > 0
        
        files = []
        if is_dirty:
            for line in status_output.split("\n"):
                if line.strip():
                    state = line[:2].strip()
                    file_path = line[2:].strip()
                    files.append({"state": state, "file": file_path})
                    
        return {
            "branch": branch,
            "is_dirty": is_dirty,
            "changed_files": files
        }
    except Exception as e:
        return {"error": str(e), "branch": "unknown", "is_dirty": False, "changed_files": []}

@router.get("/log")
async def get_hub_log():
    """Get the recent commit history"""
    try:
        log_output = run_git_cmd(["git", "log", "-n", "10", "--pretty=format:%H|%s|%ar|%an"])
        commits = []
        if log_output:
            for line in log_output.split("\n"):
                parts = line.split("|", 3)
                if len(parts) == 4:
                    commits.append({
                        "hash": parts[0],
                        "message": parts[1],
                        "time": parts[2],
                        "author": parts[3]
                    })
        return {"commits": commits}
    except Exception as e:
        return {"error": str(e), "commits": []}

@router.post("/commit")
async def create_commit(message: str):
    """Commit all changed files"""
    try:
        # Add all
        run_git_cmd(["git", "add", "."])
        # Commit
        run_git_cmd(["git", "commit", "-m", message])
        return {"success": True, "message": "Changes committed successfully."}
    except Exception as e:
        return {"error": str(e)}
