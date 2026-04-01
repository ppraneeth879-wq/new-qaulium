FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

WORKDIR /app

COPY docker/qaulium-maintainer/health_maintainer.py /app/health_maintainer.py

CMD ["python", "/app/health_maintainer.py"]
