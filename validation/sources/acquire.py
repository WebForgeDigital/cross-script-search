import json
import time
import urllib.parse
import urllib.request

from datetime import datetime, timezone
from pathlib import Path

ENDPOINT = "https://query.wikidata.org/sparql"

categories = {
    "armenian-business": """
        ?item wdt:P31/wdt:P279* wd:Q4830453;
              wdt:P17 wd:Q399.
    """,
    "person": """
        ?item wdt:P31 wd:Q5;
              wdt:P27 wd:Q159.
    """,
    "city": """
        ?item wdt:P31 wd:Q515.
    """,
    "brand": """
        ?item wdt:P31 wd:Q431289.
    """,
    "product": """
        ?item wdt:P31 wd:Q19723444.
    """,
}

records = []
seen = set()
requests = []

for category, pattern in categories.items():
    query = """
    SELECT DISTINCT ?item ?hy ?ru ?en WHERE {
        PATTERN
        ?item rdfs:label ?hy.
        FILTER(LANG(?hy) = "hy")
        ?item rdfs:label ?ru.
        FILTER(LANG(?ru) = "ru")
        ?item rdfs:label ?en.
        FILTER(LANG(?en) = "en")
    }
    ORDER BY ?item
    LIMIT 60
    """.replace("PATTERN", pattern)

    url = ENDPOINT + "?" + urllib.parse.urlencode({
        "query": query,
        "format": "json",
    })

    request = urllib.request.Request(
        url,
        headers={
            "Accept": "application/sparql-results+json",
            "User-Agent": (
                "WebForgeCrossScriptSearchResearch/0.1 "
                "(https://webforge.am)"
            ),
        },
    )

    print(f"Fetching {category}...", flush=True)

    try:
        with urllib.request.urlopen(
            request, timeout=90
        ) as response:
            data = json.load(response)
    except Exception as error:
        print(f"FAILED: {category}: {error}")
        requests.append({
            "category": category,
            "query": query,
            "error": str(error),
        })
        continue

    requests.append({
        "category": category,
        "query": query,
    })

    count = 0

    for row in data["results"]["bindings"]:
        qid = row["item"]["value"].rsplit("/", 1)[-1]

        if qid in seen:
            continue

        labels = {
            lang: row[lang]["value"].strip()
            for lang in ("hy", "ru", "en")
        }

        if not all(labels.values()):
            continue

        records.append({
            "id": qid,
            "category": category,
            "labels": labels,
            "source": f"https://www.wikidata.org/wiki/{qid}",
        })

        seen.add(qid)
        count += 1

        if count == 20:
            break

    print(f"{category}: {count}/20", flush=True)

    time.sleep(2)

output = {
    "source": ENDPOINT,
    "retrievedAt": datetime.now(timezone.utc).isoformat(),
    "requests": requests,
    "entities": records,
}

path = Path("validation/sources/wikidata-raw.json")

path.write_text(
    json.dumps(output, ensure_ascii=False, indent=2) + "\n",
    encoding="utf-8",
)

print("\n===== ACQUISITION SUMMARY =====")

for category in categories:
    count = sum(
        row["category"] == category
        for row in records
    )
    print(f"{category}: {count}")

print(f"Total unique entities: {len(records)}")
print(f"Saved: {path}")

if not records:
    raise SystemExit("No entities acquired")
