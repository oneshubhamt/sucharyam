"""What the four Blender scripts share: the two spaces, and how a mesh goes into Blender and comes back.

Our space is in centimetres: x to the person's left, y up, z forward.
Blender's is in metres: x to the person's left, z up, and the person looks along -y.
"""

from collections import Counter

import bpy
import numpy as np


def to_blender(points):
    points = np.asarray(points, float)
    return np.stack([points[:, 0], -points[:, 2], points[:, 1]], 1) / 100


def from_blender(points):
    points = np.asarray(points, float)
    return np.stack([points[:, 0], points[:, 2], -points[:, 1]], 1) * 100


def empty_file():
    """An empty Blender file, in metres."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.unit_settings.system = 'METRIC'


def collection(name, parent=None):
    found = bpy.data.collections.get(name)
    if found is None:
        found = bpy.data.collections.new(name)
        (parent or bpy.context.scene.collection).children.link(found)
    return found


def material(name, colour):
    found = bpy.data.materials.get(name)
    if found is None:
        found = bpy.data.materials.new(name)
        found.diffuse_color = (*colour, 1)
        found.use_nodes = True
        found.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (*colour, 1)
    return found


def add_mesh(name, points, triangles, where, look):
    """One object from points (our space) and triangles."""
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(to_blender(points).tolist(), [], np.asarray(triangles, int).tolist())
    mesh.update()
    mesh.shade_smooth()
    mesh.materials.append(look)
    made = bpy.data.objects.new(name, mesh)
    where.objects.link(made)
    return made


def read_mesh(made):
    """Points (our space) and triangles of an object as it stands, moved, turned and scaled too, without its modifiers."""
    mesh = made.data
    points = np.empty(len(mesh.vertices) * 3)
    mesh.vertices.foreach_get('co', points)
    turn = np.array(made.matrix_world)
    points = points.reshape(-1, 3) @ turn[:3, :3].T + turn[:3, 3]
    mesh.calc_loop_triangles()
    triangles = np.empty(len(mesh.loop_triangles) * 3, int)
    mesh.loop_triangles.foreach_get('vertices', triangles)
    return from_blender(points), triangles.reshape(-1, 3)


def open_edges(triangles):
    """Edges that do not have exactly two triangles, one each way: none in a closed shape."""
    ways = Counter(map(tuple, np.concatenate([triangles[:, [0, 1]], triangles[:, [1, 2]], triangles[:, [2, 0]]]).tolist()))
    return sum(1 for (a, b), times in ways.items() if times != 1 or ways.get((b, a), 0) != 1)
