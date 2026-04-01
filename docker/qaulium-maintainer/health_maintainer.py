from __future__ import annotations

import os
import time
from datetime import datetime, timezone
from urllib.error import URLError
from urllib.request import Request, urlopen


def now_utc() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S UTC")


def check_url(label: str, url: str, timeout: int) -> bool:
    request = Request(url, method="GET")
    try:
        with urlopen(request, timeout=timeout) as response:  # noqa: S310
            code = response.getcode()
            if 200 <= code < 400:
                print(f"[{now_utc()}] [OK] {label} reachable: {url} ({code})", flush=True)
                return True
            print(f"[{now_utc()}] [WARN] {label} unhealthy response: {url} ({code})", flush=True)
            return False
    except URLError as exc:
        print(f"[{now_utc()}] [ERROR] {label} check failed: {url} ({exc})", flush=True)
        return False
    except Exception as exc:  # noqa: BLE001
        print(f"[{now_utc()}] [ERROR] {label} unexpected failure: {url} ({exc})", flush=True)
        return False


def main() -> None:
    backend_url = os.getenv("QAULIUM_BACKEND_HEALTH_URL", "http://backend:7860/health")
    frontend_url = os.getenv("QAULIUM_FRONTEND_HEALTH_URL", "http://frontend/")
    interval = int(os.getenv("QAULIUM_CHECK_INTERVAL_SECONDS", "30"))
    timeout = int(os.getenv("QAULIUM_CHECK_TIMEOUT_SECONDS", "5"))

    print(f"[{now_utc()}] [INFO] Qaulium maintainer started", flush=True)
    print(f"[{now_utc()}] [INFO] backend health endpoint: {backend_url}", flush=True)
    print(f"[{now_utc()}] [INFO] frontend health endpoint: {frontend_url}", flush=True)

    while True:
        check_url("backend", backend_url, timeout)
        check_url("frontend", frontend_url, timeout)
        time.sleep(interval)


if __name__ == "__main__":
    main()
