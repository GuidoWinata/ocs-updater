param([string]$BundleDirectory = $PSScriptRoot)
$ErrorActionPreference = 'Stop'
$bundle = (Resolve-Path $BundleDirectory).Path
$updater = Join-Path $bundle 'ocs-updater.exe'
$key = Join-Path $bundle 'public.key'
$node = Join-Path $bundle 'node-test'
$packages = Join-Path $bundle 'packages'
$db = Join-Path $node 'data\ocs.sqlite'

if (Test-Path $node) { throw "node-test already exists; use a fresh bundle to avoid overwriting data." }

function Install-Release([string]$name, [bool]$expectFailure = $false) {
    & $updater install --root $node --public-key $key --package (Join-Path $packages $name) --confirm-stopped
    if ($expectFailure) {
        if ($LASTEXITCODE -eq 0) { throw "Expected failure: $name" }
    } elseif ($LASTEXITCODE -ne 0) {
        throw "Install failed: $name"
    }
}
function Assert-Release([string]$version, [int]$schema) {
    $state = Get-Content (Join-Path $node 'system\installed.json') -Raw | ConvertFrom-Json
    if ($state.version -ne $version -or $state.schema_version -ne $schema) { throw "Registry mismatch" }
    if (Test-Path (Join-Path $node 'system\update-state.json')) { throw "Unfinished update journal" }
    $api = Join-Path $node "releases\v$version\ocs-api.exe"
    & $api --health-check $db
    if ($LASTEXITCODE -ne 0) { throw "Health check failed" }
    $rowsJson = & $api --students $db
    if ($LASTEXITCODE -ne 0) { throw "Cannot read students" }
    $rows = @($rowsJson | ConvertFrom-Json)
    if ($rows.Count -ne 3 -or ($rows.name -join ',') -ne 'Budi Demo,Siti Demo,Andi Demo') { throw "Student data mismatch" }
    Write-Host "PASS: v$version, schema $schema, three students preserved"
}

Write-Host '=== Install v1.0.0 ==='
Install-Release 'OCS-Initial-v1.0.0.ocs'
& (Join-Path $node 'releases\v1.0.0\ocs-api.exe') --seed $db
if ($LASTEXITCODE -ne 0) { throw "Seed failed" }
Assert-Release '1.0.0' 1

Write-Host '=== Inspect and update to v1.1.0 ==='
& $updater inspect --root $node --public-key $key --package (Join-Path $packages 'OCS-Update-v1.1.0.ocs')
if ($LASTEXITCODE -ne 0) { throw "Inspect failed" }
Install-Release 'OCS-Update-v1.1.0.ocs'
Assert-Release '1.1.0' 2

Write-Host '=== Reject same version and downgrade ==='
Install-Release 'OCS-Update-v1.1.0.ocs' $true
Install-Release 'OCS-Initial-v1.0.0.ocs' $true

Write-Host '=== Failed migration candidate / rollback ==='
$before = (Get-FileHash $db -Algorithm SHA256).Hash
Install-Release 'OCS-Update-v1.2.0-FAIL.ocs' $true
Assert-Release '1.1.0' 2
if ($before -ne (Get-FileHash $db -Algorithm SHA256).Hash) { throw "Rollback did not restore identical database bytes" }
& $updater status --root $node
if ($LASTEXITCODE -ne 0) { throw "Status failed" }
Write-Host 'All Windows demo checks passed.'
