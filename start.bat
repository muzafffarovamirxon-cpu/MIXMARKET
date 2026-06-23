@echo off
set "NODE_PATH=%TEMP%\nodejs\node-v24.17.0-win-x64"
set "PATH=%NODE_PATH%;%PATH%"
echo MIX MARKET server ishga tushmoqda...
start "" "http://localhost:3000"
"%NODE_PATH%\node.exe" server.js
pause
