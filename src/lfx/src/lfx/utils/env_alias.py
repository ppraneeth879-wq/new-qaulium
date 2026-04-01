from __future__ import annotations

import os
from collections.abc import Iterable


PREFIX_PAIRS: tuple[tuple[str, str], ...] = (
    ("QAULIUM_", "LANGFLOW_"),
    ("QAULIUM_FEATURE_", "LANGFLOW_FEATURE_"),
)


def sync_prefixed_environment(prefix_pairs: Iterable[tuple[str, str]] = PREFIX_PAIRS) -> None:
    """Synchronize environment variables between primary and legacy prefixes.

    Rules:
    1) Primary prefix wins when both are present.
    2) Legacy values are mirrored into primary when primary is missing.
    """

    env = os.environ

    for primary_prefix, legacy_prefix in prefix_pairs:
        primary_keys = [key for key in env if key.startswith(primary_prefix)]
        legacy_keys = [key for key in env if key.startswith(legacy_prefix)]

        # Primary values always win and are mirrored to legacy names.
        for primary_key in primary_keys:
            suffix = primary_key[len(primary_prefix) :]
            legacy_key = f"{legacy_prefix}{suffix}"
            env[legacy_key] = env[primary_key]

        # Legacy values backfill primary names when missing.
        for legacy_key in legacy_keys:
            suffix = legacy_key[len(legacy_prefix) :]
            primary_key = f"{primary_prefix}{suffix}"
            env.setdefault(primary_key, env[legacy_key])


def get_prefixed_env(name: str, default: str | None = None) -> str | None:
    """Read an env var with QAULIUM-first fallback to LANGFLOW."""

    primary_name = f"QAULIUM_{name}"
    legacy_name = f"LANGFLOW_{name}"

    if primary_name in os.environ:
        return os.environ[primary_name]
    if legacy_name in os.environ:
        return os.environ[legacy_name]
    return default
