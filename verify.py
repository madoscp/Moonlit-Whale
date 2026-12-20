"""Moonlit Whale V1.1 | read-only verification, Python 3.9+ standard library.
No wallpaper code is executed. Paths are relative to the selected root.
"""
import argparse
import base64
import hashlib
import json
from pathlib import Path
import re
import stat
import sys

ROOT = Path(__file__).resolve().parent
SUMS = {
    'steam': ('Steam_SHA256SUMS.txt', '469b9137933da910bf8ec81e9fda7bd11ed058d5314a65d41f15a99e356b8f71'),
    'local': ('SHA256SUMS.txt', '27180d5f1cec9dc681516d4384e14077b847674790ce2fddd6df8d81b51800de'),
    'source': ('audit/SOURCE_SHA256SUMS.txt', None),
}


def digest(blob):
    return hashlib.sha256(blob).hexdigest()


def checked(path):
    info = path.lstat()
    if stat.S_ISLNK(info.st_mode) or getattr(info, 'st_file_attributes', 0) & 0x400:
        raise ValueError('Link or reparse point ' + ascii(path.name))
    return info.st_mode


def read_file(root, name):
    current = root
    for part in name.split('/'):
        current = current / part
        kind = checked(current)
    if not stat.S_ISREG(kind):
        raise ValueError('Unexpected file type ' + ascii(name))
    return current.read_bytes()


def expected(mode):
    name, pin = SUMS[mode]
    data = read_file(ROOT, name)
    if pin and digest(data) != pin:
        raise ValueError('Checklist changed. Check the version and line endings.')
    result = {}
    for line in data.decode('ascii').splitlines():
        m = re.fullmatch(r'([0-9a-f]{64})  ([a-zA-Z0-9._/-]+)', line)
        if not m or m[2] in result or any(p in ('', '.', '..') for p in m[2].split('/')):
            raise ValueError('Invalid checklist path or duplicate entry')
        result[m[2]] = m[1]
    if not result:
        raise ValueError('Empty checklist')
    return result


def scan(root, mode, want):
    files = set()
    dirs = {str(Path(k).parent).replace('\\', '/') for k in want}

    def visit(directory):
        for obj in sorted(directory.iterdir()):
            key = obj.relative_to(root).as_posix()
            if mode == 'source' and key in {'.git', SUMS['source'][0]}:
                continue
            kind = checked(obj)
            if stat.S_ISREG(kind):
                files.add(key)
            elif stat.S_ISDIR(kind) and key in dirs:
                visit(obj)
            else:
                files.add(key + '/')
    visit(root)
    return files


def reassemble():
    # Rebuild the release script in memory from the readable shader sources.
    names = [('common', 'uniforms.glsl'), ('baseVert', 'base.vert'),
             ('baseFrag', 'base.frag'), ('foamsVert', 'foams.vert'),
             ('foamsFrag', 'foams.frag')]

    def part(name):
        return read_file(ROOT, 'src/' + name).decode('utf-8')
    src = {key: part(name) for key, name in names}
    src['particles'] = json.loads(part('sprites.json'))
    text = 'const source = ' + json.dumps(src, ensure_ascii=False, indent=1) + ';\n' + part('web.js')
    return text.replace('\n', '\r\n').encode('utf-8')


def verify(folder, mode):
    if not stat.S_ISDIR(checked(folder)):
        raise ValueError('Choose the folder containing index.html')
    want = expected(mode)
    seen = scan(folder, mode, want)
    for name in sorted(seen - set(want)):
        print('EXTRA', ascii(name))
    for name in sorted(set(want) - seen):
        print('MISSING', name)
    ok = 0
    for name in sorted(seen & set(want)):
        actual = digest(read_file(folder, name))
        if actual == want[name]:
            ok += 1
            print('OK', name, actual)
        else:
            print('CHANGED', name, actual, 'expected', want[name])
    matched = seen == set(want) and ok == len(want)
    if matched and mode == 'source':
        script = reassemble()
        matched = (script == read_file(folder, 'runtime/animation.js')
                   and digest(script) == expected('steam')['animation.js'])
        print('Rebuild runtime/animation.js', 'OK' if matched else 'FAILED')
    elif matched:
        atlas = bytearray(b'window.seabreeze={\r\n')
        for key in 'sea rig locks eye tail halo jelly coast'.split():
            image = read_file(folder, 'assets/' + key + '.png')
            atlas.extend(key.encode('ascii') + b':"' + base64.b64encode(image) + b'",\r\n')
        atlas.extend(b'};\r\n')
        matched = atlas == read_file(folder, 'assets/moonlight.js')
        print('Embedded PNGs', '8/8' if matched else 'FAILED')
    print('PASS' if matched else 'FAIL', mode, f'{ok}/{len(want)} matching files')
    return 0 if matched else 1


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('directory', nargs='?', type=Path)
    group = parser.add_mutually_exclusive_group()
    group.add_argument('--local', action='store_true', help='Check the pre-publication build')
    group.add_argument('--source', action='store_true', help='Check this source tree')
    opt = parser.parse_args()
    if opt.source == (opt.directory is not None):
        parser.error('Choose a wallpaper directory or use --source alone.')
    mode = 'source' if opt.source else 'local' if opt.local else 'steam'
    try:
        return verify(ROOT if opt.source else opt.directory.absolute(), mode)
    except (ValueError, OSError) as error:
        print('ERROR', error, file=sys.stderr)
        return 2


if __name__ == '__main__':
    sys.exit(main())
