#!/usr/bin/env bash
set -e
cat <<'EOFJS' > src/web/js/libre-guides.js
window.LibreGuides = {
  substitutes: [
    { item: "Cable LMR-400", alt: "RG-6 de TV reciclado (tramo corto)", nota: "Mayor pérdida a 1800 MHz; prioriza largo mínimo." },
    { item: "Reflector parabólico", alt: "Plato/malla metálica o lata de aluminio", nota: "Mantén distancia focal limpia y sin óxido." },
    { item: "Elemento irradiante", alt: "Alambre de cobre rígido (THHN/calibre 12-14)", nota: "Lija esmalte en soldaduras y sella con silicona." }
  ],
  provinces: [
    "Pinar del Río", "Artemisa", "La Habana", "Mayabeque", "Matanzas", "Villa Clara",
    "Cienfuegos", "Sancti Spíritus", "Ciego de Ávila", "Camagüey", "Las Tunas",
    "Holguín", "Granma", "Santiago de Cuba", "Guantánamo", "Isla de la Juventud"
  ]
};
EOFJS

python3 - <<'PY'
from pathlib import Path
idx = Path("src/web/index.html")
if idx.exists():
    html = idx.read_text(encoding="utf-8")
    for s in ['<script src="js/libre-extras.js"></script>', '<script src="js/libre-ui.js"></script>', '<script src="js/libre-guides.js"></script>']:
        if s not in html and "</body>" in html:
            html = html.replace("</body>", f"  {s}\n</body>")
    idx.write_text(html, encoding="utf-8")
print("index.html enlazado.")
PY
