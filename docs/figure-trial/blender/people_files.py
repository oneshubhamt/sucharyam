"""Reads a person's shape from the app's own files, and writes changed points back.

content/figure/people.ts says where each column of numbers stands in <who>.bin: [first byte, how many numbers, how each
is written, how many belong to one point, low, step]. A number is low + whole number * step. A column keeps all its x,
then all its y, then all its z.
"""

import json
import subprocess
from pathlib import Path

import numpy as np

WHO = ('female', 'male', 'female-older', 'male-older')
PARTS = ('skin', 'eyes', 'shirt', 'trousers', 'hair')
KINDS = {'i1': '<i1', 'u1': '<u1', 'u2': '<u2'}


class PersonFiles:
    def __init__(self, repository, who):
        self.folder = Path(repository).resolve() / 'content' / 'figure'
        self.who = who
        script = "import(process.argv[1]).then((m) => console.log(JSON.stringify({ bones: m.BONES, people: m.PEOPLE })))"
        told = json.loads(subprocess.run(['node', '-e', script, str(self.folder / 'people.ts')], check=True, capture_output=True, text=True).stdout)
        self.bones, self.shape = told['bones'], told['people'][who]
        self.bytes = bytearray((self.folder / f'{who}.bin').read_bytes())

    def column(self, part, name):
        first, count, kind, width, low, step = self.shape['parts'][part][name]
        words = np.frombuffer(self.bytes, KINDS[kind], count, first)
        return low + words.reshape(width, -1).T.astype(float) * step

    def put(self, part, name, values):
        """Writes a column in its own steps. Points that no longer fit between its lowest and highest number are refused."""
        first, count, kind, width, low, step = self.shape['parts'][part][name]
        words = np.round((np.asarray(values, float) - low) / step)
        limits = np.iinfo(KINDS[kind])
        if words.min() < limits.min or words.max() > limits.max:
            top = low + limits.max * step
            raise SystemExit(f'{self.who}, {part}: a point lies outside {low:.1f} to {top:.1f} cm, which its file can hold')
        self.bytes[first:first + count * np.dtype(KINDS[kind]).itemsize] = words.T.astype(KINDS[kind]).tobytes()

    def joined(self, part):
        """The part as one skin. The file has a point twice where two pieces of its picture meet; an artist must see it once.
        Gives which joined point each of the file's points is, and the first of the file's points for each joined one."""
        _, first, belongs = np.unique(self.column(part, 'positions'), axis=0, return_index=True, return_inverse=True)
        return belongs.reshape(-1), first

    def save(self):
        (self.folder / f'{self.who}.bin').write_bytes(self.bytes)


def normals_of(points, triangles):
    """Which way the surface faces at each point, larger triangles counting more."""
    a, b, c = (points[triangles[:, i]] for i in range(3))
    faces = np.cross(b - a, c - a)
    normals = np.zeros_like(points)
    for i in range(3):
        np.add.at(normals, triangles[:, i], faces)
    return normals / np.maximum(np.linalg.norm(normals, axis=1, keepdims=True), 1e-12)


def turned(vectors, was, now):
    """The vectors turned as the surface under them turned, from facing `was` to facing `now`."""
    axis, cosine = np.cross(was, now), np.sum(was * now, 1, keepdims=True)
    return vectors * cosine + np.cross(axis, vectors) + axis * np.sum(axis * vectors, 1, keepdims=True) / np.maximum(1 + cosine, 1e-6)
