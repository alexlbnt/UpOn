#!/bin/sh
# Cria o bucket de imagens, se ainda não existir (idempotente).
set -eu

s3() {
  curl -sS -o /dev/null -w '%{http_code}' --max-time 10 \
    --aws-sigv4 "aws:amz:${S3_REGION}:s3" \
    --user "${S3_ACCESS_KEY_ID}:${S3_SECRET_ACCESS_KEY}" \
    "$@" "${S3_ENDPOINT}/${S3_BUCKET}"
}

status=$(s3 --head)
if [ "$status" = 200 ]; then
  echo "Bucket ${S3_BUCKET} já existe."
  exit 0
fi

status=$(s3 -X PUT)
if [ "$status" != 200 ]; then
  echo "Falha ao criar o bucket ${S3_BUCKET} (HTTP ${status})." >&2
  exit 1
fi
echo "Bucket ${S3_BUCKET} criado."
