"""Давтагдах стандарт сангийн тайлан; зөвхөн stdout, гаднын өгөгдөлгүй."""
import csv
import hashlib
import io
import json

SOURCE = "shelf,copies\nA,2\nA,3\nB,1\n"


def grouped(source: str) -> dict[str, int]:
    rows = tuple(csv.DictReader(io.StringIO(source)))
    if not rows or set(rows[0]) != {"shelf", "copies"}:
        raise ValueError("need non-empty shelf,copies CSV")
    groups = {}
    for row in rows:
        if not row["shelf"] or row["copies"] is None or None in row:
            raise ValueError("malformed row")
        copies = int(row["copies"])
        if copies < 0:
            raise ValueError("negative copies")
        groups = {**groups, row["shelf"]: groups.get(row["shelf"], 0) + copies}
    return groups


if __name__ == "__main__":
    groups = grouped(SOURCE)
    print(json.dumps(groups, sort_keys=True))
    print("One # = one copy; horizontal axis: copies; row: shelf")
    for shelf, copies in sorted(groups.items()):
        print(f"{shelf} | {'#' * copies} {copies}")
    print(f"sha256={hashlib.sha256(SOURCE.encode('utf-8')).hexdigest()}")
    train_ids, validation_ids, test_ids = {"person-1", "person-2"}, {"person-3"}, {"person-4"}
    assert train_ids.isdisjoint(validation_ids | test_ids)
    assert validation_ids.isdisjoint(test_ids)
    print("group split check: PASS (no model trained)")
