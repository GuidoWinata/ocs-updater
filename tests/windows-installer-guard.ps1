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
function Guard([string]$Mode,[string[]]$Options=@()){
    & powershell.exe -NoProfile -NonInteractive -ExecutionPolicy Bypass -File $guard -Mode $Mode -InstallDir $install -Manifest $manifest @Options | Out-Host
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
    # The normal uninstaller may be executing and locking its own image.
    $selfLock=[IO.File]::Open((Join-Path $install 'uninstall.exe'),'Open','ReadWrite','None')
    try {
        $rc=Guard 'Uninstall'
        Assert ($rc -eq 0) 'Uninstall does not attempt exclusive access to its own image'
        $rc=Guard 'Preinstall'
        Assert ($rc -ne 0 -and !(Test-Path -LiteralPath $marker)) 'Install still rejects a locked uninstaller'
    } finally {$selfLock.Dispose()}
    $payloadLock=[IO.File]::Open((Join-Path $install 'ocs-backend.exe'),'Open','ReadWrite','None')
    try {$rc=Guard 'Uninstall';Assert ($rc -ne 0) 'Uninstall rejects locked application payload'}finally{$payloadLock.Dispose()}
    # A light package must never create a fresh application installation.
    $exe=Join-Path $install 'OCS.exe'
    $moved=Join-Path $fixture 'original-ocs.exe'
    Move-Item -LiteralPath $exe -Destination $moved
    try {
        $rc=Guard 'Preinstall' @('-Lightweight','-RequireWebView2')
        Assert ($rc -ne 0 -and !(Test-Path -LiteralPath $marker) -and !(Test-Path -LiteralPath $exe)) 'Lightweight package refuses missing base installation before mutation'
    } finally {Move-Item -LiteralPath $moved -Destination $exe}
    # Exercise actual WebView2 registration without changing machine registry.
    $runtimeAvailable=$false
    foreach($hive in @([Microsoft.Win32.RegistryHive]::LocalMachine,[Microsoft.Win32.RegistryHive]::CurrentUser)) {
        foreach($view in @([Microsoft.Win32.RegistryView]::Registry32,[Microsoft.Win32.RegistryView]::Registry64)) {
            $base=[Microsoft.Win32.RegistryKey]::OpenBaseKey($hive,$view)
            try {
                $key=$base.OpenSubKey('SOFTWARE\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}')
                if($key){try {$version=$null;if([version]::TryParse([string]$key.GetValue('pv'),[ref]$version) -and $version.Major -gt 0){$runtimeAvailable=$true}}finally{$key.Dispose()}}
            } finally {$base.Dispose()}
        }
    }
    $rc=Guard 'Preinstall' @('-Lightweight','-RequireWebView2')
    if($runtimeAvailable){
        Assert ($rc -eq 0 -and (Test-Path -LiteralPath $marker)) 'Lightweight preflight passes with installed OCS and registered WebView2'
        $rc=Guard 'Postinstall'
        Assert ($rc -eq 0 -and !(Test-Path -LiteralPath $marker)) 'Lightweight guard verifies payload and clears marker'
    } else {
        Assert ($rc -ne 0 -and !(Test-Path -LiteralPath $marker)) 'Missing WebView2 prevents lightweight mutation'
    }
} finally {
    $env:LOCALAPPDATA=$oldLocal
    if(Test-Path -LiteralPath $fixture){Remove-Item -LiteralPath $fixture -Recurse -Force}
}
