# FastAPI proposal API on AWS Lambda (container image) with SSE streaming.
#
# Streaming works via the AWS Lambda Web Adapter (LWA): it runs the real uvicorn
# process and proxies the Function URL event to it. With response_stream mode the
# SSE frames from /api/proposal are forwarded to the client as they're produced.
#
# Pair this image with a Lambda Function URL whose InvokeMode = RESPONSE_STREAM
# (see deploy.sh).
# IMPORTANT: use a PLAIN base image, not public.ecr.aws/lambda/python.
# The AWS base image's entrypoint is the Runtime Interface Client (RIC), which
# expects a handler — overriding CMD with a web server makes it crash (exit 142).
# With the Lambda Web Adapter pattern, LWA runs as an extension and bridges the
# Lambda Runtime API to a normal web server, so we want a vanilla Python image.
FROM python:3.12-slim

# Lambda Web Adapter extension. Pin a specific version; bump deliberately.
COPY --from=public.ecr.aws/awsguru/aws-lambda-adapter:0.9.0 /lambda-adapter /opt/extensions/lambda-adapter

# Stream the response instead of buffering it (required for SSE).
ENV AWS_LWA_INVOKE_MODE=response_stream
# Port uvicorn listens on; LWA proxies to this.
ENV PORT=8000
# Readiness path LWA polls before forwarding traffic.
ENV AWS_LWA_READINESS_CHECK_PATH=/api/health

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

# Source files come in as mode 0700 (owner-only). Lambda runs the container as a
# NON-root sandbox user, which then can't read them -> PermissionError on startup.
# Make app files readable/traversable by all users.
RUN chmod -R a+rX /app

# LWA wraps this process; no Lambda handler needed.
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
