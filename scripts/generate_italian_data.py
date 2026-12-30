#!/usr/bin/env python3
"""
Genera src/data/dictionary.json espandendo /usr/share/hunspell/it_IT.dic e .aff
e verifica commonWords.ts, ladderThemes.ts e snakeThemes.ts con --verify.
"""

from __future__ import annotations

import json
import re
import sys
import unicodedata
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
AFF_PATH = Path("/usr/share/hunspell/it_IT.aff")
DIC_PATH = Path("/usr/share/hunspell/it_IT.dic")
OUT_JSON = ROOT / "src" / "data" / "dictionary.json"

COMMON_TS = ROOT / "src" / "data" / "commonWords.ts"
LADDER_TS = ROOT / "src" / "data" / "ladderThemes.ts"
SNAKE_TS = ROOT / "src" / "data" / "snakeThemes.ts"

LENGTHS = (4, 5, 6, 7, 8)
PURE_AZ = re.compile(r"^[A-Z]+$")


def normalize_word(raw: str) -> str:
    nfkd = unicodedata.normalize("NFKD", raw)
    stripped = "".join(ch for ch in nfkd if not unicodedata.combining(ch))
    return stripped.upper()


def parse_aff(aff_path: Path):
    pfx: dict[str, tuple[bool, list[tuple[str, str, re.Pattern[str]]]]] = {}
    sfx: dict[str, tuple[bool, list[tuple[str, str, re.Pattern[str]]]]] = {}

    headers: dict[tuple[str, str], tuple[bool, int]] = {}
    rules: dict[tuple[str, str], list[tuple[str, str, re.Pattern[str]]]] = defaultdict(list)

    with aff_path.open("r", encoding="utf-8", errors="ignore") as f:
        for raw in f:
            line = raw.strip()
            if not line or line.startswith("#"):
                continue
            parts = line.split()
            kind = parts[0]
            if kind not in ("PFX", "SFX") or len(parts) < 4:
                continue
            flag = parts[1]
            key = (kind, flag)
            if key not in headers and parts[2] in ("Y", "N") and parts[3].isdigit():
                headers[key] = (parts[2] == "Y", int(parts[3]))
                continue
            if len(parts) < 5:
                continue
            strip_str = "" if parts[2] == "0" else parts[2]
            add_raw = parts[3]
            if add_raw == "0":
                add_str = ""
            else:
                add_str = add_raw.split("/")[0]
            cond_str = parts[4]
            if cond_str == ".":
                cond_re = re.compile(".*")
            else:
                try:
                    if kind == "SFX":
                        cond_re = re.compile(f"(?:{cond_str})$")
                    else:
                        cond_re = re.compile(f"^(?:{cond_str})")
                except re.error:
                    continue
            rules[key].append((strip_str, add_str, cond_re))

    for (kind, flag), rule_list in rules.items():
        cross = headers.get((kind, flag), (False, 0))[0]
        if kind == "PFX":
            pfx[flag] = (cross, rule_list)
        else:
            sfx[flag] = (cross, rule_list)

    return pfx, sfx


