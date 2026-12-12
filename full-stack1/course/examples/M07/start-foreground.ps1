param([string]$PgBin = 'C:\Program Files\PostgreSQL\18\bin')
$ErrorActionPreference = 'Stop'
$lessonRoot = [IO.Path]::GetFullPath($PSScriptRoot)
$dataPath = [IO.Path]::GetFullPath((Join-Path $lessonRoot '.pgdata'))
if (-not $dataPath.StartsWith($lessonRoot + [IO.Path]::DirectorySeparatorChar)) { throw 'DB path outside M07' }
$marker = Get-Content -LiteralPath (Join-Path $dataPath '.course-cluster.json') -Raw | ConvertFrom-Json
if ($marker.root -ne $dataPath -or $marker.port -ne 55437) { throw 'Course cluster marker mismatch' }
# pg_ctl-ийн Windows restricted-token launcher ажиллахгүй орчны explicit fallback.
# Энэ terminal ажиллаж байна. Өөр terminal-д setup-db.ps1-г дахин ажиллуулж DB bootstrap хийнэ.
& (Join-Path $PgBin 'postgres.exe') -D $dataPath -h 127.0.0.1 -p 55437
