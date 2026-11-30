@echo off
cd /d "%~dp0"
where node >nul 2>nul
if %errorlevel%==0 (
  node serve.mjs --open
) else (
  start "" "http://127.0.0.1:8765/"
  py -m http.server 8765 --bind 127.0.0.1
)