def expand_hunspell(dic_path: Path, aff_path: Path) -> dict[int, set[str]]:
    pfx, sfx = parse_aff(aff_path)
    words_by_len: dict[int, set[str]] = {n: set() for n in LENGTHS}

    def add_candidate(w: str):
        if "'" in w or "-" in w or " " in w or "." in w:
            return
        if not w or w[0].isupper():
            return
        norm = normalize_word(w)
        n = len(norm)
        if n in words_by_len and PURE_AZ.match(norm):
            words_by_len[n].add(norm)

    with dic_path.open("r", encoding="utf-8", errors="ignore") as f:
        next(f, None)  # skip count line
        for raw in f:
            line = raw.strip()
            if not line or line.startswith("/") or line.startswith("#"):
                continue
            token = line.split("\t")[0].split(" ")[0]
            if "/" in token:
                stem, flag_str = token.split("/", 1)
            else:
                stem, flag_str = token, ""

            if not stem or stem[0].isupper():
                continue

            add_candidate(stem)
            if not flag_str:
                continue

            active_pfx = []
            active_sfx = []
            for ch in flag_str:
                if ch in pfx:
                    active_pfx.append(ch)
                if ch in sfx:
                    active_sfx.append(ch)

            pfx_forms = []
            for fl in active_pfx:
                cross, rlist = pfx[fl]
                for strip_s, add_s, cond_re in rlist:
                    if not cond_re.search(stem):
                        continue
                    if strip_s and not stem.startswith(strip_s):
                        continue
                    res = add_s + stem[len(strip_s):]
                    add_candidate(res)
                    if cross:
                        pfx_forms.append(res)

            for fl in active_sfx:
                cross, rlist = sfx[fl]
                for strip_s, add_s, cond_re in rlist:
                    if not cond_re.search(stem):
                        continue
                    if strip_s and not stem.endswith(strip_s):
                        continue
                    base_part = stem[: len(stem) - len(strip_s)] if strip_s else stem
                    res = base_part + add_s
                    add_candidate(res)
                    if cross and pfx_forms:
                        for pf in pfx_forms:
                            if not cond_re.search(pf):
                                continue
                            if strip_s and not pf.endswith(strip_s):
                                continue
                            bp = pf[: len(pf) - len(strip_s)] if strip_s else pf
                            add_candidate(bp + add_s)

    return words_by_len


def extract_ts_quoted_arrays(text: str, var_name: str) -> list[str]:
    m = re.search(rf"export\s+const\s+{var_name}\b[^=]*=\s*\[(.*?)\];", text, re.S)
    if not m:
        return []
    return re.findall(r"'([A-Za-zÀ-ÿ]+)'", m.group(1))


def extract_common_words() -> dict[int, list[str]]:
    res: dict[int, list[str]] = {}
    if not COMMON_TS.exists():
        return res
    text = COMMON_TS.read_text(encoding="utf-8")
    for n in (4, 5, 6, 7):
        res[n] = [normalize_word(w) for w in extract_ts_quoted_arrays(text, f"COMMON_{n}")]
    return res


def extract_ladder_themes() -> list[tuple[str, list[str]]]:
    if not LADDER_TS.exists():
        return []
    text = LADDER_TS.read_text(encoding="utf-8")
    pattern = re.compile(
        r"id:\s*'([^']+)'.*?words:\s*\[\s*'([^']+)'\s*,\s*'([^']+)'\s*,\s*'([^']+)'\s*,\s*'([^']+)'\s*,\s*'([^']+)'\s*\]",
        re.S,
    )
    out = []
    for m in pattern.finditer(text):
        out.append((m.group(1), [normalize_word(m.group(i)) for i in range(2, 7)]))
    return out


def extract_snake_themes() -> list[tuple[str, int, int, str, list[str]]]:
    if not SNAKE_TS.exists():
        return []
    text = SNAKE_TS.read_text(encoding="utf-8")
    blocks = re.findall(r"\{[^{}]*id:\s*'[^']+'[^{}]*spangram:[^{}]*\}", text, re.S)
    out = []
    for b in blocks:
        tid = re.search(r"id:\s*'([^']+)'", b)
        rows = re.search(r"rows:\s*(\d+)", b)
        cols = re.search(r"cols:\s*(\d+)", b)
        span = re.search(r"spangram:\s*'([^']+)'", b)
        words_m = re.search(r"words:\s*\[([^\]]+)\]", b)
        if not (tid and rows and cols and span and words_m):
            continue
        wlist = [normalize_word(w) for w in re.findall(r"'([^']+)'", words_m.group(1))]
        out.append((tid.group(1), int(rows.group(1)), int(cols.group(1)), normalize_word(span.group(1)), wlist))
    return out


