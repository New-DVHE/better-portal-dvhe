@echo off
rem Windows only runs signed PowerShell scripts by default, so this one is allowed for this run only (Bypass
rem applies to this window, nothing is changed on the computer). The script itself refuses any update whose
rem signature does not match the developer's key.
title Update Better Portal DVHE
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0update.ps1" & exit /b
