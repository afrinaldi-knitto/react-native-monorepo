#!/usr/bin/env bash
# Upload APK ke OTA admin API → Synology SSOT
set -euo pipefail

OTA_BASE_URL="${OTA_BASE_URL:-}"
OTA_PUBLISH_TOKEN="${OTA_PUBLISH_TOKEN:-}"
OTA_APP_ID="${OTA_APP_ID:-}"
CHANNEL="${CHANNEL:-}"
APK_PATH="${APK_PATH:-}"
OVERWRITE="${OVERWRITE:-false}"

usage() {
  echo "Usage: OTA_BASE_URL=... OTA_PUBLISH_TOKEN=... OTA_APP_ID=... CHANNEL=staging|production APK_PATH=... [OVERWRITE=true] $0" >&2
  exit 2
}

[[ -n "$OTA_BASE_URL" && -n "$OTA_PUBLISH_TOKEN" && -n "$OTA_APP_ID" && -n "$CHANNEL" && -n "$APK_PATH" ]] || usage
[[ "$CHANNEL" == "staging" || "$CHANNEL" == "production" ]] || usage
[[ -f "$APK_PATH" ]] || { echo "File APK tidak ditemukan: $APK_PATH" >&2; exit 1; }

BASE="${OTA_BASE_URL%/}"
URL="${BASE}/v1/admin/apps/$(python -c "import urllib.parse,os; print(urllib.parse.quote(os.environ['OTA_APP_ID'], safe=''))" 2>/dev/null || echo "$OTA_APP_ID")/apk-share/upload"

CURL_ARGS=(
  -fS
  -X POST "$URL"
  -H "Authorization: Bearer ${OTA_PUBLISH_TOKEN}"
  -F "channel=${CHANNEL}"
  -F "apk=@${APK_PATH};type=application/vnd.android.package-archive"
)

if [[ "$OVERWRITE" == "true" || "$OVERWRITE" == "1" ]]; then
  CURL_ARGS+=(-F "overwrite=true")
fi

echo "POST $URL (channel=$CHANNEL, overwrite=$OVERWRITE)"
curl "${CURL_ARGS[@]}"
echo
echo "Upload sukses."
