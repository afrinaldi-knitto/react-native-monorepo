#!/usr/bin/env bash
# Usage: assert-release-tag.sh <TAG> <CHANNEL> [APP_SLUG]
# Tag opsi B: <slug>/vX.Y.Z-<channel>
set -euo pipefail

TAG="${1:-}"
CHANNEL="${2:-}"
APP_SLUG="${3:-}"

if [[ -z "$TAG" || -z "$CHANNEL" ]]; then
  echo "Usage: $0 <slug>/vX.Y.Z-<channel> <staging|production> [app-slug]" >&2
  exit 1
fi

if [[ ! "$CHANNEL" =~ ^(staging|production)$ ]]; then
  echo "CHANNEL harus staging|production" >&2
  exit 1
fi

if [[ ! "$TAG" =~ ^([a-z0-9-]+)/v[0-9]+\.[0-9]+\.[0-9]+-${CHANNEL}$ ]]; then
  echo "TAG harus format <slug>/vX.Y.Z-${CHANNEL}, dapat: $TAG" >&2
  exit 1
fi

TAG_SLUG="$(echo "$TAG" | cut -d/ -f1)"
if [[ -n "$APP_SLUG" && "$TAG_SLUG" != "$APP_SLUG" ]]; then
  echo "Slug tag ($TAG_SLUG) != APP_SLUG ($APP_SLUG)" >&2
  exit 1
fi

echo "OK TAG=$TAG CHANNEL=$CHANNEL SLUG=$TAG_SLUG"
