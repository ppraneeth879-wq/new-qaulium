FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1
ENV PIP_NO_CACHE_DIR=1

WORKDIR /app

RUN apt-get update \
    ; apt-get install -y --no-install-recommends build-essential curl git \
    ; rm -rf /var/lib/apt/lists/*

COPY src/lfx /app/src/lfx
COPY src/backend/base /app/src/backend/base
COPY src/frontend/build /app/src/backend/base/langflow/frontend

RUN python -m pip install --upgrade pip setuptools wheel \
    ; python -m pip install /app/src/lfx \
    ; python -m pip install "/app/src/backend/base[openai]"

RUN mkdir -p /app/data

ENV QAULIUM_CONFIG_DIR=/app/data
ENV QAULIUM_AUTO_LOGIN=true
ENV QAULIUM_BACKEND_ONLY=false
ENV QAULIUM_LOG_LEVEL=info

EXPOSE 7860

CMD ["uvicorn", "--factory", "langflow.main:setup_app", "--host", "0.0.0.0", "--port", "7860", "--loop", "asyncio", "--log-level", "info"]
