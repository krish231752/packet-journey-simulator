@echo off
REM Starts the prebuilt Packet Journey Simulator on http://localhost:8080 and opens it in Chrome.
cd /d "%~dp0"
set "URL=http://localhost:8080"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed.
  echo Either install Node.js 18+ from https://nodejs.org
  echo or open packet-journey-standalone.html directly in Chrome.
  pause
  exit /b 1
)

set "CHROME="
if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" set "CHROME=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
if not defined CHROME if exist "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" set "CHROME=%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
if not defined CHROME if exist "%LocalAppData%\Google\Chrome\Application\chrome.exe" set "CHROME=%LocalAppData%\Google\Chrome\Application\chrome.exe"

if defined CHROME (
  start "" "%CHROME%" "%URL%"
) else (
  start "" "%URL%"
)

node scripts\serve.mjs 8080
pause
