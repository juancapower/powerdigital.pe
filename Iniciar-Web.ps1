# Ejecutar desde PowerShell en una copia local de la rama de revisión.
$ErrorActionPreference = 'Stop'
Push-Location -LiteralPath $PSScriptRoot
try {
  $node = (Get-Command node.exe -ErrorAction Stop).Source
  & $node studio/dev.mjs
  if ($LASTEXITCODE -ne 0) { throw "No se pudo iniciar la vista local." }
} finally {
  Pop-Location
}
