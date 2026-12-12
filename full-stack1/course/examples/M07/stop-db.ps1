param([string]$PgBin = 'C:\Program Files\PostgreSQL\18\bin')
$ErrorActionPreference = 'Stop'
$lessonRoot = [IO.Path]::GetFullPath($PSScriptRoot)
$dataPath = [IO.Path]::GetFullPath((Join-Path $lessonRoot '.pgdata'))
$markerPath = Join-Path $dataPath '.course-cluster.json'
if (-not $dataPath.StartsWith($lessonRoot + [IO.Path]::DirectorySeparatorChar)) { throw 'DB path outside M07' }
if (-not (Test-Path -LiteralPath $markerPath)) { throw 'Not a marked course cluster' }
$marker = Get-Content -LiteralPath $markerPath -Raw | ConvertFrom-Json
if ($marker.root -ne $dataPath -or $marker.port -ne 55437) { throw 'Course cluster marker mismatch' }
& (Join-Path $PgBin 'pg_ctl.exe') stop -D $dataPath -m fast -w
if ($LASTEXITCODE -ne 0) { throw 'Course cluster stop failed or already stopped; no other cluster was targeted' }
