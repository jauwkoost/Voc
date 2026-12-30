#!/bin/sh
# Haalt de nieuwste versie op en start de site opnieuw
set -e
cd "$(dirname "$0")"
git pull --ff-only
docker compose up -d --build
docker image prune -f >/dev/null
echo "Klaar. De site draait."
