param(
    [Parameter(Mandatory)][ValidateSet('Preinstall','Postinstall','Uninstall')][string]$Mode,
    [Parameter(Mandatory)][string]$InstallDir,
    [string]$Manifest,
    [switch]$RequireWebView2,
    [switch]$Lightweight
)
$ErrorActionPreference = 'Stop'
$root = [IO.Path]::GetFullPath($InstallDir)
$data = Join-Path $env:LOCALAPPDATA 'school.oneclick.ocs'
$logs = Join-Path $data 'logs'
$marker = Join-Path $root '.ocs-installing'
function Log([string]$Message) {
    New-Item -ItemType Directory -Path $logs -Force | Out-Null
    Add-Content -LiteralPath (Join-Path $logs 'installer.log') -Value ((Get-Date -Format o)+' '+$Message) -Encoding UTF8
}
function RelatedProcesses {
    foreach ($p in @(Get-Process -Name OCS,ocs-backend -ErrorAction SilentlyContinue)) {
        try { $path = $p.Path } catch { $path = $null }
        # Inaccessible/headless processes must be treated as potential blockers.
        if (!$path -or $path.StartsWith($root + [IO.Path]::DirectorySeparatorChar,[StringComparison]::OrdinalIgnoreCase)) {
            $p
        }
    }
}
function EnsureStopped([bool]$RequestClose) {
    if ($RequestClose) {
        foreach ($p in @(RelatedProcesses)) {
            # Request a normal window close only for our own known app. Never kill a backend or unrelated executable.
            if ($p.ProcessName -eq 'OCS' -and $p.MainWindowHandle -ne 0 -and $p.Path -and
                $p.Path.StartsWith($root + [IO.Path]::DirectorySeparatorChar,[StringComparison]::OrdinalIgnoreCase)) {
                try { [void]$p.CloseMainWindow() } catch {}
            }
        }
    }
    $limit = (Get-Date).AddSeconds(20)
    do {
        $running = @(RelatedProcesses)
        if ($running.Count -eq 0) { return }
        Start-Sleep -Milliseconds 300
    } while ((Get-Date) -lt $limit)
    throw ('OCS atau backend masih aktif (PID '+(($running | ForEach-Object Id) -join ',')+'). Tutup OCS; bila perlu restart Windows sebelum instalasi.')
}
function RelativeFile([string]$Name) {
    if ($Name -notmatch '^(OCS\.exe|ocs-backend\.exe|uninstall\.exe|migrations/[A-Za-z0-9_.-]+\.sql)$') {
        throw 'Unexpected installer payload path.'
    }
    Join-Path $root ($Name.Replace('/','\'))
}
function EnsureUnlocked([string[]]$Names) {
    foreach ($name in $Names) {
        $path = RelativeFile $name
        if (Test-Path -LiteralPath $path -PathType Leaf) {
            $handle = [IO.File]::Open($path,[IO.FileMode]::Open,[IO.FileAccess]::ReadWrite,[IO.FileShare]::None)
            $handle.Dispose()
        }
    }
}
function Assert-WebView2 {
    $runtimeKey = 'SOFTWARE\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}'
    foreach ($hive in @([Microsoft.Win32.RegistryHive]::LocalMachine, [Microsoft.Win32.RegistryHive]::CurrentUser)) {
        foreach ($view in @([Microsoft.Win32.RegistryView]::Registry32, [Microsoft.Win32.RegistryView]::Registry64)) {
            $base = [Microsoft.Win32.RegistryKey]::OpenBaseKey($hive, $view)
            try {
                $key = $base.OpenSubKey($runtimeKey)
                if ($null -eq $key) { continue }
                try {
                    $version = $null
                    if ([version]::TryParse([string]$key.GetValue('pv'), [ref]$version) -and $version.Major -gt 0) { return }
                } finally { $key.Dispose() }
            } finally { $base.Dispose() }
        }
    }
    throw 'WebView2 Runtime belum tersedia. Gunakan Full Installer OCS atau pulihkan WebView2 terlebih dahulu. Tidak ada file aplikasi yang diubah.'
}
try {
    if ($Mode -eq 'Uninstall') {
        EnsureStopped $true
        # The NSIS uninstaller itself can be the process holding uninstall.exe.
        # Check the application payload, not the running uninstaller image.
        EnsureUnlocked @('OCS.exe','ocs-backend.exe')
        Log 'Uninstall preflight passed'
        exit 0
    }
    $expected = (Get-Content -LiteralPath $Manifest -Raw | ConvertFrom-Json)
    if ($expected.Count -lt 3 -or !($expected.path -contains 'OCS.exe') -or !($expected.path -contains 'ocs-backend.exe')) { throw 'Installer manifest incomplete.' }
    foreach($item in $expected) { [void](RelativeFile $item.path); if($item.sha256 -notmatch '^[a-fA-F0-9]{64}$'){throw 'Invalid installer checksum.'} }
    if ($Mode -eq 'Preinstall') {
        if ($RequireWebView2 -or $Lightweight) { Assert-WebView2 }
        if ($Lightweight) {
            foreach ($name in @('OCS.exe','ocs-backend.exe','uninstall.exe')) {
                if (!(Test-Path -LiteralPath (RelativeFile $name) -PathType Leaf)) {
                    throw 'Paket Lightweight memerlukan instalasi OCS yang lengkap. Gunakan Full Installer untuk instalasi awal atau perbaikan.'
                }
            }
        }
        EnsureStopped $true
        New-Item -ItemType Directory -Path $root -Force | Out-Null
        $names = @($expected | ForEach-Object path) + @('uninstall.exe')
        EnsureUnlocked $names
        $probe = Join-Path $root ('.ocs-probe-'+[guid]::NewGuid().ToString('N'))
        [IO.File]::WriteAllText($probe,'ok')
        Remove-Item -LiteralPath $probe
        $drive = [IO.DriveInfo]::new([IO.Path]::GetPathRoot($root))
        $required = [long](($expected | Measure-Object -Property bytes -Sum).Sum) * 3 + 268435456
        if($drive.AvailableFreeSpace -lt $required){throw 'Ruang penyimpanan tidak mencukupi.'}
        $previous = Join-Path $data ('recovery\installer-'+[guid]::NewGuid().ToString('N'))
        $saved = $false
        foreach($name in $names) {
            $source = RelativeFile $name
            if(Test-Path -LiteralPath $source -PathType Leaf) {
                $target = Join-Path $previous ($name.Replace('/','\'))
                New-Item -ItemType Directory -Path (Split-Path $target) -Force | Out-Null
                Copy-Item -LiteralPath $source -Destination $target
                if((Get-FileHash -LiteralPath $source).Hash -ne (Get-FileHash -LiteralPath $target).Hash){throw 'Backup file aplikasi tidak cocok.'}
                $saved=$true
            }
        }
        $created = $false
        try {
            if (!(Test-Path -LiteralPath $marker)) {
                $stream = [IO.File]::Open($marker,[IO.FileMode]::CreateNew,[IO.FileAccess]::Write,[IO.FileShare]::None)
                try {
                    $record = @{ started=(Get-Date -Format o); previous= $(if($saved){$previous}else{$null}) } | ConvertTo-Json -Compress
                    $bytes=[Text.Encoding]::UTF8.GetBytes($record)
                    $stream.Write($bytes,0,$bytes.Length)
                    $stream.Flush($true)
                    $created=$true
                } finally { $stream.Dispose() }
            }
            # Close the race between the initial check and writing the installation guard.
            EnsureStopped $false
            EnsureUnlocked $names
        } catch {
            if($created -and (Test-Path -LiteralPath $marker)){Remove-Item -LiteralPath $marker -ErrorAction SilentlyContinue}
            throw
        }
        Log ('Preinstall passed; previous binary backup: '+$previous)
        exit 0
    }
    if (!(Test-Path -LiteralPath $marker)) { throw 'Installation guard missing; refusing to report success.' }
    foreach($item in $expected) {
        $path = RelativeFile $item.path
        if(!(Test-Path -LiteralPath $path -PathType Leaf)){throw ('File instalasi tidak ada: '+$item.path)}
        if((Get-Item -LiteralPath $path).Length -ne [long]$item.bytes -or (Get-FileHash -LiteralPath $path -Algorithm SHA256).Hash -ne $item.sha256) {
            throw ('Checksum instalasi tidak cocok: '+$item.path)
        }
    }
    if(!(Test-Path -LiteralPath (Join-Path $root 'uninstall.exe') -PathType Leaf)){throw 'Uninstaller belum tersedia.'}
    Remove-Item -LiteralPath $marker
    Log 'All installed payload hashes verified; installation guard cleared'
    exit 0
} catch {
    try { Log ($Mode+' failed: '+$_.Exception.Message) } catch {}
    Write-Output $_.Exception.Message
    exit 1
}
