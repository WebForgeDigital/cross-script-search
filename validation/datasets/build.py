import json
import hashlib
import unicodedata
from pathlib import Path

root = Path("validation")
raw = json.loads(
    (root / "sources/wikidata-raw.json").read_text()
)

categories = {
    "armenian-business": "business",
    "person": "person",
    "city": "city",
    "brand": "business",
    "product": "product",
}

scripts = {
    "hy": "Armenian",
    "ru": "Cyrillic",
    "en": "Latin",
}

documents = []
queries = []

for index, entity in enumerate(raw["entities"]):
    lang = ("hy", "ru", "en")[index % 3]

    document = {
        "id": entity["id"],
        "entityGroup": entity["id"],
        "text": entity["labels"][lang],
        "language": lang,
        "script": scripts[lang],
        "category": categories[entity["category"]],
        "split": "held-out",
        "sourceId": "wikidata",
    }

    documents.append(document)

def key(text):
    return unicodedata.normalize(
        "NFKC", text
    ).casefold().strip()

def add_query(text, lang, category, relevant, source):
    queries.append({
        "id": f"q-{len(queries)+1:04d}",
        "text": text,
        "language": lang,
        "category": category,
        "split": "held-out",
        "relevantDocumentIds": sorted(set(relevant)),
        "sourceId": source,
    })

for entity, document in zip(
    raw["entities"], documents
):
    text = document["text"]
    lang = document["language"]

    relevant = [
        d["id"] for d in documents
        if key(d["text"]) == key(text)
    ]

    add_query(
        text, lang,
        "original-script",
        relevant, "wikidata"
    )

    for other in ("hy", "ru", "en"):
        if other == lang:
            continue

        alias = entity["labels"][other]

        relevant = [
            d["id"]
            for e, d in zip(
                raw["entities"], documents
            )
            if any(
                key(label) == key(alias)
                for label in e["labels"].values()
            )
        ]

        add_query(
            alias, other,
            "cross-script",
            relevant, "wikidata"
        )

    letters = [
        i for i, char in enumerate(text)
        if char.isalpha()
    ]

    if len(letters) >= 5:
        pos = letters[len(letters) // 2]
        typo = text[:pos] + text[pos+1:]

        if not any(
            key(typo) == key(d["text"])
            and d["id"] != document["id"]
            for d in documents
        ):
            add_query(
                typo, lang,
                "typographical-error",
                [document["id"]],
                "synthetic-queries"
            )

for i in range(50):
    add_query(
        f"ZXQ Unlisted Entity {900000+i}",
        "en",
        "no-match",
        [],
        "synthetic-queries"
    )

dataset = {
    "version": "independent-pilot-v1.0.0",
    "sources": [
        {
            "id": "wikidata",
            "description": "Wikidata structured entity labels",
            "license": "CC0-1.0",
            "url": "https://www.wikidata.org/"
        },
        {
            "id": "synthetic-queries",
            "description": "Generated typo and negative queries",
            "license": "MIT"
        }
    ],
    "documents": documents,
    "queries": queries
}

path = root / "datasets/independent-pilot-v1.0.0.json"

payload = (
    json.dumps(
        dataset,
        ensure_ascii=False,
        indent=2
    ) + "\n"
).encode("utf-8")

if path.exists():
    raise SystemExit("Dataset already frozen")

path.write_bytes(payload)

manifest = {
    "version": dataset["version"],
    "sha256": hashlib.sha256(payload).hexdigest(),
    "documents": len(documents),
    "queries": len(queries),
    "sourceSha256": hashlib.sha256(
        (root / "sources/wikidata-raw.json").read_bytes()
    ).hexdigest()
}

(root / "datasets/manifest.json").write_text(
    json.dumps(manifest, indent=2) + "\n"
)

print(json.dumps(manifest, indent=2))
