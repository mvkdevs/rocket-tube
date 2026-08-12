$psFile = Join-Path $PSScriptRoot "install-extension.ps1"
$errors = @()
$tokens = $null
$null = [System.Management.Automation.Language.Parser]::ParseFile($psFile, [ref]$tokens, [ref]$errors)
if ($errors.Count -eq 0) {
  Write-Host "OK - Nenhum erro de sintaxe" -ForegroundColor Green
} else {
  foreach ($e in $errors) {
    Write-Host "  ERRO linha $($e.Extent.StartLine): $($e.Message)" -ForegroundColor Red
  }
}
