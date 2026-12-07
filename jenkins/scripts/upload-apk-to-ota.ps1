# Upload APK ke OTA admin API → Synology SSOT
# Pakai curl.exe agar kompatibel Windows PowerShell 5.1 (tanpa -Form).
param(
  [Parameter(Mandatory = $true)][string]$OtaBaseUrl,
  [Parameter(Mandatory = $true)][string]$PublishToken,
  [Parameter(Mandatory = $true)][string]$AppId,
  [Parameter(Mandatory = $true)][ValidateSet('staging', 'production')][string]$Channel,
  [Parameter(Mandatory = $true)][string]$ApkPath,
  [bool]$Overwrite = $false
)

$ErrorActionPreference = 'Stop'

if (-not (Test-Path -LiteralPath $ApkPath)) {
  Write-Error "File APK tidak ditemukan: $ApkPath"
  exit 1
}

$apkFull = (Resolve-Path -LiteralPath $ApkPath).Path
$base = $OtaBaseUrl.TrimEnd('/')
$url = "$base/v1/admin/apps/$([uri]::EscapeDataString($AppId))/apk-share/upload"

Write-Host "POST $url (channel=$Channel, overwrite=$Overwrite)"

$curlArgs = @(
  '-sS', '-f', '-X', 'POST',
  '-H', "Authorization: Bearer $PublishToken",
  '-F', "channel=$Channel",
  '-F', "apk=@${apkFull};type=application/vnd.android.package-archive"
)
if ($Overwrite) {
  $curlArgs += @('-F', 'overwrite=true')
}
$curlArgs += $url

$resp = & curl.exe @curlArgs
if ($LASTEXITCODE -ne 0) {
  Write-Error "Upload gagal (curl exit $LASTEXITCODE)`n$resp"
  exit 1
}

Write-Host $resp
Write-Host "Upload sukses."
exit 0
