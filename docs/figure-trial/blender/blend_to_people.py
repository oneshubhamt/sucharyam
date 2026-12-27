"""Takes the shape of the four people out of a changed Blender file and writes it into the app's files.

    python blend_to_people.py <changed.blend> <the repository>

Only where the points are is taken. Points must not be added, removed or put in another order: move, sculpt and smooth,
but do not subdivide or remesh. The skeleton's pose, the weights and the colours in the Blender file are not taken. The
picture of a face is a file of its own (content/figure/<who>-face.webp) that any picture editor can change.

Afterwards, in the repository: npm run figure:movements, npm run figure:pictures, npm run check.
"""

import sys
from pathlib import Path

import bpy
import numpy as np

from people_files import PARTS, WHO, PersonFiles, normals_of, turned
from space import from_blender

MOVED = 0.002  # cm; less than this is only rounding, and leaves the file as it was


def main(file, repository):
    bpy.ops.wm.open_mainfile(filepath=str(Path(file).resolve()))
    found = {(made.get('who'), made.get('part')): made for made in bpy.data.objects if made.type == 'MESH'}
    people = []
    for who in WHO:
        person = PersonFiles(repository, who)
        for part in PARTS:
            made = found.get((who, part))
            if made is None:
                sys.exit(f'{who}: {part} is not in the file; nothing was written')
            belongs, first = person.joined(part)
            mesh = made.data
            if len(mesh.vertices) != len(first):
                sys.exit(f'{made.name} has {len(mesh.vertices)} points and had {len(first)}: points may only be moved; nothing was written')
            now = np.empty(len(first) * 3)
            mesh.vertices.foreach_get('co', now)
            was, now = person.column(part, 'positions')[first], from_blender(now.reshape(-1, 3))
            moved = np.linalg.norm(now - was, axis=1)
            print(f'{made.name}: {int((moved > MOVED).sum())} of {len(moved)} points moved, at most {moved.max() if moved.max() > MOVED else 0:.2f} cm')
            if moved.max() <= MOVED:
                continue
            now[moved <= MOVED] = was[moved <= MOVED]
            triangles = belongs[person.column(part, 'triangles').astype(int)]
            before, after = normals_of(was, triangles), normals_of(now, triangles)
            faces_elsewhere = (np.sum(before * after, 1) < 0.99999)[belongs]
            person.put(part, 'positions', now[belongs])
            for name in ('normals', 'shading'):
                if name in person.shape['parts'][part]:
                    old = person.column(part, name)
                    new = np.where(faces_elsewhere[:, None], turned(old, before[belongs], after[belongs]), old)
                    person.put(part, name, np.clip(new, -1, 1))
        people.append(person)
    for person in people:
        person.save()


if __name__ == '__main__':
    main(*sys.argv[1:])
