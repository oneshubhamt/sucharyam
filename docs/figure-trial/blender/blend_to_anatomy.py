"""Takes the anatomical parts back out of a Blender file that a person has changed.

    python blend_to_anatomy.py <changed.blend> <folder to write the regions into>

Writes <folder>/<region>/parts.npz and parts.json, as anatomy_to_blend.py read them. Points may be moved, added or
removed. A new object needs the custom properties id, name, kind and region; the other texts are empty until written.
It says what is wrong with a shape (not closed, no points) and writes nothing until all are right.
"""

import json
import sys
from pathlib import Path

import bpy
import numpy as np

from space import open_edges, read_mesh

TEXTS = ('id', 'name', 'latin', 'kind', 'start', 'end', 'action', 'nerve', 'group', 'source', 'changes', 'sure')
KINDS = ('muscle', 'tendon', 'ligament', 'fascia', 'cartilage', 'disc', 'bone', 'retinaculum')


def main(file, out):
    bpy.ops.wm.open_mainfile(filepath=str(Path(file).resolve()))
    regions, wrong = {}, []
    for made in bpy.data.objects:
        if made.type != 'MESH':
            continue
        texts = {name: str(made.get(name, '')) for name in TEXTS}
        region = made.get('region')
        if not (region and texts['id'] and texts['name']) or texts['kind'] not in KINDS:
            wrong.append(f'{made.name}: needs id, name, region, and a kind that is one of {", ".join(KINDS)}')
            continue
        points, triangles = read_mesh(made)
        if len(points) == 0:
            wrong.append(f'{made.name}: has no points')
            continue
        # A few parts touch themselves along an edge from the start; only what is worse than that is a fault.
        now_open, was_open = open_edges(triangles), int(made.get('open_edges', 0))
        if now_open > was_open:
            wrong.append(f'{made.name}: is not closed ({now_open} open edges, {was_open} before)')
        tendon = made.data.attributes.get('tendon')
        depth = np.full(len(points), -9.0, np.float32)
        if tendon is not None:
            tendon.data.foreach_get('value', depth)
        shapes, parts = regions.setdefault(region, ({}, []))
        if texts['id'] + '|v' in shapes:
            wrong.append(f'{made.name}: the id {texts["id"]} is there twice')
        shapes.update({texts['id'] + '|v': points.astype(np.float32), texts['id'] + '|f': triangles.astype(np.int32),
                       texts['id'] + '|t': depth})
        parts.append(texts)
    if wrong:
        print('\n'.join(wrong))
        sys.exit(f'{len(wrong)} things to put right first; nothing was written')
    for region, (shapes, parts) in regions.items():
        folder = Path(out) / region
        folder.mkdir(parents=True, exist_ok=True)
        np.savez_compressed(folder / 'parts.npz', **shapes)
        (folder / 'parts.json').write_text(json.dumps(parts, ensure_ascii=False, indent=1))
        print(region, len(parts), 'parts')


if __name__ == '__main__':
    main(*sys.argv[1:])
