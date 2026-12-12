function Invoke-WithCoursePgEnvironment {
  param([scriptblock]$Action)
  $taskPgEnvBefore = @(Get-ChildItem Env: | Where-Object { $_.Name -match '^PG' } |
    ForEach-Object { [pscustomobject]@{ Name = $_.Name; Value = $_.Value } })
  try {
    foreach ($item in @(Get-ChildItem Env: | Where-Object { $_.Name -match '^PG' })) {
      Remove-Item -LiteralPath ('Env:' + $item.Name)
    }
    $env:PGSSLMODE = 'disable'
    $env:PGOPTIONS = '-csearch_path=public -cstatement_timeout=5000'
    $env:PGCLIENTENCODING = 'UTF8'
    $env:PGCONNECT_TIMEOUT = '3'
    & $Action
  } finally {
    foreach ($item in @(Get-ChildItem Env: | Where-Object { $_.Name -match '^PG' })) {
      Remove-Item -LiteralPath ('Env:' + $item.Name)
    }
    foreach ($item in $taskPgEnvBefore) { Set-Item -LiteralPath ('Env:' + $item.Name) -Value $item.Value }
  }
}
