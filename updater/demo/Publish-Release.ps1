[CmdletBinding()]
param(
    [Parameter(Mandatory=$true)][ValidatePattern('^[0-9]{1,9}\.[0-9]{1,9}\.[0-9]{1,9}$')][string]$Version,
    [string]$Changelog='',
    [string]$SigningKeyDir=(Join-Path $env:LOCALAPPDATA 'OCS-Development\keys'),
    [string]$ReleaseDir=''
)
$ErrorActionPreference='Stop'
$updater=Split-Path $PSScriptRoot -Parent
$root=Split-Path $updater -Parent
$out=Join-Path $updater '.demo\windows-dev'
if(-not $ReleaseDir){$ReleaseDir=Join-Path $root 'admin\storage\app\ocs-releases'}
$package=Join-Path $out "packages\OCS-v$Version.ocs"
$packer=Join-Path $out 'tools\ocs-packager.exe'
if(-not(Test-Path $package)){throw "Package not found: $package. Build it first."}
New-Item -ItemType Directory -Force "$out\tools" | Out-Null
Push-Location $updater
try{
    go build -o $packer .
    if($LASTEXITCODE -ne 0){throw 'Packager build failed'}
    & $packer publish-catalog --package $package --private-key "$SigningKeyDir\private.key" --public-key "$SigningKeyDir\public.key" --out $ReleaseDir --changelog $Changelog
    if($LASTEXITCODE -ne 0){throw 'Publish failed'}
}finally{Pop-Location}
Write-Host "Published $Version to $ReleaseDir"
