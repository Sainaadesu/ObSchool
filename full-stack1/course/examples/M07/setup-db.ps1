param([string]$PgBin = 'C:\Program Files\PostgreSQL\18\bin')
$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot 'pg-env.ps1')
$lessonRoot = [IO.Path]::GetFullPath($PSScriptRoot)
$dataPath = [IO.Path]::GetFullPath((Join-Path $lessonRoot '.pgdata'))
if (-not $dataPath.StartsWith($lessonRoot + [IO.Path]::DirectorySeparatorChar)) { throw 'DB path outside M07' }
$markerPath = Join-Path $dataPath '.course-cluster.json'
$pgCtl = Join-Path $PgBin 'pg_ctl.exe'
$psql = Join-Path $PgBin 'psql.exe'
if (-not (Test-Path -LiteralPath $pgCtl)) { throw "PostgreSQL binaries missing: $PgBin" }
if (-not (Test-Path -LiteralPath (Join-Path $dataPath 'PG_VERSION'))) {
  if ((Test-Path -LiteralPath $dataPath) -and (Get-ChildItem -LiteralPath $dataPath -Force).Count -gt 0) {
    throw 'Nonempty unknown .pgdata; no automatic deletion/adoption'
  }
  & (Join-Path $PgBin 'initdb.exe') -D $dataPath -U course_admin --encoding=UTF8 --locale=C --auth=trust
  if ($LASTEXITCODE -ne 0) { throw 'initdb failed; existing clusters were not touched' }
  @{ root = $dataPath; port = 55437; purpose = 'fullstack-course-M07' } | ConvertTo-Json | Set-Content -LiteralPath $markerPath -Encoding utf8
}
if (-not (Test-Path -LiteralPath $markerPath)) { throw 'Missing course cluster marker; refusing unknown cluster' }
$marker = Get-Content -LiteralPath $markerPath -Raw | ConvertFrom-Json
if ($marker.root -ne $dataPath -or $marker.port -ne 55437) { throw 'Course cluster marker mismatch' }
& $pgCtl status -D $dataPath *> $null
if ($LASTEXITCODE -ne 0) {
  & $pgCtl start -D $dataPath -l (Join-Path $lessonRoot 'postgres.log') -o '-h 127.0.0.1 -p 55437' -w
  if ($LASTEXITCODE -ne 0) { throw 'Course cluster start failed; check postgres.log/55437' }
}
$bootstrap = @'
SELECT 'CREATE ROLE course_student LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE'
WHERE NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'course_student') \gexec
SELECT 'CREATE DATABASE fullstack_course OWNER course_student'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'fullstack_course') \gexec
SELECT 'CREATE DATABASE fullstack_course_test OWNER course_student'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'fullstack_course_test') \gexec
'@
Invoke-WithCoursePgEnvironment {
  $bootstrap | & $psql -X -w -v ON_ERROR_STOP=1 -h 127.0.0.1 -p 55437 -U course_admin -d postgres
  if ($LASTEXITCODE -ne 0) { throw 'Course database bootstrap failed' }
}
Write-Output 'Course only: postgresql://course_student@127.0.0.1:55437/fullstack_course'
Write-Output 'Trust authentication is restricted to this isolated local demo. Never use it for production.'
