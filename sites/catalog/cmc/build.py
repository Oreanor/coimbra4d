"""Rebuild the reviewed CMC 2009 comparison. Stdlib only, run from anywhere."""
from collections import Counter, defaultdict
from pathlib import Path
import csv
import gzip
import json

HERE = Path(__file__).resolve().parent
DOCS = HERE.parents[1]
APP = DOCS.parent / "data"
TIMELINE = DOCS / "coimbra-timeline"
LEADS = TIMELINE / "cards"
STATUS = {
    "missing": "Нет привязки",
    "check": "Связь под вопросом",
    "outline": "Только опознанный контур",
    "list": "Только список",
    "card": "Есть карточка",
    "scene": "Есть элемент сцены",
}
GROUPS = {"A": "В первую очередь", "B": "Ансамбли и ландшафт",
          "C": "Кинты", "D": "Подступы к городу", "X": "Проверка известных мест"}


def read(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))


def manual(name, length):
    data = {}
    for line in (HERE / name).read_text(encoding="utf-8").splitlines():
        if line.startswith("#") or not line.strip():
            continue
        key, *rest = line.split("|")
        code = str(180000 + int(key))
        assert code not in data and len(rest) <= length, line
        data[code] = rest + [""] * (length - len(rest))
    return data


def write_tsv(filename, rows):
    with (HERE / filename).open("w", encoding="utf-8-sig", newline="") as out:
        writer = csv.DictWriter(out, fieldnames=list(rows[0]), delimiter="\t", lineterminator="\n")
        writer.writeheader()
        writer.writerows(rows)


def index_sources():
    paths = defaultdict(list)
    for path in sorted((APP / "cards").glob("*.json")):
        paths[path.stem].append(path)
    for path in [APP / "sites.json", LEADS / "list-town.json", LEADS / "list-estates.json",
                 *sorted((LEADS / "old-houses").glob("*/list.json"))]:
        raw = read(path)
        for record in (raw if isinstance(raw, list) else raw["houses"]):
            paths[record["id"]].append(path)
    for path in sorted((LEADS / "old-houses").glob("*/*.json")):
        if path.name != "list.json":
            paths[path.stem].append(path)
    return paths


def main():
    grouped = defaultdict(list)
    with (HERE.parent / "municipal.tsv").open(encoding="utf-8-sig") as source:
        for record in csv.DictReader(source, delimiter="\t"):
            grouped[record["inventory"]].append(record)
    assert len(grouped) == 406
    assert {k: len(v) for k, v in grouped.items() if len(v) > 1} == {"180435": 3}
    links = manual("links.txt", 4)
    picks = manual("priority.txt", 3)
    assert (links.keys() | picks.keys()) <= grouped.keys()

    index = index_sources()
    named = {kind: {r["id"] for r in read(APP / (filename + ".json"))}
             for kind, filename in {"m": "monuments", "s": "streets", "w": "walls", "g": "greens"}.items()}
    assert (DOCS.parent / "lib/town/aqueduct.ts").is_file()
    named["a"] = {"aqueduct"}
    with gzip.open(APP / "outlines.json.gz", "rt", encoding="utf8") as src:
        outlines = json.load(src)["houses"]
    assert outlines[6405][3:] == [371, -2077, 435, -2086, 421, -2159, 362, -2150], "Recheck CMC 180400"
    named["f"] = {str(i) for i in range(len(outlines))}
    tags = read(TIMELINE / "data-in/house-tags.json")["houses"]
    for ix, address in [(12, "Rua do Brasil 49"), (114, "Rua do Brasil 41"),
                        (129, "Rua Padre Manuel da Nóbrega 176"), (235, "Rua Padre Manuel da Nóbrega 186")]:
        assert tags[ix][2] == address, f"Recheck outline {ix} and its address"

    audit = []
    for code, records in grouped.items():
        rec = records[0]
        ids, geo, flag, note = links.get(code, [""] * 4)
        group, pdm, task = picks.get(code, [""] * 3)
        assert flag in ("", "?") and (not group or group in GROUPS)
        paths = []
        for ident in ids.split():
            assert ident in index, (code, ident)
            paths.extend(p.relative_to(DOCS.parent).as_posix() for p in index[ident])
        for key in geo.split():
            kind, ident = key.split(":")
            assert ident in named[kind], (code, key)
        if flag:
            status = "check"
        elif any(not key.startswith("f:") for key in geo.split()):
            status = "scene"
        elif geo:
            status = "outline"
        elif any(p.startswith("data/cards/") or
                 ("/old-houses/" in p and not p.endswith("/list.json")) for p in paths):
            status = "card"
        elif ids:
            status = "list"
        else:
            status = "missing"
        if group:
            assert (group == "X") == (status != "missing"), (code, group, status)
        auto = sorted({i for r in records for i in r["possible_ids"].split(" | ") if i})
        audit.append(dict(
            inventory=code, status=status, label=STATUS[status], priority=group,
            freguesia=" / ".join(r["freguesia"] for r in records),
            place_and_object=rec["place_and_object"], map_no=rec["map_no"],
            pdf_page=" / ".join(r["pdf_page"] for r in records), pdm_2024_lead=pdm,
            codes=rec["codes"], project_ids=ids, geometry=geo,
            check_next=task, rationale=note, source_files=" | ".join(dict.fromkeys(paths)),
            auto_unverified=" | ".join(auto)))

    missing = [row for row in audit if row["status"] == "missing"]
    priority = sorted((r for r in audit if r["priority"]), key=lambda r: list(picks).index(r["inventory"]))
    print("All", len(audit), Counter(r["status"] for r in audit))
    print("Selected", Counter(r["priority"] for r in priority), "Missing by type", Counter(r["codes"][0] for r in missing))
    print("Previous suggestions", Counter((bool(r["auto_unverified"]), r["status"]) for r in audit))
    print("In lists", len(index), "Outlines", len(outlines), "Named monuments", len(named["m"]))
    write_tsv("audit.tsv", audit)
    write_tsv("absent.tsv", missing)
    write_tsv("priority.tsv", priority)
    skeleton = (HERE / "template.html").read_text(encoding="utf-8")
    bundle = json.dumps([audit, STATUS, GROUPS, list(picks)], ensure_ascii=False, separators=(",", ":"))
    assert skeleton.count("/*RESULTS*/") == 1
    (HERE / "index.html").write_text(skeleton.replace("/*RESULTS*/", bundle.replace("<", r"\u003c")),
                                     encoding="utf-8")


if __name__ == "__main__":
    main()
