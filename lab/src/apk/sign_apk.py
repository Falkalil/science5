# محاذاة 4 بايت للملفات المخزّنة + توقيع APK Signature Scheme v2 (بعد توقيع v1 بـ jarsigner)
# python3 sign_apk.py in.apk out.apk keystore.p12 password
import sys, struct, zipfile, hashlib
from cryptography.hazmat.primitives.serialization import pkcs12, Encoding, PublicFormat
from cryptography.hazmat.primitives.asymmetric import padding
from cryptography.hazmat.primitives import hashes

src, dst, ks, pw = sys.argv[1:5]

def align(src):
    zin = zipfile.ZipFile(src); raw = open(src, 'rb').read(); out = bytearray(); cd = bytearray()
    for i in zin.infolist():
        h = i.header_offset
        sig, ver, flag, meth, mt, md, crc, cs, us, nl, el = struct.unpack_from('<IHHHHHIIIHH', raw, h)
        crc, cs, us = i.CRC, i.compress_size, i.file_size
        name = raw[h + 30:h + 30 + nl]; data = raw[h + 30 + nl + el:h + 30 + nl + el + cs]
        extra = b''
        if meth == 0:
            pad = (-(len(out) + 30 + nl)) % 4; extra = b'\0' * pad
        off = len(out)
        out += struct.pack('<IHHHHHIIIHH', sig, ver, flag & ~8, meth, mt, md, crc, cs, us, nl, len(extra)) + name + extra + data
        cd += struct.pack('<IHHHHHHIIIHHHHHII', 0x02014b50, 20, ver, flag & ~8, meth, mt, md, crc, cs, us, nl, 0, 0, 0, 0, 0, off) + name
    n = len(zin.infolist()); cdo = len(out)
    eocd = struct.pack('<IHHHHIIH', 0x06054b50, 0, 0, n, n, len(cd), cdo, 0)
    return bytes(out), bytes(cd), eocd

body, cd, eocd = align(src)
key, cert, _ = pkcs12.load_key_and_certificates(open(ks, 'rb').read(), pw.encode())

def digest(sections):
    chunks = []
    for s in sections:
        for i in range(0, len(s), 1 << 20):
            c = s[i:i + (1 << 20)]; chunks.append(hashlib.sha256(b'\xa5' + struct.pack('<I', len(c)) + c).digest())
    return hashlib.sha256(b'\x5a' + struct.pack('<I', len(chunks)) + b''.join(chunks)).digest()

lp = lambda b: struct.pack('<I', len(b)) + b
ALG = 0x0103  # RSASSA-PKCS1-v1_5 + SHA-256
d = digest([body, cd, eocd])
signed = lp(lp(struct.pack('<I', ALG) + lp(d))) + lp(lp(cert.public_bytes(Encoding.DER))) + lp(b'')
sig = key.sign(signed, padding.PKCS1v15(), hashes.SHA256())
signer = lp(signed) + lp(lp(struct.pack('<I', ALG) + lp(sig))) + lp(key.public_key().public_bytes(Encoding.DER, PublicFormat.SubjectPublicKeyInfo))
value = lp(lp(signer))
pair = struct.pack('<QI', 4 + len(value), 0x7109871a) + value
size = len(pair) + 8 + 16
block = struct.pack('<Q', size) + pair + struct.pack('<Q', size) + b'APK Sig Block 42'
eocd2 = bytearray(eocd); struct.pack_into('<I', eocd2, 16, len(body) + len(block))
open(dst, 'wb').write(body + block + cd + bytes(eocd2))
print('signed v2', len(body + block + cd + eocd2) // 1048576, 'MB')
