"""Blender without a window (bpy, Cycles on CPU): a lit planet turning, PNG frames with a transparent background.
Run: ~/studio-tools/venv-bpy/bin/python blender_demo.py <out folder> [frames=2] [width=540] [height=960] [samples=24]
Use it for a few hero shots or a short loop, then place the frames in Remotion."""
import math, os, sys, time
import bpy

out = os.path.abspath(sys.argv[1])
frames, w, h, samples = [int(a) for a in (sys.argv[2:] + ['2', '540', '960', '24'][len(sys.argv) - 2:])]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'
sc.cycles.device, sc.cycles.samples = 'CPU', samples
try:
    sc.cycles.use_denoising = True
except Exception:
    pass
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = w, h, 100
sc.render.film_transparent = True
sc.render.image_settings.file_format = 'PNG'
sc.render.image_settings.color_mode = 'RGBA'

bpy.ops.mesh.primitive_uv_sphere_add(radius=1, segments=96, ring_count=48)
ball = bpy.context.object
bpy.ops.object.shade_smooth()
mat = bpy.data.materials.new('planet')
mat.use_nodes = True
n, l = mat.node_tree.nodes, mat.node_tree.links
noise, ramp = n.new('ShaderNodeTexNoise'), n.new('ShaderNodeValToRGB')
noise.inputs['Scale'].default_value, noise.inputs['Detail'].default_value = 2.2, 8
ramp.color_ramp.elements[0].position, ramp.color_ramp.elements[0].color = 0.45, (0.02, 0.10, 0.35, 1)
ramp.color_ramp.elements[1].position, ramp.color_ramp.elements[1].color = 0.56, (0.75, 0.35, 0.08, 1)
coord = n.new('ShaderNodeTexCoord')
l.new(coord.outputs['Object'], noise.inputs['Vector'])
fac = noise.outputs.get('Fac') or noise.outputs[0]
l.new(fac, ramp.inputs[0])
bsdf = next(x for x in n if x.type == 'BSDF_PRINCIPLED')
l.new(ramp.outputs[0], bsdf.inputs['Base Color'])
ball.data.materials.append(mat)

sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN'))
sun.data.energy, sun.rotation_euler = 4, (math.radians(60), 0, math.radians(40))
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
cam.location, cam.rotation_euler = (0, -7, 0), (math.radians(90), 0, 0)
for o in (sun, cam):
    sc.collection.objects.link(o)
sc.camera = cam

for f in range(frames):
    ball.rotation_euler[2] = math.radians(3 * f)
    sc.render.filepath = os.path.join(out, f'f{f:04d}.png')
    t = time.time()
    bpy.ops.render.render(write_still=True)
    print(f'frame {f}: {time.time() - t:.1f} s', flush=True)
