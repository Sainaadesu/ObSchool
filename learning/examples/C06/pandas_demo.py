"""pandas optional; synthetic data, no DB or file writes."""
import pandas as pd


def sample_tables() -> tuple[pd.DataFrame, pd.DataFrame]:
    raw = pd.DataFrame({"id": [1, 2, 2, 3], "shelf": ["A", "A", "A", "B"], "copies": ["2", "", "", "3"], "at": ["2026-11-01T00:00:00+00:00"] * 4})
    labels = pd.DataFrame({"shelf": ["A", "B"], "label": ["Түүх", "Уран зохиол"]})
    return raw, labels


def summarize(raw: pd.DataFrame, labels: pd.DataFrame) -> tuple[pd.DataFrame, pd.DataFrame]:
    if set(raw.columns) != {"id", "shelf", "copies", "at"}:
        raise ValueError("need id,shelf,copies,at columns")
    if raw.empty:
        raise ValueError("need at least one observation")
    if raw["id"].isna().any():
        raise ValueError("missing id")
    if raw["shelf"].isna().any() or raw["shelf"].eq("").any():
        raise ValueError("missing shelf")
    values = raw["copies"].replace("", pd.NA)
    numbers = pd.to_numeric(values, errors="coerce")
    if (values.notna() & numbers.isna()).any():
        raise ValueError("invalid count text")
    if numbers.dropna().lt(0).any() or numbers.dropna().mod(1).ne(0).any():
        raise ValueError("count must be a non-negative integer")
    if not raw["at"].astype("string").str.contains(r"(?:Z|[+-]\d{2}:\d{2})$", na=False).all():
        raise ValueError("timestamp needs an explicit UTC offset")
    clean = raw.drop_duplicates().assign(
        copies=lambda frame: pd.to_numeric(frame["copies"], errors="coerce"),
        at=lambda frame: pd.to_datetime(frame["at"], utc=True),
    )
    if clean["id"].duplicated().any():
        raise ValueError("conflicting duplicate id")
    joined = clean.merge(labels, on="shelf", how="left", validate="many_to_one", indicator=True)
    if not joined["_merge"].eq("both").all():
        raise ValueError("unknown shelf")
    summary = joined.groupby("label", as_index=False).agg(rows=("id", "size"), known=("copies", "count"), copies=("copies", lambda values: values.sum(min_count=1)))
    return joined, summary


if __name__ == "__main__":
    joined, summary = summarize(*sample_tables())
    print(summary.to_string(index=False))
    print(f"missing={joined['copies'].isna().sum()}; rows={len(joined)}")
    print(joined["at"].dt.tz_convert("Asia/Ulaanbaatar").iloc[0].isoformat())
