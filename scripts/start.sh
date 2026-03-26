#!/bin/sh
# Auto-selects Node 20 via nvm if current version is unsupported (requires >=20 <24)

NODE_MAJOR=$(node -e "process.stdout.write(String(parseInt(process.versions.node)))" 2>/dev/null)

if [ -n "$NODE_MAJOR" ] && [ "$NODE_MAJOR" -ge 20 ] && [ "$NODE_MAJOR" -lt 24 ]; then
  exec npx expo start "$@"
fi

# Try nvm
NVM_DIR="${NVM_DIR:-$HOME/.nvm}"
if [ -s "$NVM_DIR/nvm.sh" ]; then
  . "$NVM_DIR/nvm.sh"
  # Use Node 20 if available, otherwise install it
  if nvm ls 20 2>/dev/null | grep -q "v20"; then
    nvm use 20 --silent
  else
    echo "[Box Timer] Installing Node 20..."
    nvm install 20
    nvm use 20 --silent
  fi
  exec npx expo start "$@"
fi

# Try direct path to nvm Node 20
for dir in "$HOME/.nvm/versions/node"/v20.*; do
  if [ -x "$dir/bin/node" ]; then
    export PATH="$dir/bin:$PATH"
    exec npx expo start "$@"
  fi
done

echo "[Box Timer] Could not find Node 20. Please run: nvm install 20"
exit 1
