FROM python:3.14.3-slim
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
WORKDIR /app
COPY learning/examples/C08/requirements.lock /tmp/requirements.lock
RUN python -m pip install --no-cache-dir -r /tmp/requirements.lock && useradd --uid 10001 --create-home course
COPY learning/examples/C08/quality-bridge/auth_*.py /app/
COPY learning/examples/C08/quality-bridge/001_auth.sql /app/001_auth.sql
COPY learning/examples/C11/quality-bridge/runtime_ops.py /app/runtime_ops.py
USER 10001:10001
ENV COURSE_AUTH_SOURCE=/app COURSE_AUTH_SCHEMA=/app/001_auth.sql COURSE_OPS_PROFILE=compose
CMD ["python", "runtime_ops.py", "serve"]
