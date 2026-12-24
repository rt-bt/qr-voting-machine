@echo off
title QR Electronic Voting Machine
cd /d "%~dp0"

where python >nul 2>nul
if %ERRORLEVEL%==0 (
  echo Starting local server for camera QR scanning...
  start "" "http://localhost:8765"
  python -m http.server 8765
  exit /b
)

where py >nul 2>nul
if %ERRORLEVEL%==0 (
  echo Starting local server for camera QR scanning...
  start "" "http://localhost:8765"
  py -m http.server 8765
  exit /b
)

echo Starting built-in Windows local server for camera QR scanning...
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0server.ps1"
