@echo off
cd /d "%~dp0"
powershell.exe -NoProfile -STA -File ".\setup-qwen.ps1"
if errorlevel 1 pause
