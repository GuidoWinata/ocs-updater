[CmdletBinding()]
param(
    [string]$SigningKeyDir=(Join-Path $env:LOCALAPPDATA 'OCS-Development\keys'),
    [string]$ReleaseServerUrl='http://127.0.0.1:8091',
    [string]$Makensis=''
)
$ErrorActionPreference='Stop'
$root=Split-Path $PSScriptRoot -Parent
$out=Join-Path $root 'updater\.demo\windows-dev'
$bundle=Join-Path $out 'installer-bundle'
$package=Join-Path $out 'packages\OCS-v1.0.0.ocs'
$public=Join-Path $SigningKeyDir 'public.key'
$setup=Join-Path $out 'OCS-Setup-v1.0.0-Windows-Dev.exe'
if(-not (Test-Path $package) -or -not(Test-Path $public)){throw 'Build the initial release with the intended signing key first.'}
$pub=(Get-Content $public -Raw).Trim()
if($pub -notmatch '^[0-9a-f]{64}$'){throw 'Invalid public key'}
$uri=[uri]$ReleaseServerUrl
if(-not $uri.IsAbsoluteUri -or $uri.UserInfo -or $uri.Query -or $uri.Fragment -or ($uri.Scheme -ne 'https' -and -not($uri.Scheme -eq 'http' -and $uri.IsLoopback))){throw 'Use HTTPS or local loopback HTTP for the demo.'}
if(-not $Makensis){
    $Makensis=Join-Path $root 'updater\.demo\tools\nsis\makensis.exe'
    if(-not(Test-Path $Makensis)){$Makensis=(Get-Command makensis.exe -ErrorAction Stop).Source}
}
New-Item -ItemType Directory -Force "$bundle\packages" | Out-Null
function Assert-Exit([string]$Step){if($LASTEXITCODE -ne 0){throw "$Step failed (exit $LASTEXITCODE)."}}
Push-Location (Join-Path $root 'updater')
try{
    go build -o "$bundle\ocs-updater.exe" .
    Assert-Exit 'Build updater'
    & "$bundle\ocs-updater.exe" inspect --package $package --public-key $public
    Assert-Exit 'Verify initial package'
}finally{Pop-Location}
Push-Location (Join-Path $root 'launcher')
try{
    go build -o "$bundle\OCS-Launcher.exe" .
    Assert-Exit 'Build launcher'
}finally{Pop-Location}
Copy-Item $package "$bundle\packages\OCS-Initial-v1.0.0.ocs" -Force
Copy-Item $public "$bundle\public.key" -Force
[IO.File]::WriteAllText("$bundle\release-server.json",(@{release_server_url=$ReleaseServerUrl;allow_insecure_http=($uri.Scheme -eq 'http')}|ConvertTo-Json -Compress),(New-Object Text.UTF8Encoding($false)))
[IO.File]::WriteAllText("$bundle\START-HERE.txt",("OCS Windows development demo. Install using OCS Setup, then open OCS Demo. Central: "+$ReleaseServerUrl+". Use System Update to check and install updates. No Bun, Node, PHP or Go required on the OCS node. Exit OCS before uninstalling. Uninstall preserves node data and signing identity."),(New-Object Text.UTF8Encoding($false)))
$staging=Join-Path $out ('setup-'+[guid]::NewGuid().ToString('N')+'.exe')
try{
    & $Makensis '/V3' "/DBUNDLE=$bundle" "/DOUTPUT=$staging" "/DPUBLIC_KEY=$pub" "$PSScriptRoot\windows.nsi"
    Assert-Exit 'Compile installer'
    if(-not(Test-Path $staging)){throw 'Compiler did not create setup'}
    $seven=(Get-Command 7z.exe -ErrorAction SilentlyContinue)
    $sevenPath=if($seven){$seven.Source}elseif(Test-Path 'D:\7-Zip\7z.exe'){'D:\7-Zip\7z.exe'}else{''}
    if($sevenPath){
        & $sevenPath t $staging
        Assert-Exit 'Installer archive validation'
    }
    Move-Item $staging $setup -Force
}finally{if(Test-Path $staging){Remove-Item -LiteralPath $staging}}
$hash=(Get-FileHash $setup -Algorithm SHA256).Hash.ToLowerInvariant()
[IO.File]::WriteAllText("$setup.sha256",($hash+'  '+[IO.Path]::GetFileName($setup)+[Environment]::NewLine))
Write-Host "Setup ready: $setup"
