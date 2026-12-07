param(
  [Parameter(Mandatory = $true)][string]$Tag,
  [Parameter(Mandatory = $true)][ValidateSet('staging', 'production')][string]$Channel,
  [string]$AppSlug = ''
)

# Tag opsi B: <slug>/vX.Y.Z-<channel>
$pattern = "^([a-z0-9-]+)/v\d+\.\d+\.\d+-$Channel$"
if ($Tag -notmatch $pattern) {
  throw "TAG harus format <slug>/vX.Y.Z-$Channel, dapat: $Tag"
}

$tagSlug = $Matches[1]
if ($AppSlug -and $tagSlug -ne $AppSlug) {
  throw "Slug tag ($tagSlug) != AppSlug ($AppSlug)"
}

Write-Host "OK TAG=$Tag CHANNEL=$Channel SLUG=$tagSlug"
