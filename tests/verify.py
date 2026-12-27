import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

REQUIRED_FILES = [
    "index.html",
    "vercel.json",
    "css/viagem.css",
    "js/packing-rules.js",
    "js/presets.js",
    "js/storage.js",
    "js/app.js",
    "README.md",
    "LICENSE",
    ".gitignore",
]

FORBIDDEN_PATTERNS = [
    r"<script(?![^>]*\bsrc=)[^>]*>",
    r"\bon[a-z]+\s*=",
    r"http://",
    r"\beval\s*\(",
    r"new\s+Function\s*\(",
    r"document\.write\s*\(",
    r"javascript:",
    r"\.innerHTML\b",
    r"\.outerHTML\b",
    r"\.insertAdjacentHTML\b",
]


def main() -> int:
    checks = []

    def check(name: str, ok: bool, detail: str = "") -> None:
        checks.append((name, ok, detail))
        status = "OK" if ok else "FALHA"
        print(f"[{status}] {name}" + (f" - {detail}" if detail else ""))

    for rel in REQUIRED_FILES:
        check(f"arquivo:{rel}", (ROOT / rel).is_file())

    vercel_data = json.loads((ROOT / "vercel.json").read_text(encoding="utf-8"))
    headers = vercel_data["headers"][0]["headers"]
    header_keys = {h["key"] for h in headers}
    check("vercel:csp", "Content-Security-Policy" in header_keys)
    check("vercel:hsts", "Strict-Transport-Security" in header_keys)
    check("vercel:nosniff", "X-Content-Type-Options" in header_keys)
    check("vercel:frame", "X-Frame-Options" in header_keys)

    html = (ROOT / "index.html").read_text(encoding="utf-8")
    css = (ROOT / "css/viagem.css").read_text(encoding="utf-8")
    js_all = "\n".join(
        (ROOT / p).read_text(encoding="utf-8")
        for p in ["js/packing-rules.js", "js/presets.js", "js/storage.js", "js/app.js"]
    )
    code_bundle = html + "\n" + css + "\n" + js_all

    for pat in FORBIDDEN_PATTERNS:
        target = html if pat in (FORBIDDEN_PATTERNS[0], FORBIDDEN_PATTERNS[1]) else code_bundle
        found = re.search(pat, target, re.IGNORECASE)
        check(f"seguranca:{pat}", found is None)

    check("css:media_print", "@media print" in css)
    check("storage:import_limit", "MAX_IMPORT_BYTES" in (ROOT / "js/storage.js").read_text(encoding="utf-8"))
    check("packing:climates", all(c in (ROOT / "js/packing-rules.js").read_text(encoding="utf-8") for c in ["praia", "frio", "cidade", "trabalho"]))

    failed = [c for c in checks if not c[1]]
    print(f"\nResumo: {len(checks) - len(failed)}/{len(checks)} verificacoes aprovadas.")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
