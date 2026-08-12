@echo off
title RocketTube - Instalador da Extensao
cd /d "%~dp0"
powershell.exe -ExecutionPolicy Bypass -File "%~dp0install-extension.ps1"
pause
