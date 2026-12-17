import bpy
import math
import os
from mathutils import Vector

# Small, reusable hero bust for the in-game cinematic table. The armature is
# intentionally compact so the same asset can later receive idle/emote clips.
bpy.ops.wm.read_factory_settings(use_empty=True)

def mat(name, color, metallic=0.0, roughness=0.45, emission=None):
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*color, 1)
    m.use_nodes = True
    bs = m.node_tree.nodes.get('Principled BSDF')
    bs.inputs['Base Color'].default_value = (*color, 1)
    bs.inputs['Metallic'].default_value = metallic
    bs.inputs['Roughness'].default_value = roughness
    if emission:
        bs.inputs['Emission Color'].default_value = (*emission, 1)
        bs.inputs['Emission Strength'].default_value = 3.0
    return m

skin = mat('Skin', (0.42, 0.18, 0.09), roughness=0.52)
hair = mat('Hair', (0.012, 0.008, 0.006), roughness=0.3)
cloth = mat('Suit', (0.035, 0.055, 0.085), metallic=0.35, roughness=0.32)
armor = mat('Armor', (0.15, 0.19, 0.25), metallic=0.8, roughness=0.2)
glow = mat('Cyan Emission', (0.01, 0.16, 0.2), metallic=0.2, roughness=0.18, emission=(0.0, 0.9, 1.0))
visor = mat('Visor', (0.01, 0.07, 0.095), metallic=0.75, roughness=0.08, emission=(0.0, 0.4, 0.55))
eye_white = mat('Eye White', (0.72, 0.82, 0.86), roughness=0.2)
iris = mat('Iris', (0.02, 0.24, 0.32), metallic=0.15, roughness=0.12, emission=(0.0, 0.18, 0.22))
mouth = mat('Mouth', (0.08, 0.012, 0.018), roughness=0.5)

def uv(name, loc, scale, material, seg=32):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=20, location=loc)
    o = bpy.context.object; o.name = name; o.scale = scale; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o.data.materials.append(material); bpy.ops.object.shade_smooth(); return o

def cube(name, loc, scale, material, bevel=0.08):
    bpy.ops.mesh.primitive_cube_add(location=loc); o=bpy.context.object; o.name=name; o.scale=scale; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o.data.materials.append(material)
    if bevel:
        mod=o.modifiers.new('Soft edges','BEVEL'); mod.width=bevel; mod.segments=3
    return o

root=bpy.data.objects.new('HeroRoot', None); bpy.context.collection.objects.link(root)
parts=[]
parts += [uv('Head',(0,0,2.45),(.43,.39,.49),skin)]
parts += [uv('Neck',(0,0,2.02),(.16,.17,.25),skin)]
parts += [uv('HairCap',(0,.0,2.77),(.47,.40,.24),hair)]
parts += [uv('HairSide.L',(-.39,-.01,2.55),(.12,.30,.32),hair),uv('HairSide.R',(.39,-.01,2.55),(.12,.30,.32),hair)]
parts += [uv('Ear.L',(-.43,0,2.45),(.08,.11,.13),skin),uv('Ear.R',(.43,0,2.45),(.08,.11,.13),skin)]
for x in (-.16,.16):
    parts += [uv('EyeWhite', (x,-.365,2.52),(.095,.035,.07),eye_white,24), uv('Iris', (x,-.402,2.52),(.04,.014,.04),iris,20)]
parts += [uv('Nose',(0,-.405,2.42),(.055,.07,.09),skin,24),cube('Mouth',(0,-.397,2.30),(.10,.018,.018),mouth,.015)]
parts += [uv('Torso',(0,0,1.52),(.52,.32,.70),cloth),uv('Pelvis',(0,0,0.86),(.42,.29,.28),cloth)]
parts += [uv('ChestArmor',(0,-.28,1.62),(.42,.10,.36),armor)]
parts += [cube('Collar',(0,-.30,1.98),(.22,.06,.07),armor,.035),cube('ChestLight',(0,-.39,1.68),(.07,.025,.13),glow,.025)]
for x in (-.78,.78):
    side = -1 if x < 0 else 1
    parts += [uv('ShoulderPad',(x*.78,0,1.88),(.22,.28,.18),armor)]
    parts += [uv('UpperArm',(x*.84,0,1.42),(.14,.15,.36),cloth),uv('Forearm',(x*.92,-.01,.98),(.13,.14,.30),armor)]
    parts += [uv('Hand',(x*.96,-.04,.68),(.14,.13,.16),skin)]
for x in (-.3,.3):
    parts += [uv('Thigh',(x,0,.58),(.19,.21,.43),cloth),uv('Knee',(x,-.06,.18),(.18,.18,.16),armor)]
    parts += [uv('Boot',(x,-.15,-.10),(.24,.38,.16),armor)]
for o in parts: o.parent=root

# Minimal deformation rig for future idle and emote clips.
arm_data=bpy.data.armatures.new('HeroRig'); rig=bpy.data.objects.new('HeroRig',arm_data); bpy.context.collection.objects.link(rig); rig.parent=root
bpy.context.view_layer.objects.active=rig; rig.select_set(True); bpy.ops.object.mode_set(mode='EDIT')
def bone(name, head, tail, parent=None):
    b=arm_data.edit_bones.new(name); b.head=head; b.tail=tail
    if parent: b.parent=arm_data.edit_bones[parent]
bone('root',(0,0,0),(0,0,.5)); bone('spine',(0,0,.5),(0,0,1.7),'root'); bone('neck',(0,0,1.7),(0,0,2.2),'spine'); bone('head',(0,0,2.2),(0,0,2.8),'neck')
bone('arm.L',(-.4,0,1.8),(-.95,0,1.1),'spine'); bone('arm.R',(.4,0,1.8),(.95,0,1.1),'spine')
bpy.ops.object.mode_set(mode='OBJECT'); rig.hide_render=True; rig.hide_viewport=True

scene=bpy.context.scene
scene.render.engine='BLENDER_EEVEE'; scene.render.resolution_x=640; scene.render.resolution_y=800; scene.render.resolution_percentage=50
scene.world = bpy.data.worlds.new('HeroWorld')
scene.world.color=(0.005,0.008,0.012)

# Preview lighting keeps the asset reviewable before the full environment pass.
bpy.ops.object.camera_add(location=(4.2,-6.8,3.2), rotation=(math.radians(76),0,math.radians(32)))
camera=bpy.context.object; camera.name='HeroPreviewCamera'; scene.camera=camera; camera.data.lens=58
def light(kind, name, loc, energy, color, size):
    data=bpy.data.lights.new(name, kind); data.energy=energy; data.color=color; data.shadow_soft_size=size
    obj=bpy.data.objects.new(name,data); bpy.context.collection.objects.link(obj); obj.location=loc
    direction=Vector((0,0,1.5))-obj.location; obj.rotation_euler=direction.to_track_quat('-Z','Y').to_euler(); return obj
light('AREA','Key',(-3,-4,5),850,(1.0,.78,.58),3.0)
light('AREA','Fill',(4,-2,3),500,(.42,.65,1.0),2.5)
light('AREA','Rim',(0,3,4),1000,(.15,.65,1.0),2.0)
project_root=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..'))
scene.render.filepath=os.path.join(project_root,'artifacts','hero-preview.png')
bpy.ops.render.render(write_still=True)
bpy.ops.wm.save_as_mainfile(filepath='assets/hero_character.blend')
bpy.ops.object.select_all(action='SELECT')
bpy.context.view_layer.objects.active=root
bpy.ops.export_scene.gltf(filepath='public/hero_character.glb', export_format='GLB', export_apply=True, export_animations=True)
