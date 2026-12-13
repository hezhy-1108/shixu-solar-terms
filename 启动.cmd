@echo off
setlocal
cd /d "%~dp0"
set "SHIXU_NODE="
for /f "delims=" %%F in ('where.exe node.exe 2^>nul') do if not defined SHIXU_NODE set "SHIXU_NODE=%%F"
if not defined SHIXU_NODE for /d %%D in ("%USERPROFILE%\.ai-manager\runtimes\node\*") do if exist "%%~fD\node.exe" set "SHIXU_NODE=%%~fD\node.exe"
if not defined SHIXU_NODE (
  echo Please install Node.js 18 or newer from https://nodejs.org/ and try again.
  pause
  exit /b 1
)
"%SHIXU_NODE%" launch.js
if errorlevel 1 pause
