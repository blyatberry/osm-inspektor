#!/usr/bin/env bash
# Startet einen lokalen Webserver und oeffnet die App im Browser.
cd "$(dirname "$0")"
PORT="${1:-8000}"
echo "OSM Objekt-Inspektor:  http://localhost:$PORT/"
( sleep 1; xdg-open "http://localhost:$PORT/" >/dev/null 2>&1 ) &
exec python3 -m http.server "$PORT"
