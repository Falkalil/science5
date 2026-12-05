# أداة صغيرة لتعديل مجمّع النصوص (ResStringPool) في AndroidManifest.xml الثنائي و resources.arsc
import struct

def read_pool(b, off):
    t, hs, size, cnt, scnt, flags, sstart, stystart = struct.unpack_from('<HHIIIIII', b, off)
    assert t == 1 and scnt == 0, (t, scnt)
    utf8 = bool(flags & 0x100)
    offs = struct.unpack_from(f'<{cnt}I', b, off + hs)
    out = []
    for o in offs:
        p = off + sstart + o
        if utf8:
            n = b[p]; p += 1
            if n & 0x80: p += 1
            bl = b[p]; p += 1
            if bl & 0x80: bl = ((bl & 0x7f) << 8) | b[p]; p += 1
            out.append(b[p:p + bl].decode('utf-8'))
        else:
            n = struct.unpack_from('<H', b, p)[0]; p += 2
            if n & 0x8000: n = ((n & 0x7fff) << 16) | struct.unpack_from('<H', b, p)[0]; p += 2
            out.append(b[p:p + 2 * n].decode('utf-16-le'))
    return out, utf8, flags, size

def build_pool(strings, utf8, flags):
    data = bytearray(); offs = []
    for s in strings:
        offs.append(len(data))
        if utf8:
            e = s.encode('utf-8'); n = len(s)
            data += bytes([n]) if n < 0x80 else bytes([0x80 | (n >> 8), n & 0xff])
            data += bytes([len(e)]) if len(e) < 0x80 else bytes([0x80 | (len(e) >> 8), len(e) & 0xff])
            data += e + b'\0'
        else:
            e = s.encode('utf-16-le'); data += struct.pack('<H', len(e) // 2) + e + b'\0\0'
    while len(data) % 4: data += b'\0'
    hs = 28; sstart = hs + 4 * len(strings); size = sstart + len(data)
    return struct.pack('<HHIIIIII', 1, hs, size, len(strings), 0, flags, sstart, 0) + struct.pack(f'<{len(strings)}I', *offs) + bytes(data)

def replace_pool(b, off, mapping):
    strings, utf8, flags, size = read_pool(b, off)
    new = [mapping.get(s, s) for s in strings]
    pool = build_pool(new, utf8, flags)
    out = bytearray(b[:off] + pool + b[off + size:])
    struct.pack_into('<I', out, 4, len(out))  # حجم الملف في رأس الملف
    return bytes(out), strings
