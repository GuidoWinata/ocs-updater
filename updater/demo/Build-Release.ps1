[CmdletBinding()]
param(
    [Parameter(Mandatory=$true)][ValidatePattern('^[0-9]{1,9}\.[0-9]{1,9}\.[0-9]{1,9}$')][string]$Version,
    [Parameter(Mandatory=$true)][ValidateRange(1,2147483647)][int]$Sequence,
    [Parameter(Mandatory=$true)][ValidateRange(1,9999)][int]$Schema,
    [ValidateRange(0,2147483647)][int]$MinSequence=0,
    [ValidateRange(0,9999)][int]$MinSchema=0,
    [string]$Changelog='',
    [switch]$Publish,
    [string]$SigningKeyDir=(Join-Path $env:LOCALAPPDATA 'OCS-Development\keys'),
    [string]$ReleaseDir='',
    [string]$BunExe=''
)
$ErrorActionPreference='Stop'
$root=Split-Path (Split-Path $PSScriptRoot -Parent) -Parent
$updater=Join-Path $root 'updater'
$out=Join-Path $updater '.demo\windows-dev'
if(-not $ReleaseDir){$ReleaseDir=Join-Path $root 'admin\storage\app\ocs-releases'}
if(-not $BunExe){
    $BunExe=Join-Path $updater '.demo\tools\bun-1.4.4\node_modules\@oven\bun-windows-x64\bin\bun.exe'
    if(-not (Test-Path -LiteralPath $BunExe)){$BunExe=(Get-Command bun.exe -ErrorAction Stop).Source}
}
if($env:PROCESSOR_ARCHITECTURE -ne 'AMD64'){throw 'This demo builds Windows x64 only.'}
function Assert-Exit([string]$Step){if($LASTEXITCODE -ne 0){throw "$Step failed (exit $LASTEXITCODE)."}}
function Write-Utf8([string]$File,[string]$Value){[IO.File]::WriteAllText($File,$Value,(New-Object Text.UTF8Encoding($false)))}
$package=Join-Path $out "packages\OCS-v$Version.ocs"
$payload=Join-Path $out "payloads\v$Version"
$packager=Join-Path $out 'tools\ocs-packager.exe'
if(Test-Path $package){throw "Immutable release already exists: $package. Choose a new version or use Publish-Release.ps1."}
New-Item -ItemType Directory -Force "$out\tools","$out\packages",$SigningKeyDir | Out-Null
Push-Location $updater
try {
    go build -o $packager .
    Assert-Exit 'Build packager'
    $private=Join-Path $SigningKeyDir 'private.key'
    $public=Join-Path $SigningKeyDir 'public.key'
    if((Test-Path $private) -xor (Test-Path $public)){throw 'Incomplete signing key pair; recover the missing original key.'}
    if(-not(Test-Path $private)){
        & $packager keygen --private $private --public $public
        Assert-Exit 'Generate developer signing key'
    }
} finally {Pop-Location}
if(Test-Path $payload){throw "Payload staging directory already exists: $payload. Review before deleting it."}
New-Item -ItemType Directory -Force "$payload\web","$payload\migrations" | Out-Null
Push-Location (Join-Path $root 'backend')
try{
    & $BunExe --version
    & $BunExe install --frozen-lockfile
    Assert-Exit 'Install locked backend dependencies'
    & $BunExe build --compile --target=bun-windows-x64 src/index.ts --define ('OCS_BUILD_VERSION=\"'+$Version+'\"') --define "OCS_BUILD_SCHEMA=$Schema" --define 'OCS_BUILD_FAIL_HEALTH=false' --outfile "$payload\ocs-api.exe"
    Assert-Exit 'Compile backend'
}finally{Pop-Location}
Push-Location (Join-Path $root 'frontend')
$oldVersion=$env:VITE_OCS_VERSION
$oldSchema=$env:VITE_OCS_SCHEMA
try{
    npm.cmd ci --no-audit --no-fund
    Assert-Exit 'Install locked frontend dependencies'
    $env:VITE_OCS_VERSION=$Version
    $env:VITE_OCS_SCHEMA="$Schema"
    npm.cmd run build
    Assert-Exit 'Build frontend'
    Copy-Item 'build\client\*' "$payload\web" -Recurse -Force
}finally{
    $env:VITE_OCS_VERSION=$oldVersion
    $env:VITE_OCS_SCHEMA=$oldSchema
    Pop-Location
}
for($i=1;$i -le $Schema;$i++){
    $name='{0:0000}.sql' -f $i
    Copy-Item (Join-Path $root "backend\migrations\$name") "$payload\migrations\$name"
}
Write-Utf8 "$payload\release.json" (@{version=$Version;schema=$Schema;failHealth=$false}|ConvertTo-Json -Compress)
$smoke=Join-Path $out "smoke-$Version.sqlite"
if(Test-Path $smoke){throw 'Smoke database already exists.'}
try{
    & "$payload\ocs-api.exe" --migrate $smoke
    Assert-Exit 'Migration smoke test'
    & "$payload\ocs-api.exe" --health-check $smoke
    Assert-Exit 'Health smoke test'
}finally{if(Test-Path $smoke){Remove-Item -LiteralPath $smoke}}
& $packager pack --payload $payload --out $package --private-key $private --version $Version --sequence $Sequence --schema $Schema --min-sequence $MinSequence --min-schema $MinSchema --platform windows --arch amd64 --entrypoint ocs-api.exe
Assert-Exit 'Sign package'
& $packager inspect --package $package --public-key $public
Assert-Exit 'Verify signed package'
if($Publish){
    & $packager publish-catalog --package $package --private-key $private --public-key $public --out $ReleaseDir --changelog $Changelog
    Assert-Exit 'Publish release'
}
Write-Host "Release ready: $package"
if($Publish){Write-Host "Central catalog: $ReleaseDir\windows\amd64\latest.json"}
