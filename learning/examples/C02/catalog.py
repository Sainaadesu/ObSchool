"""CSV-ээс номын тоо унших; оролтын файлыг өөрчлөхгүй."""
import csv
import io
import json


def parse_stock(source: str) -> dict[str, int]:
    reader = csv.DictReader(io.StringIO(source, newline=""))
    if reader.fieldnames != ["book", "count"]:
        raise ValueError("header must be book,count")
    result = {}
    for line, row in enumerate(reader, start=2):
        if None in row or any(value is None for value in row.values()):
            raise ValueError(f"line {line}: wrong number of columns")
        book = row["book"].strip()
        if not book or book in result:
            raise ValueError(f"line {line}: empty or duplicate book")
        try:
            count = int(row["count"])
        except ValueError as error:
            raise ValueError(f"line {line}: count must be an integer") from error
        if count < 0:
            raise ValueError(f"line {line}: negative count")
        result = {**result, book: count}
    return result


if __name__ == "__main__":
    source = 'book,count\n"Монгол, түүх",2\nӨгүүллэг,0\n'
    stock = parse_stock(source)
    revised = {**stock, "Өгүүллэг": 1}
    print(json.dumps(stock, ensure_ascii=False, sort_keys=True))
    print(f"original={stock['Өгүүллэг']}; revised={revised['Өгүүллэг']}")
