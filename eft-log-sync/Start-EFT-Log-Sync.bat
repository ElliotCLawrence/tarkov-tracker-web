@echo off
title Tarkov Tracker - EFT Log Sync
echo Starting Escape from Tarkov Log Sync on http://localhost:41337 ...
node "%~dp0eft-log-watcher.mjs"
pause
