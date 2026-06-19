#!/usr/bin/env bash
#
# Deploy the proposal API to AWS Lambda as a container image, with a streaming
# (SSE) Function URL via the Lambda Web Adapter.
#
# Prereqs: awscli v2 + docker logged in, and an AWS account with permissions for
# ECR + Lambda + IAM. Run from build-ai-agent-google-adk/.
#
# Usage:
#   GOOGLE_API_KEY=... TAVILY_API_KEY=... ./deploy.sh
#
set -euo pipefail

# ---- Config (override via env) ----------------------------------------------
REGION="${AWS_REGION:-us-east-1}"
FUNCTION_NAME="${FUNCTION_NAME:-proposal-api}"
ECR_REPO="${ECR_REPO:-proposal-api}"
MEMORY_MB="${MEMORY_MB:-1024}"
TIMEOUT_S="${TIMEOUT_S:-300}"      # 5 min; Lambda max is 900.
MODEL="${MODEL:-gemini-flash-latest}"

# Secrets must come from the environment — never hardcode them here.
: "${GOOGLE_API_KEY:?Set GOOGLE_API_KEY in your environment before running}"
TAVILY_API_KEY="${TAVILY_API_KEY:-}"   # optional; agent runs without search if empty

ACCOUNT_ID="$(aws sts get-caller-identity --query Account --output text)"
ECR_URI="${ACCOUNT_ID}.dkr.ecr.${REGION}.amazonaws.com/${ECR_REPO}"
IMAGE_TAG="${ECR_URI}:latest"

echo "==> Account ${ACCOUNT_ID}, region ${REGION}, function ${FUNCTION_NAME}"

# ---- 1. ECR repo + login ----------------------------------------------------
aws ecr describe-repositories --repository-names "${ECR_REPO}" --region "${REGION}" >/dev/null 2>&1 \
  || aws ecr create-repository --repository-name "${ECR_REPO}" --region "${REGION}" >/dev/null

aws ecr get-login-password --region "${REGION}" \
  | docker login --username AWS --password-stdin "${ACCOUNT_ID}.dkr.ecr.${REGION}.amazonaws.com"

# ---- 2. Build + push (linux/amd64 for Lambda) -------------------------------
# Lambda only accepts the Docker v2 schema-2 manifest. Docker's buildx/BuildKit
# default emits OCI media types + provenance attestations, which Lambda rejects
# ("image manifest ... media type ... not supported"). --provenance=false and the
# docker exporter force a Lambda-compatible manifest.
docker buildx build --platform linux/amd64 \
  --provenance=false \
  --output type=docker \
  -t "${IMAGE_TAG}" .
docker push "${IMAGE_TAG}"

# ---- 3. Execution role ------------------------------------------------------
ROLE_NAME="${FUNCTION_NAME}-role"
ROLE_ARN="$(aws iam get-role --role-name "${ROLE_NAME}" --query 'Role.Arn' --output text 2>/dev/null || true)"
if [[ -z "${ROLE_ARN}" ]]; then
  echo "==> Creating execution role ${ROLE_NAME}"
  ROLE_ARN="$(aws iam create-role --role-name "${ROLE_NAME}" \
    --assume-role-policy-document '{
      "Version":"2012-10-17",
      "Statement":[{"Effect":"Allow","Principal":{"Service":"lambda.amazonaws.com"},"Action":"sts:AssumeRole"}]
    }' --query 'Role.Arn' --output text)"
  aws iam attach-role-policy --role-name "${ROLE_NAME}" \
    --policy-arn arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole
  echo "==> Waiting for role to propagate..."
  sleep 10
fi

ENV_VARS="Variables={MODEL=${MODEL},GOOGLE_API_KEY=${GOOGLE_API_KEY},TAVILY_API_KEY=${TAVILY_API_KEY}}"

# ---- 4. Create or update the function ---------------------------------------
if aws lambda get-function --function-name "${FUNCTION_NAME}" --region "${REGION}" >/dev/null 2>&1; then
  echo "==> Updating existing function code"
  aws lambda update-function-code --function-name "${FUNCTION_NAME}" \
    --image-uri "${IMAGE_TAG}" --region "${REGION}" >/dev/null
  aws lambda wait function-updated --function-name "${FUNCTION_NAME}" --region "${REGION}"
  aws lambda update-function-configuration --function-name "${FUNCTION_NAME}" \
    --timeout "${TIMEOUT_S}" --memory-size "${MEMORY_MB}" \
    --environment "${ENV_VARS}" --region "${REGION}" >/dev/null
else
  echo "==> Creating function"
  aws lambda create-function --function-name "${FUNCTION_NAME}" \
    --package-type Image --code "ImageUri=${IMAGE_TAG}" \
    --role "${ROLE_ARN}" --timeout "${TIMEOUT_S}" --memory-size "${MEMORY_MB}" \
    --environment "${ENV_VARS}" --region "${REGION}" >/dev/null
  aws lambda wait function-active --function-name "${FUNCTION_NAME}" --region "${REGION}"
fi

# ---- 5. Streaming Function URL (RESPONSE_STREAM) ----------------------------
# NOTE: AuthType NONE makes this endpoint public. Swap to AWS_IAM + SigV4 if you
# want it locked down, or at least tighten CORS allow_origins in main.py.
if ! aws lambda get-function-url-config --function-name "${FUNCTION_NAME}" --region "${REGION}" >/dev/null 2>&1; then
  aws lambda create-function-url-config --function-name "${FUNCTION_NAME}" \
    --auth-type NONE --invoke-mode RESPONSE_STREAM --region "${REGION}" >/dev/null
  # Allow public invoke of the Function URL.
  aws lambda add-permission --function-name "${FUNCTION_NAME}" \
    --statement-id FunctionURLAllowPublicAccess \
    --action lambda:InvokeFunctionUrl --principal '*' \
    --function-url-auth-type NONE --region "${REGION}" >/dev/null || true
else
  aws lambda update-function-url-config --function-name "${FUNCTION_NAME}" \
    --invoke-mode RESPONSE_STREAM --region "${REGION}" >/dev/null
fi

FUNCTION_URL="$(aws lambda get-function-url-config --function-name "${FUNCTION_NAME}" \
  --region "${REGION}" --query FunctionUrl --output text)"

echo
echo "==> Deployed. Function URL:"
echo "    ${FUNCTION_URL}"
echo
echo "Test health:"
echo "    curl ${FUNCTION_URL}api/health"
echo
echo "Point the frontend at it (proposal-frontend/.env.local):"
echo "    NEXT_PUBLIC_API_BASE=${FUNCTION_URL%/}"
