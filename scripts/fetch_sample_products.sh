#!/usr/bin/env bash
set -euo pipefail
DEST="apps/storefront/public/products"
mkdir -p "$DEST"
while IFS='|' read -r file url; do
  curl -fsSL "$url" -o "$DEST/$(basename "$file")"
done <<'EOF'
products/ks-obs-01-deep-slate.jpg|https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1200&q=80
products/ks-obs-slv-silver.jpg|https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=1200&q=80
products/va-storm-m-ink-navy.jpg|https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=1200&q=80
products/mx-key-rgb-graphite.jpg|https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=1200&q=80
products/edc-sling-8l-black.jpg|https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1200&q=80
products/zn-desk-bam-bamboo.jpg|https://images.unsplash.com/photo-1593062096033-9a26b09da705?auto=format&fit=crop&w=1200&q=80
products/aero-run-blk-black.jpg|https://images.unsplash.com/photo-1491553895911-0055eca6402d?auto=format&fit=crop&w=1200&q=80
products/aero-run-cbl-cobalt.jpg|https://images.unsplash.com/photo-1511556532299-8f662fc26c06?auto=format&fit=crop&w=1200&q=80
products/ts-flask-32-slate-steel.jpg|https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=1200&q=80
products/hb-light-4k-matte-black.jpg|https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1200&q=80
EOF