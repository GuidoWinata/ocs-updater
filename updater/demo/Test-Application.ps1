param([string]$BundleDirectory = $PSScriptRoot)
$ErrorActionPreference = 'Stop'
$bundle = (Resolve-Path $BundleDirectory).Path
$updater = Join-Path $bundle 'ocs-updater.exe'
$key = Join-Path $bundle 'public.key'
$node = Join-Path $bundle 'node-test'
$packages = Join-Path $bundle 'packages'
$db = Join-Path $node 'data\ocs.sqlite'
if (Test-Path $node) { throw 'node-test already exists; copy a fresh bundle.' }

function Install-Release([string]$name, [bool]$expectFailure = $false) {
    & $updater install --root $node --public-key $key --package (Join-Path $packages $name) --confirm-stopped
    if ($expectFailure) {
        if ($LASTEXITCODE -eq 0) { throw "Expected failure: $name" }
    } elseif ($LASTEXITCODE -ne 0) { throw "Install failed: $name" }
}
function Assert-Registry([string]$version, [int]$schema) {
    $state = Get-Content (Join-Path $node 'system\installed.json') -Raw | ConvertFrom-Json
    if ($state.version -ne $version -or $state.schema_version -ne $schema) { throw 'Installed registry mismatch' }
    if (Test-Path (Join-Path $node 'system\update-state.json')) { throw 'Unfinished journal' }
}
function With-Server([string]$version, [scriptblock]$action) {
    $listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback, 0)
    $listener.Start()
    $port = $listener.LocalEndpoint.Port
    $listener.Stop()
    $previousPort = $env:OCS_PORT
    $env:OCS_PORT = "$port"
    $baseUrl = "http://127.0.0.1:$port"
    $api = Join-Path $node "releases\v$version\ocs-api.exe"
    $process = $null
    try {
        $process = Start-Process -FilePath $api -ArgumentList @('--serve', ('"{0}"' -f $db)) -PassThru -NoNewWindow
        $ready = $false
        for ($i = 0; $i -lt 80; $i++) {
            if ($process.HasExited) { throw 'API exited unexpectedly' }
            try {
                $health = Invoke-RestMethod "$baseUrl/api/health" -TimeoutSec 2
                if ($health.version -eq $version) { $ready = $true; break }
            } catch { Start-Sleep -Milliseconds 150 }
        }
        if (-not $ready) { throw 'API did not become ready' }
        & $action $baseUrl
    } finally {
        if ($null -ne $process -and -not $process.HasExited) { Stop-Process -Id $process.Id; $process.WaitForExit() }
        $env:OCS_PORT = $previousPort
    }
}
function Post-Json([string]$url, [hashtable]$body) {
    Invoke-RestMethod -Uri $url -Method Post -ContentType 'application/json' -Body ($body | ConvertTo-Json -Compress)
}

Write-Host '=== Initial installation v1.0.0 ==='
Install-Release 'OCS-Initial-v1.0.0.ocs'
Assert-Registry '1.0.0' 1
With-Server '1.0.0' {
    param($url)
    $data = Invoke-RestMethod "$url/api/dashboard"
    if (($data.tables -join ',') -ne 'classes,students,subjects' -or $data.students.Count -ne 3) { throw 'Invalid initial tables or students' }
    $student = Post-Json "$url/api/students" @{name='Rina Persisten';class_id=2}
    if ($student.id -ne 4) { throw 'Cannot create persistent student' }
}
$hash = (Get-FileHash $db -Algorithm SHA256).Hash
Write-Host '=== Rollback after a failed migration candidate ==='
Install-Release 'OCS-Update-v1.2.0-FAIL.ocs' $true
Assert-Registry '1.0.0' 1
if ((Get-FileHash $db -Algorithm SHA256).Hash -ne $hash) { throw 'Rollback changed database bytes' }
Write-Host '=== Upgrade to v1.1.0 ==='
Install-Release 'OCS-Update-v1.1.0.ocs'
Assert-Registry '1.1.0' 2
With-Server '1.1.0' {
    param($url)
    $data = Invoke-RestMethod "$url/api/dashboard"
    if (($data.tables -join ',') -ne 'attendance,classes,learning_progress,students,subjects') { throw 'Expected five tables' }
    if ($data.students.Count -ne 4 -or ($data.students.name -notcontains 'Rina Persisten')) { throw 'Original student data lost' }
    Post-Json "$url/api/attendance" @{student_id=4;date='2026-12-03';status='present'} | Out-Null
    Post-Json "$url/api/progress" @{student_id=4;subject_id=1;progress=75} | Out-Null
    $data = Invoke-RestMethod "$url/api/dashboard"
    if ($data.attendance[0].student_name -ne 'Rina Persisten' -or $data.progress[0].progress -ne 75) { throw 'New feature persistence failed' }
}
& $updater status --root $node
if ($LASTEXITCODE -ne 0) { throw 'Status check failed' }
Write-Host 'PASS: 3 to 5 tables, four students preserved, rollback and new APIs work.'
