import os


def _get_dev_value() -> bool:
    raw = os.getenv("QAULIUM_DEV", os.getenv("LANGFLOW_DEV", "false"))
    return str(raw).lower() == "true"


DEV = _get_dev_value()


def _set_dev(value) -> None:
    global DEV  # noqa: PLW0603
    DEV = value


def set_dev(value) -> None:
    _set_dev(value)
