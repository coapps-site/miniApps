@echo off
setlocal
cd /d "%~dp0"
set PORT=8080

if exist "index.html" (
    set ENTRY=index.html
) else if exist "air-zh\index.html" (
    set ENTRY=air-zh/index.html
) else (
    echo Could not find index.html or air-zh\index.html in this folder.
    echo Please run this file from the folder where you extracted the .zip.
    pause
    exit /b 1
)

echo ============================================
echo  AIRKEY Calculation Engines - Local Install
echo ============================================
echo.
echo This window starts a local web server so this
echo folder can be installed/used offline as an app.
echo Leave this window open while you use AIRKEY.
echo.

where python >nul 2>&1
if %errorlevel%==0 (
    echo Starting local server with Python on port %PORT% ...
    start "AIRKEY Local Server (close this window to stop)" cmd /k python -m http.server %PORT%
    goto :openbrowser
)

where python3 >nul 2>&1
if %errorlevel%==0 (
    echo Starting local server with Python on port %PORT% ...
    start "AIRKEY Local Server (close this window to stop)" cmd /k python3 -m http.server %PORT%
    goto :openbrowser
)

where npx >nul 2>&1
if %errorlevel%==0 (
    echo Starting local server with Node.js on port %PORT% ...
    start "AIRKEY Local Server (close this window to stop)" cmd /k npx --yes serve -l %PORT% .
    goto :openbrowser
)

echo.
echo Neither Python nor Node.js was found on this computer.
echo Please install one of these free tools, then run INSTALL.bat again:
echo   Python:  https://python.org
echo   Node.js: https://nodejs.org
echo.
pause
exit /b 1

:openbrowser
echo Waiting for the server to start...
timeout /t 2 /nobreak >nul
start "" http://localhost:%PORT%/%ENTRY%

echo.
echo If your browser did not open automatically, visit this address:
echo   http://localhost:%PORT%/%ENTRY%
echo.
echo To install as an app: look for an "Install" icon in the address
echo bar, or the browser menu's "Install app" / "Add to Home Screen"
echo option, once the page has loaded.
echo.
echo To stop the local server later, close the other window titled
echo "AIRKEY Local Server".
echo.
pause
