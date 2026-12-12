$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot 'pg-env.ps1')
$env:PGHOSTADDR = '192.0.2.1'
$env:PGSERVICE = 'must-not-be-read'
$env:PGOPTIONS = '-csearch_path=other'
$env:PGPASSWORD = 'must-not-be-used'
Invoke-WithCoursePgEnvironment {
  if ($env:PGHOSTADDR -or $env:PGSERVICE -or $env:PGPASSWORD) { throw 'PG override not cleared' }
  if ($env:PGOPTIONS -ne '-csearch_path=public -cstatement_timeout=5000') { throw 'PGOPTIONS not fixed' }
}
if ($env:PGHOSTADDR -ne '192.0.2.1' -or $env:PGSERVICE -ne 'must-not-be-read') { throw 'PG environment was not restored' }
Write-Output 'PASS libpq child environment guard/restoration: no network performed'
