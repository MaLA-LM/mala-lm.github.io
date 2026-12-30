"""Rebuild directions.js, the data behind the language lookup on the FineOPUS page.

Reads the per-direction counts published with FineOPUS Stage 6 and checks which
directions have Parquet files in the Hugging Face repository.
Run again after changing the hosted files:  python3 FineOPUS/build_directions.py
"""
import csv
import datetime
import io
import json
import pathlib
import urllib.request

REPO = "MaLA-LM/FineOPUS-Filtered-Stage6"


def get(url):
    with urllib.request.urlopen(url, timeout=120) as response:
        return response.read().decode("utf-8")


files = json.loads(get(f"https://huggingface.co/api/datasets/{REPO}"))["siblings"]
hosted = {f["rfilename"].split("/")[0] for f in files if f["rfilename"].endswith(".parquet")}
stats = get(f"https://huggingface.co/datasets/{REPO}/resolve/main/filter_stats.csv")
rows = list(csv.DictReader(io.StringIO(stats)))

pairs = [row["lang_pair"].split("-") for row in rows]
tags = sorted({tag for pair in pairs for tag in pair})
index = {tag: i for i, tag in enumerate(tags)}
# Each direction: source tag, target tag, sentence pairs, 1 if the files are hosted
directions = [
    [index[src], index[tgt], int(row["rows_after"]), int(row["lang_pair"] in hosted)]
    for (src, tgt), row in zip(pairs, rows)
]

data = {"checked": datetime.date.today().isoformat(), "tags": tags, "directions": directions}
out = pathlib.Path(__file__).with_name("directions.js")
out.write_text("window.FINEOPUS_DIRECTIONS=" + json.dumps(data, separators=(",", ":")) + ";\n")
print(f"{len(tags)} tags, {len(rows)} directions, {sum(d[3] for d in directions)} hosted, "
      f"{sum(d[2] for d in directions):,} pairs -> {out} ({out.stat().st_size / 1e3:.0f} kB)")
