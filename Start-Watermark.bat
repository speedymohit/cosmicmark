@echo off
cd /d "%~dp0"
if not exist node_modules\papaparse\papaparse.min.js (
  call npm.cmd ci --omit=optional --ignore-scripts --no-audit --no-fund
  if errorlevel 1 (pause & exit /b 1)
)
node build.mjs
if errorlevel 1 (pause & exit /b 1)
start "" /b node server.mjs
timeout /t 2 /nobreak >nul
start "" http://127.0.0.1:4874/
echo Keep this window open while using PDF Watermark.
pause >nul
