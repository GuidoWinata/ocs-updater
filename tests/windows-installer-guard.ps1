param()
$ErrorActionPreference='Stop'
$repo=Split-Path $PSScriptRoot
$guard=Join-Path $repo 'src-tauri\nsis\installer-guard.ps1'
$fixture=Join-Path $env:TEMP ('ocs-guard-test-'+[guid]::NewGuid().ToString('N'))
$install=Join-Path $fixture 'install'
$local=Join-Path $fixture 'local'
$manifest=Join-Path $fixture 'payload.json'
New-Item -ItemType Directory -Path (Join-Path $install 'migrations'),$local -Force | Out-Null
$oldLocal=$env:LOCALAPPDATA
function Assert([bool]$Condition,[string]$Message){if(!$Condition){throw $Message}; Write-Output "PASS: $Message"}
function Guard([string]$Mode){
    & powershell.exe -NoProfile -NonInteractive -ExecutionPolicy Bypass -File $guard -Mode $Mode -InstallDir $install -Manifest $manifest | Out-Host
    return $LASTEXITCODE
}
try {
    $env:LOCALAPPDATA=$local
    $files=@('OCS.exe','ocs-backend.exe','migrations/0001.sql','uninstall.exe')
    foreach($name in $files){[IO.File]::WriteAllText((Join-Path $install $name),"fixture-$name")}
    $items=@(foreach($name in $files[0..2]){$p=Join-Path $install $name; @{path=$name;bytes=(Get-Item -LiteralPath $p).Length;sha256=(Get-FileHash -LiteralPath $p).Hash}})
    $items|ConvertTo-Json -Depth 3|Set-Content -LiteralPath $manifest -Encoding UTF8
    $marker=Join-Path $install '.ocs-installing'
    $lock=[IO.File]::Open((Join-Path $install 'OCS.exe'),'Open','ReadWrite','None')
    try {$rc=Guard 'Preinstall';Assert ($rc -ne 0 -and !(Test-Path -LiteralPath $marker)) 'Locked executable is rejected before mutation'}finally{$lock.Dispose()}
    $rc=Guard 'Preinstall';Assert ($rc -eq 0 -and (Test-Path -LiteralPath $marker)) 'Unlocked payload passes preflight and writes installation guard'
    $before=Get-Content -LiteralPath (Join-Path $install 'ocs-backend.exe') -Raw
    [IO.File]::WriteAllText((Join-Path $install 'ocs-backend.exe'),'damaged')
    $rc=Guard 'Postinstall';Assert ($rc -ne 0 -and (Test-Path -LiteralPath $marker)) 'Partial/corrupted payload cannot report successful installation'
    [IO.File]::WriteAllText((Join-Path $install 'ocs-backend.exe'),$before)
    $rc=Guard 'Postinstall';Assert ($rc -eq 0 -and !(Test-Path -LiteralPath $marker)) 'All matching hashes clear installation guard'
    Assert ((Get-ChildItem (Join-Path $local 'school.oneclick.ocs\recovery') -Recurse -File | Measure-Object).Count -ge 4) 'Previous application files backed up'
} finally {
    $env:LOCALAPPDATA=$oldLocal
    if(Test-Path -LiteralPath $fixture){Remove-Item -LiteralPath $fixture -Recurse -Force}
}
