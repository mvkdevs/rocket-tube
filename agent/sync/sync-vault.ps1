<#
.SYNOPSIS
    Sincroniza arquivos entre o projeto RocketTube e o vault MvK Brain.
.DESCRIPTION
    Lê o sync-config.json e sincroniza os arquivos mapeados entre
    o diretório local do projeto e o vault do MvK Brain.
    Suporta sync local-to-vault e bidirecional.
.PARAMETER Direction
    Força uma direção específica (local-to-vault, vault-to-local, all).
    Default: processa todas as direções do config.
.PARAMETER DryRun
    Mostra o que seria feito sem executar.
.EXAMPLE
    .\sync-vault.ps1
    .\sync-vault.ps1 -DryRun
    .\sync-vault.ps1 -Direction local-to-vault
#>

param(
    [ValidateSet('local-to-vault', 'vault-to-local', 'all')]
    [string]$Direction = 'all',
    [switch]$DryRun
)

$ScriptPath = Split-Path -Parent $MyInvocation.MyCommand.Path
$ConfigPath = Join-Path $ScriptPath "sync-config.json"
$AgentRoot = Resolve-Path (Join-Path $ScriptPath "..\..")
$TimeStamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"

# Ensure logs directory exists
$LogDir = Join-Path $ScriptPath "logs"
if (-not (Test-Path $LogDir)) {
    New-Item -ItemType Directory -Path $LogDir -Force | Out-Null
}

$LogFile = Join-Path $LogDir "sync-$(Get-Date -Format 'yyyyMMdd-HHmmss').log"

function Write-Log {
    param([string]$Message)
    $logMessage = "[$(Get-Date -Format 'HH:mm:ss')] $Message"
    Write-Host $logMessage
    Add-Content -Path $LogFile -Value $logMessage
}

function Get-FileHashSafe {
    param([string]$Path)
    if (Test-Path $Path) {
        return (Get-FileHash -Path $Path -Algorithm MD5).Hash
    }
    return $null
}

function Sync-File {
    param(
        [string]$Source,
        [string]$Dest,
        [string]$Direction,
        [bool]$DryRun
    )

    if (-not (Test-Path $Source)) {
        Write-Log "WARN: Source not found: $Source"
        return
    }

    $sourceHash = Get-FileHashSafe $Source
    $destHash = Get-FileHashSafe $Dest

    if ($sourceHash -eq $destHash) {
        Write-Log "OK: Files identical: $(Split-Path $Source -Leaf)"
        return
    }

    if ($DryRun) {
        Write-Log "DRY-RUN: Would copy $Source -> $Dest"
        return
    }

    $destDir = Split-Path $Dest -Parent
    if (-not (Test-Path $destDir)) {
        New-Item -ItemType Directory -Path $destDir -Force | Out-Null
    }

    Copy-Item -Path $Source -Destination $Dest -Force
    Write-Log "SYNCED: $(Split-Path $Source -Leaf) -> $Dest"
}

# --- Main ---
Write-Log "=========================================="
Write-Log "RocketTube Sync - Started at $TimeStamp"
Write-Log "Config: $ConfigPath"
Write-Log "Direction: $Direction"
Write-Log "=========================================="

if (-not (Test-Path $ConfigPath)) {
    Write-Log "ERROR: Config file not found: $ConfigPath"
    exit 1
}

$config = Get-Content $ConfigPath | ConvertFrom-Json
$localRoot = $config.localRoot
$vaultRoot = $config.vaultRoot

$synced = 0
$errors = 0

foreach ($mapping in $config.mappings) {
    $localPath = Join-Path $localRoot $mapping.local
    $vaultPath = Join-Path $vaultRoot $mapping.vault
    $mappingDirection = $mapping.direction

    Write-Log "--- Processing: $($mapping.description) ($mappingDirection) ---"

    switch ($mappingDirection) {
        "local-to-vault" {
            if ($Direction -in @('local-to-vault', 'all')) {
                Sync-File -Source $localPath -Dest $vaultPath -Direction $mappingDirection -DryRun $DryRun
                if ($?) { $synced++ } else { $errors++ }
            }
        }
        "vault-to-local" {
            if ($Direction -in @('vault-to-local', 'all')) {
                Sync-File -Source $vaultPath -Dest $localPath -Direction $mappingDirection -DryRun $DryRun
                if ($?) { $synced++ } else { $errors++ }
            }
        }
        "bidirectional" {
            if ($Direction -in @('local-to-vault', 'all')) {
                Sync-File -Source $localPath -Dest $vaultPath -Direction $mappingDirection -DryRun $DryRun
            }
            if ($Direction -in @('vault-to-local', 'all')) {
                Sync-File -Source $vaultPath -Dest $localPath -Direction $mappingDirection -DryRun $DryRun
            }
            if ($?) { $synced++ } else { $errors++ }
        }
    }
}

Write-Log "=========================================="
Write-Log "Sync completed at $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')"
Write-Log "Files processed: $synced | Errors: $errors"
Write-Log "Log saved to: $LogFile"
Write-Log "=========================================="

if ($DryRun) {
    Write-Host ""
    Write-Host "DRY RUN COMPLETE - No files were modified." -ForegroundColor Yellow
}
