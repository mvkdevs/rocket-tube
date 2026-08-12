<#
.SYNOPSIS
  Instala a extensao RocketTube no Chrome como unpacked
.DESCRIPTION
  Copia a extensao para %LOCALAPPDATA%\RocketTube\Extension\
  cria atalho no desktop e reinicia o Chrome com --load-extension
#>

$ErrorActionPreference = "Stop"

$ExtensionDir = "$env:LOCALAPPDATA\RocketTube\Extension"
$DesktopPath = [Environment]::GetFolderPath('Desktop')
$ShortcutPath = Join-Path $DesktopPath "RocketTube - Chrome.lnk"

Write-Host "=========================================" -ForegroundColor Cyan
Write-Host "  RocketTube - Instalador da Extensao" -ForegroundColor Cyan
Write-Host "=========================================" -ForegroundColor Cyan
Write-Host ""

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$ExtensionSource = Join-Path $ScriptDir "Extension" | Resolve-Path

Write-Host "[1/4] Verificando extensao..." -ForegroundColor Yellow
if (-not (Test-Path "$ExtensionSource\manifest.json")) {
  Write-Host "  ERRO: manifest.json nao encontrado em $ExtensionSource" -ForegroundColor Red
  Write-Host "  Execute 'pnpm build' na pasta extensions/rocketube/ primeiro." -ForegroundColor Red
  pause
  exit 1
}
Write-Host "  OK - manifest.json encontrado" -ForegroundColor Green

Write-Host "[2/4] Copiando extensao para local permanente..." -ForegroundColor Yellow
if (Test-Path $ExtensionDir) {
  Remove-Item -Recurse -Force $ExtensionDir
}
New-Item -ItemType Directory -Path $ExtensionDir -Force | Out-Null
Copy-Item -Recurse "$ExtensionSource\*" -Destination $ExtensionDir
Write-Host "  OK - Copiado para $ExtensionDir" -ForegroundColor Green

Write-Host "[3/4] Criando atalho no desktop..." -ForegroundColor Yellow
$ChromePaths = @(
  "${env:ProgramFiles}\Google\Chrome\Application\chrome.exe",
  "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe",
  "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe"
)

$ChromeExe = $null
foreach ($p in $ChromePaths) {
  if (Test-Path $p) { $ChromeExe = $p; break }
}

if (-not $ChromeExe) {
  Write-Host "  AVISO: Chrome nao encontrado nos caminhos padrao" -ForegroundColor Yellow
  Write-Host "  Tentando detectar pelo registro..." -ForegroundColor Yellow
  try {
    $reg = Get-ItemProperty "HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\chrome.exe" -ErrorAction Stop
    $ChromeExe = $reg."(default)"
  } catch {
    try {
      $reg = Get-ItemProperty "HKCU:\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\chrome.exe" -ErrorAction Stop
      $ChromeExe = $reg."(default)"
    } catch {
      Write-Host "  Chrome nao encontrado." -ForegroundColor Red
    }
  }
}

$ShortcutCreated = $false
if ($ChromeExe -and (Test-Path $ChromeExe)) {
  try {
    $WScriptShell = New-Object -ComObject WScript.Shell
    $Shortcut = $WScriptShell.CreateShortcut($ShortcutPath)
    $Shortcut.TargetPath = $ChromeExe
    $Shortcut.Arguments = '--load-extension="' + $ExtensionDir + '"'
    $Shortcut.Description = "RocketTube - Chrome com extensao"
    $Shortcut.Save()
    Write-Host "  OK - Atalho criado em: $ShortcutPath" -ForegroundColor Green
    $ShortcutCreated = $true
  } catch {
    Write-Host "  AVISO: Nao foi possivel criar o atalho: $($_.Exception.Message)" -ForegroundColor Yellow
  }
}

Write-Host ""
Write-Host "[4/4] Ativando extensao no Chrome..." -ForegroundColor Yellow
Write-Host ""
Write-Host "  O Chrome precisa reiniciar para carregar a extensao." -ForegroundColor White
Write-Host "  Suas abas serao salvas e restauradas automaticamente." -ForegroundColor White
Write-Host ""
$choice = Read-Host "  Deseja reiniciar o Chrome agora? (S/N)"

if ($choice -eq "S" -or $choice -eq "s") {
  Write-Host ""
  Write-Host "  Fechando Chrome..." -ForegroundColor Yellow
  try {
    Get-Process chrome -ErrorAction SilentlyContinue | Stop-Process -Force
    Write-Host "  Chrome fechado." -ForegroundColor Green
    Start-Sleep -Seconds 2
  } catch {
    Write-Host "  Chrome nao estava rodando." -ForegroundColor Green
  }

  Write-Host "  Iniciando Chrome com a extensao..." -ForegroundColor Yellow
  $extPath = $ExtensionDir
  if ($ChromeExe -and (Test-Path $ChromeExe)) {
    $psi = New-Object System.Diagnostics.ProcessStartInfo
    $psi.FileName = $ChromeExe
    $psi.Arguments = "--load-extension=`"$extPath`" --restore-last-session chrome://extensions"
    $psi.UseShellExecute = $false
    [System.Diagnostics.Process]::Start($psi) | Out-Null
    Write-Host "  OK - Chrome iniciado com a extensao carregada!" -ForegroundColor Green
  } else {
    $psi = New-Object System.Diagnostics.ProcessStartInfo
    $psi.FileName = "chrome.exe"
    $psi.Arguments = "--load-extension=`"$extPath`" --restore-last-session chrome://extensions"
    $psi.UseShellExecute = $false
    [System.Diagnostics.Process]::Start($psi) | Out-Null
  }
} else {
  Write-Host ""
  Write-Host "  OK, use o atalho no desktop quando quiser:" -ForegroundColor Yellow
  Write-Host "    $ShortcutPath" -ForegroundColor White
}

Write-Host ""
Write-Host "=========================================" -ForegroundColor Cyan
Write-Host "  Instalacao concluida!" -ForegroundColor Green
Write-Host "=========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "  A extensao foi carregada, mas e TEMPORARIA." -ForegroundColor Yellow
Write-Host "  Para instalar PERMANENTEMENTE (uma unica vez):" -ForegroundColor White
Write-Host ""
Write-Host "  1. No Chrome, va para:" -ForegroundColor White
Write-Host "     chrome://extensions" -ForegroundColor Cyan
Write-Host "  2. Ative o 'Modo do desenvolvedor'" -ForegroundColor White
Write-Host "     (canto superior direito)" -ForegroundColor White
Write-Host "  3. Clique em 'Carregar sem compactacao'" -ForegroundColor White
Write-Host "  4. Selecione a pasta:" -ForegroundColor White
Write-Host "     $ExtensionDir" -ForegroundColor Yellow
Write-Host ""
Write-Host "  Apos isso, a extensao vai funcionar" -ForegroundColor Green
Write-Host "  mesmo abrindo o Chrome normalmente." -ForegroundColor Green
Write-Host ""
Write-Host "  Dica: o atalho 'RocketTube - Chrome' no desktop" -ForegroundColor White
Write-Host "  funciona com ou sem instalacao permanente." -ForegroundColor White
Write-Host ""
pause
