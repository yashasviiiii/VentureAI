@echo off
title VentureLens AI Runner
echo ===================================================
echo   VentureLens AI - Setup and Start Script
echo ===================================================

:: Run PowerShell script
powershell -ExecutionPolicy Bypass -File "%~dp0start.ps1"

pause
