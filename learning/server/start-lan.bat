@echo off
setlocal
cd /d "%~dp0"
title PyQuest (LAN)

where py >nul 2>nul
if not errorlevel 1 (
    py -3 launcher.py --lan %*
    goto :done
)
where python >nul 2>nul
if not errorlevel 1 (
    python launcher.py --lan %*
    goto :done
)
echo Python was not found. Install Python 3.11 or newer from https://www.python.org/downloads/
echo (tick "Add python.exe to PATH" in the installer), then double-click this file again.
pause
exit /b 1

:done
if errorlevel 1 (
    echo.
    echo PyQuest stopped with an error - see the messages above.
    pause
)
