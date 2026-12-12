"""Teacher-owned version1 UTF8 record, max4096 payload bytes; read-only."""
import struct

def pack(text):
    if not isinstance(text, str):
        raise TypeError('text must be str')
    payload = text.encode('utf-8')
    if len(payload) > 4096:
        raise ValueError('payload exceeds 4096 bytes')
    return b'\x01' + struct.pack('<H', len(payload)) + payload

def header(raw):
    if len(raw) < 3:
        raise ValueError('truncated header')
    if raw[0] != 1:
        raise ValueError('unsupported version')
    length = struct.unpack_from('<H', raw, 1)[0]
    if length > 4096:
        raise ValueError('payload exceeds 4096 bytes')
    return length

def parse(raw):
    length = header(raw)
    if len(raw) != 3 + length:
        raise ValueError('truncated payload or trailing bytes')
    try:
        return bytes(raw[3:]).decode('utf-8', errors='strict')
    except UnicodeDecodeError as error:
        raise ValueError('invalid UTF8') from error

def frames(parts):
    pending = b''
    output = ()
    for part in parts:
        pending += part
        while len(pending) >= 3:
            length = header(pending)
            end = 3 + length
            if len(pending) < end:
                break
            output = output + (parse(pending[:end]),)
            pending = pending[end:]
    if pending:
        raise ValueError('truncated frame at EOF')
    return output
