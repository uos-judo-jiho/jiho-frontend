#!/bin/bash

# 정적 앱을 서버에 올린다. 기본값은 shorts 이고, recruit 는 경로를 환경변수로 넘긴다.

set -euo pipefail

DIST_DIR=${DIST_DIR:-apps/shorts/dist}
SSH_HOST=${SSH_HOST:-}
SSH_USER=${SSH_USER:-}
SSH_PORT=${SSH_PORT:-22}
SSH_KEY_PATH=${SSH_KEY_PATH:-}
REMOTE_DIR=${REMOTE_DIR:-/opt/uos-jiho-judo/shorts}
REMOTE_TMP_DIR=${REMOTE_TMP_DIR:-/tmp/uos-jiho-judo-shorts}

if [ ! -d "$DIST_DIR" ]; then
  echo "Missing $DIST_DIR. Build the app first." >&2
  exit 1
fi

if [ -z "$SSH_HOST" ] || [ -z "$SSH_USER" ]; then
  echo "SSH_HOST and SSH_USER must be provided" >&2
  exit 1
fi

if [ -z "$SSH_KEY_PATH" ] || [ ! -f "$SSH_KEY_PATH" ]; then
  echo "SSH_KEY_PATH is missing or invalid" >&2
  exit 1
fi

echo "Uploading $DIST_DIR to $SSH_USER@$SSH_HOST:$REMOTE_DIR"

RSYNC_SSH_OPTS=(-i "$SSH_KEY_PATH" -p "$SSH_PORT" -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null)

rsync -az --delete -e "ssh ${RSYNC_SSH_OPTS[*]}" \
  "$DIST_DIR/" \
  "$SSH_USER@$SSH_HOST:$REMOTE_TMP_DIR/"

ssh "${RSYNC_SSH_OPTS[@]}" "$SSH_USER@$SSH_HOST" <<EOF
set -euo pipefail
sudo mkdir -p "$REMOTE_DIR"
sudo rm -rf "$REMOTE_DIR"/*
sudo cp -R "$REMOTE_TMP_DIR"/. "$REMOTE_DIR"/
sudo rm -rf "$REMOTE_TMP_DIR"
EOF

echo "Deployed to $SSH_HOST:$REMOTE_DIR"
