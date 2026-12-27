"""Puts the anatomical parts into one Blender file that a person can open and change.

    python anatomy_to_blend.py <out.blend> <region folder> [<region folder> ...]

A region folder holds parts.npz (the shapes) and parts.json (their texts). Every part becomes one object, named in
English, in a collection for its region and kind. Its texts are in the object's custom properties. Only the left side
and the middle are modelled; a Mirror modifier shows the right side, so whatever is changed on the left changes on both.
How far each point lies in tendon is the attribute "tendon": centimetres into tendon (plus) or into flesh (minus).
"""

import json
import sys
from pathlib import Path

import bpy
import numpy as np

from space import add_mesh, collection, empty_file, material, open_edges

COLOURS = {
    'muscle': (0.62, 0.16, 0.12), 'tendon': (0.86, 0.82, 0.72), 'ligament': (0.80, 0.72, 0.52),
    'fascia': (0.84, 0.82, 0.78), 'retinaculum': (0.70, 0.74, 0.80), 'cartilage': (0.52, 0.66, 0.78),
    'disc': (0.52, 0.66, 0.78), 'bone': (0.88, 0.84, 0.72),
}


def lies_in_the_middle(points):
    """A part that crosses the midline is whole already and is not mirrored."""
    left, right = points[:, 0].max(), -points[:, 0].min()
    return points[:, 0].mean() < 0.35 or left < 3 * max(0, right)


def main(out, folders):
    empty_file()
    middle = bpy.data.objects.new('midline (mirrors stand on it)', None)
    bpy.context.scene.collection.objects.link(middle)
    seen = {}
    for folder in map(Path, folders):
        shapes = np.load(folder / 'parts.npz')
        region = collection(folder.name)
        for part in json.loads((folder / 'parts.json').read_text()):
            key, kind = part['id'], part['kind']
            if key in seen:
                print('already there from', seen[key], '- left out of', folder.name, ':', key)
                continue
            seen[key] = folder.name
            points = shapes[key + '|v']
            made = add_mesh(part['name'], points, shapes[key + '|f'], collection(f'{folder.name}: {kind}', region),
                            material(kind, COLOURS.get(kind, (0.7, 0.7, 0.7))))
            for name, value in part.items():
                made[name] = value if isinstance(value, (str, int, float)) else json.dumps(value)
            made['region'] = folder.name
            made['open_edges'] = open_edges(shapes[key + '|f'])
            tendon = made.data.attributes.new('tendon', 'FLOAT', 'POINT')
            tendon.data.foreach_set('value', np.asarray(shapes[key + '|t'], np.float32))
            if not lies_in_the_middle(points):
                mirror = made.modifiers.new('right side', 'MIRROR')
                mirror.mirror_object = middle
                mirror.use_mirror_merge = False
    bpy.ops.wm.save_as_mainfile(filepath=str(Path(out).resolve()), compress=True)
    print(len(seen), 'parts in', out)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2:])
