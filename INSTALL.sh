#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"
PORT=8080

if [ -f "index.html" ]; then
    ENTRY="index.html"
elif [ -f "air-zh/index.html" ]; then
    ENTRY="air-zh/index.html"
else
    echo "Could not find index.html or air-zh/index.html in this folder."
    echo "Please run this script from the folder where you extracted the .zip."
    read -r -p "Press Enter to exit..." _
    exit 1
fi

echo "============================================"
echo " AIRKEY Calculation Engines - Local Install"
echo "============================================"
echo
echo "This starts a local web server so this folder"
echo "can be installed/used offline as an app."
echo "Leave this terminal window open while you use AIRKEY."
echo

SERVER_CMD=""
if command -v python3 >/dev/null 2>&1; then
    SERVER_CMD="python3 -m http.server $PORT"
elif command -v python >/dev/null 2>&1; then
    SERVER_CMD="python -m http.server $PORT"
elif command -v npx >/dev/null 2>&1; then
    SERVER_CMD="npx --yes serve -l $PORT ."
else
    echo "Neither Python nor Node.js was found on this computer."
    echo "Please install one of these free tools, then run INSTALL.sh again:"
    echo "  Python:  https://python.org"
    echo "  Node.js: https://nodejs.org"
    read -r -p "Press Enter to exit..." _
    exit 1
fi

echo "Starting local server: $SERVER_CMD"
$SERVER_CMD &
SERVER_PID=$!

cleanup() {
    echo
    echo "Stopping local server..."
    kill "$SERVER_PID" 2>/dev/null || true
}
trap cleanup EXIT INT TERM

sleep 2
URL="http://localhost:$PORT/$ENTRY"
if command -v open >/dev/null 2>&1; then
    open "$URL"
elif command -v xdg-open >/dev/null 2>&1; then
    xdg-open "$URL"
else
    echo "Open this address in your browser: $URL"
fi

echo
echo "If your browser did not open automatically, visit:"
echo "  $URL"
echo
echo "To install as an app: look for an Install icon in the address"
echo "bar, or the browser menu's 'Install app' / 'Add to Home Screen'"
echo "option, once the page has loaded."
echo
echo "Press Ctrl+C in this window to stop the local server."
wait "$SERVER_PID"
