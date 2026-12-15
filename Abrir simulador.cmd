@echo off
cd /d "%~dp0"
if exist "local\node.exe" (
  "local\node.exe" simulador\servidor.cjs --open
) else (
  node simulador\servidor.cjs --open
)
if errorlevel 1 pause
