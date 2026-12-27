"""Puts the app's four clothed people into one Blender file that a person can open and change.

    python people_to_blend.py <the repository> <out.blend>

Each person is a collection of five objects (skin, eyes, shirt, trousers, hair), standing side by side, with the picture
of the face where the app draws it, and a skeleton. Turn the skeleton's bones in Pose Mode to see how the body bends;
the app bends it by the same weights. Colours are only for looking: the app chooses its own (source/ui/art/figure/).
"""

import sys
from pathlib import Path

import bpy
import numpy as np

from people_files import PARTS, WHO, PersonFiles
from space import add_mesh, collection, empty_file, material, to_blender

COLOURS = {'skin': (0.72, 0.47, 0.33), 'eyes': (0.95, 0.94, 0.92), 'shirt': (0.45, 0.60, 0.66), 'trousers': (0.25, 0.30, 0.38), 'hair': (0.12, 0.10, 0.09)}
FACE_WIDE = 16  # cm of the picture that hold the face; beside it is the ear (source/ui/art/figure/shaders.ts)
APART = 1.2  # metres between two people

# Each bone: what it hangs from, and the joints it runs between. The trunk's own joints are shares of the way from hips to neck.
SIDE_BONES = {
    'thigh': ('pelvis', 'hip', 'knee'), 'shank': ('thigh', 'knee', 'ankle'), 'foot': ('shank', 'ankle', 'toes'),
    'clavicle': ('chest', 'clavicle', 'shoulder'), 'upperArm': ('clavicle', 'shoulder', 'elbow'),
    'forearm': ('upperArm', 'elbow', 'wrist'), 'hand': ('forearm', 'wrist', 'knuckles'),
    'fingers': ('hand', 'knuckles', 'middles'), 'thumb': ('hand', 'thumbBase', 'index'),
}
# The app turns these part of the way with the next bone, so that the flesh twists evenly. Here each goes with its main bone.
SAME_AS = {'upperArmNear': 'upperArm', 'upperArmMid': 'upperArm', 'forearmNear': 'forearm', 'forearmMid': 'forearm', 'tips': 'fingers', 'toes': 'foot'}


def main_bone(name):
    side, _, own = name.rpartition('.')
    return f'{side}.{SAME_AS.get(own, own)}' if side else name


def skeleton(person, where):
    joints = {name: np.array(at) for name, at in person.shape['joints'].items()}
    hips = (joints['left.hip'] + joints['right.hip']) / 2
    up = lambda share: hips + (joints['neck'] - hips) * share
    bones = {'pelvis': (None, hips, up(0.2)), 'waist': ('pelvis', up(0.2), up(0.45)), 'chest': ('waist', up(0.45), joints['neck']),
             'neck': ('chest', joints['neck'], joints['head']), 'head': ('neck', joints['head'], joints['head'] + [0, 14, 0])}
    for side in ('left', 'right'):
        for name, (parent, start, end) in SIDE_BONES.items():
            bones[f'{side}.{name}'] = (parent if parent in bones else f'{side}.{parent}', joints[f'{side}.{start}'], joints[f'{side}.{end}'])
    made = bpy.data.objects.new(f'{person.who}: skeleton', bpy.data.armatures.new(f'{person.who}: skeleton'))
    where.objects.link(made)
    made.show_in_front = True
    bpy.context.view_layer.objects.active = made
    bpy.ops.object.mode_set(mode='EDIT')
    for name, (parent, start, end) in bones.items():
        bone = made.data.edit_bones.new(name)
        bone.head, bone.tail = (to_blender([at])[0] for at in (start, end))
        bone.parent = made.data.edit_bones.get(parent) if parent else None
    bpy.ops.object.mode_set(mode='OBJECT')
    return made


def weigh(made, person, part, first):
    """Which bones carry each point. The app knows bones that go part of the way between two; here both get their share."""
    ids, weights = person.column(part, 'boneIds')[first].astype(int), person.column(part, 'boneWeights')[first] / 255
    shares = {}
    for bones, amounts, point in zip(ids, weights, range(len(ids))):
        for bone, amount in zip(bones, amounts):
            if amount == 0:
                continue
            known = person.bones[bone]
            for name, part_of in ((known, 1),) if isinstance(known, str) else ((known[0], 1 - known[2]), (known[1], known[2])):
                key = (main_bone(name), point)
                shares[key] = shares.get(key, 0) + amount * part_of
    for (name, point), amount in shares.items():
        (made.vertex_groups.get(name) or made.vertex_groups.new(name=name)).add([point], amount, 'REPLACE')


def face_picture(made, person, points, under):
    """Lays the picture of the face on the front of the head and on the eyes, straight from the front, as the app does."""
    left, bottom, wide, high, front = person.shape['face']
    look = bpy.data.materials.new(f'{made.name}, with the face')
    look.use_nodes = True
    nodes, links = look.node_tree.nodes, look.node_tree.links
    picture = nodes.new('ShaderNodeTexImage')
    picture.image = bpy.data.images.load(str(person.folder / f'{person.who}-face.webp'))
    picture.image.pack()
    picture.extension = 'CLIP'
    mix = nodes.new('ShaderNodeMix')
    mix.data_type = 'RGBA'
    mix.inputs[6].default_value = (*under, 1)
    links.new(picture.outputs['Alpha'], mix.inputs[0])
    links.new(picture.outputs['Color'], mix.inputs[7])
    links.new(mix.outputs[2], nodes['Principled BSDF'].inputs['Base Color'])
    made.data.materials.append(look)
    places = made.data.uv_layers.new(name='face')
    flat = (points[:, :2] - [left, bottom]) / [wide, high]
    for face in made.data.polygons:
        corners = list(face.vertices)
        inside = (points[corners, 2] > front).all() and (flat[corners] > 0).all() and (flat[corners, 1] < 1).all() and (flat[corners, 0] < FACE_WIDE / wide).all()
        if inside and face.normal.y < 0:
            face.material_index = 1
        for loop in face.loop_indices:
            places.data[loop].uv = flat[made.data.loops[loop].vertex_index]


def main(repository, out):
    empty_file()
    for place, who in enumerate(WHO):
        person = PersonFiles(repository, who)
        where = collection(who)
        bones = skeleton(person, where)
        bones.location.x = place * APART
        for part in PARTS:
            belongs, first = person.joined(part)
            points, triangles = person.column(part, 'positions')[first], belongs[person.column(part, 'triangles').astype(int)]
            corners = np.sort(triangles, 1)
            triangles = triangles[(corners[:, 0] < corners[:, 1]) & (corners[:, 1] < corners[:, 2])]
            made = add_mesh(f'{who}: {part}', points, triangles, where, material(part, COLOURS[part]))
            made['who'], made['part'] = who, part
            weigh(made, person, part, first)
            if part in ('skin', 'eyes'):
                face_picture(made, person, points, COLOURS[part])
            made.parent = bones
            made.modifiers.new('skeleton', 'ARMATURE').object = bones
        print(who, 'done')
    bpy.ops.wm.save_as_mainfile(filepath=str(Path(out).resolve()), compress=True)


if __name__ == '__main__':
    main(*sys.argv[1:])
