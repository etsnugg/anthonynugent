#!/bin/bash
# Double-clic : lance le site en local. Ferme cette fenêtre pour l'arrêter.
cd "$(dirname "$0")" || exit 1
export PATH="$PWD/.outils/node/bin:$PATH" NEXT_TELEMETRY_DISABLED=1 NODE_OPTIONS=--no-deprecation
if curl -s -o /dev/null --max-time 2 http://localhost:3000; then
  echo "Une page répond déjà sur http://localhost:3000. Le site est sans doute déjà lancé."
  exit 0
fi
echo "Site : http://localhost:3000"
echo "Admin : http://localhost:3000/admin"
exec node node_modules/next/dist/bin/next dev -H localhost -p 3000
