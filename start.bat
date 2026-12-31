@echo off
title Alif's online groceries shopping
cd /d "%~dp0"
echo Starting Alif's online groceries shopping at http://localhost:5173 ...
start "" "http://localhost:5173"
npm.cmd run dev -- --port 5173
pause