def main():
    verify_mode = "--verify" in sys.argv
    print(f"Parsing Hunspell {DIC_PATH} & {AFF_PATH} ...")
    words_by_len = expand_hunspell(DIC_PATH, AFF_PATH)

    for n in LENGTHS:
        print(f"  Hunspell {n} lettere: {len(words_by_len[n])}")

    common = extract_common_words()
    ladder = extract_ladder_themes()
    snakes = extract_snake_themes()

    errors: list[str] = []
    warnings: list[str] = []

    if verify_mode:
        # Check common words
        for n, wlist in common.items():
            seen = set()
            missing = []
            dups = []
            bad_len = []
            for w in wlist:
                if w in seen:
                    dups.append(w)
                seen.add(w)
                if len(w) != n or not PURE_AZ.match(w):
                    bad_len.append(w)
                elif w not in words_by_len[n]:
                    missing.append(w)
            print(f"  COMMON_{n}: {len(wlist)} parole (uniche: {len(seen)}, fuori hunspell: {len(missing)}, dup: {len(dups)}, err len: {len(bad_len)})")
            if bad_len:
                errors.append(f"COMMON_{n} lunghezza/caratteri errati: {bad_len}")
            if dups:
                warnings.append(f"COMMON_{n} duplicati: {dups[:15]}")
            if missing:
                warnings.append(f"COMMON_{n} non in hunspell ({len(missing)}): {missing[:25]}")

        # Check ladder themes
        print(f"  LADDER themes: {len(ladder)}")
        if len(ladder) < 220:
            errors.append(f"Servono almeno 220 temi Scaletta, trovati {len(ladder)}")
        for tid, wlist in ladder:
            expected = [4, 5, 6, 7, 8]
            for w, exp in zip(wlist, expected):
                if len(w) != exp or not PURE_AZ.match(w):
                    errors.append(f"LADDER '{tid}': parola '{w}' ha lunghezza {len(w)} invece di {exp}")
                elif w not in words_by_len[exp]:
                    warnings.append(f"LADDER '{tid}': '{w}' non in hunspell (verrà comunque inclusa nel dizionario)")
            if len(set(wlist)) != 5:
                errors.append(f"LADDER '{tid}': duplicati in {wlist}")

        # Check snake themes
        print(f"  SNAKE themes: {len(snakes)}")
        if len(snakes) < 160:
            errors.append(f"Servono almeno 160 temi Serpente, trovati {len(snakes)}")
        for tid, rows, cols, span, wlist in snakes:
            total = len(span) + sum(len(w) for w in wlist)
            target = rows * cols
            if total != target:
                errors.append(f"SNAKE '{tid}': somma caratteri {total} != {rows}x{cols}={target} ({span}, {wlist})")
            for w in [span] + wlist:
                if not PURE_AZ.match(w):
                    errors.append(f"SNAKE '{tid}': parola non A-Z '{w}'")
                elif len(w) in words_by_len and w not in words_by_len[len(w)]:
                    warnings.append(f"SNAKE '{tid}': '{w}' ({len(w)}) non in hunspell")
            if len(set([span] + wlist)) != 1 + len(wlist):
                errors.append(f"SNAKE '{tid}': parole duplicate in {[span] + wlist}")

    # Merge curated words into dictionary so every game word is always accepted
    for n, wlist in common.items():
        for w in wlist:
            if len(w) == n and PURE_AZ.match(w):
                words_by_len[n].add(w)
    for _, wlist in ladder:
        for w in wlist:
            if len(w) in words_by_len and PURE_AZ.match(w):
                words_by_len[len(w)].add(w)
    for _, _, _, span, wlist in snakes:
        for w in [span] + wlist:
            if len(w) in words_by_len and PURE_AZ.match(w):
                words_by_len[len(w)].add(w)

    # Write compact dictionary JSON
    payload = {str(n): " ".join(sorted(words_by_len[n])) for n in LENGTHS}
    OUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    OUT_JSON.write_text(json.dumps(payload, separators=(",", ":")), encoding="utf-8")
    size_kb = OUT_JSON.stat().st_size / 1024
    print(f"Wrote {OUT_JSON} ({size_kb:.1f} KB)")
    for n in LENGTHS:
        print(f"  Totale finale {n} lettere: {len(words_by_len[n])}")

    if warnings:
        print(f"\nWARNINGS ({len(warnings)}):")
        for msg in warnings[:30]:
            print("  !", msg)
    if errors:
        print(f"\nERRORS ({len(errors)}):")
        for msg in errors:
            print("  X", msg)
        sys.exit(1)

    if verify_mode:
        print("\nVerifica completata senza errori!")


if __name__ == "__main__":
    main()
