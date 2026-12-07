param([Parameter(Mandatory)][string]$TauriDir,[Parameter(Mandatory)][string]$MainBinary,[Parameter(Mandatory)][string]$OutputPath)
$ErrorActionPreference='Stop'
$items=@()
function Entry([string]$Name,[string]$Path) {
    $file=Get-Item -LiteralPath $Path
    @{path=$Name; bytes=$file.Length; sha256=(Get-FileHash -LiteralPath $file.FullName -Algorithm SHA256).Hash}
}
$items+=Entry 'OCS.exe' $MainBinary
$items+=Entry 'ocs-backend.exe' (Join-Path $TauriDir 'binaries\ocs-backend-x86_64-pc-windows-msvc.exe')
foreach($f in @(Get-ChildItem -LiteralPath (Join-Path $TauriDir 'resources\migrations') -Filter '*.sql' -File)) {
    $items+=Entry ('migrations/'+$f.Name) $f.FullName
}
[IO.File]::WriteAllText($OutputPath,($items | ConvertTo-Json -Depth 4 -Compress),(New-Object System.Text.UTF8Encoding($false)))
