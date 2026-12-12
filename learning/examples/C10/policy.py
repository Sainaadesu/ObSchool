def rename(record, actor, title):
    if record is None:
        raise LookupError('Бүртгэл олдсонгүй')
    if record['owner_id'] != actor:
        raise PermissionError('Эрх хүрэхгүй')
    if not isinstance(title, str) or not 1 <= len(title.strip()) <= 40:
        raise ValueError('Гарчиг 1–40 тэмдэгт байна')
    return {**record, 'title': title.strip()}
