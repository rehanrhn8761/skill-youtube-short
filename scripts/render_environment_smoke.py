import math
import os

import bpy
from mathutils import Vector


def material(name, color, roughness=0.82, metallic=0.0):
    mat = bpy.data.materials.new(name=name)
    mat.diffuse_color = (*color, 1.0)
    mat.use_nodes = True
    principled = mat.node_tree.nodes.get("Principled BSDF")
    principled.inputs["Base Color"].default_value = (*color, 1.0)
    principled.inputs["Roughness"].default_value = roughness
    principled.inputs["Metallic"].default_value = metallic
    return mat


def cube(name, location, scale, mat, bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=location)
    obj = bpy.context.object
    obj.name = name
    obj.dimensions = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.data.materials.append(mat)
    if bevel:
        mod = obj.modifiers.new("soft_edges", "BEVEL")
        mod.width = bevel
        mod.segments = 2
        obj.modifiers.new("weighted_normals", "WEIGHTED_NORMAL")
    return obj


def cylinder(name, location, radius, depth, mat, vertices=16):
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=vertices, radius=radius, depth=depth, location=location
    )
    obj = bpy.context.object
    obj.name = name
    obj.data.materials.append(mat)
    return obj


def look_at(obj, target):
    obj.rotation_euler = (Vector(target) - obj.location).to_track_quat("-Z", "Y").to_euler()


def build_scene():
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)

    stone = material("warm_stone", (0.43, 0.39, 0.34))
    wall_a = material("plaster_ochre", (0.66, 0.48, 0.32))
    wall_b = material("plaster_sand", (0.76, 0.63, 0.47))
    roof = material("terracotta", (0.34, 0.13, 0.095))
    wood = material("weathered_wood", (0.24, 0.13, 0.075))
    dark = material("window_recess", (0.075, 0.09, 0.105))
    trim = material("painted_trim", (0.83, 0.77, 0.63))
    leaf = material("foliage", (0.19, 0.34, 0.16))
    metal = material("dark_metal", (0.12, 0.13, 0.14), metallic=0.55)

    cube("street_base", (0, -0.16, 0), (9.0, 0.3, 22.0), stone)
    for row in range(28):
        z = -10.0 + row * 0.72
        offset = 0.35 if row % 2 else 0.0
        for col in range(9):
            x = -3.8 + col * 0.95 + offset
            if abs(x) < 4.15:
                cube(
                    f"paver_{row}_{col}",
                    (x, 0.012, z),
                    (0.82, 0.055, 0.58),
                    stone,
                    0.035,
                )

    for side, wall_mat in [(-1, wall_a), (1, wall_b)]:
        x = side * 4.15
        cube(f"building_wall_{side}", (x, 3.0, -1.5), (2.3, 6.0, 17.0), wall_mat, 0.06)
        for z in (-7.0, -2.0, 3.0):
            cube(f"window_recess_{side}_{z}", (x - side * 1.17, 3.7, z), (0.08, 1.65, 1.25), dark)
            cube(f"window_sill_{side}_{z}", (x - side * 1.23, 2.82, z), (0.22, 0.12, 1.45), trim)
            for dx in (-0.58, 0.58):
                cube(f"window_frame_{side}_{z}_{dx}", (x - side * 1.24, 3.7, z + dx), (0.12, 1.8, 0.12), trim)
        cube(f"roof_band_{side}", (x, 6.1, -1.5), (2.45, 0.25, 17.3), roof, 0.04)

    for z in (-6.5, 0.0, 6.5):
        for x in (-1.9, 1.9):
            cube(f"cobble_detail_{x}_{z}", (x, 0.052, z), (0.62, 0.025, 0.38), trim, 0.025)

    # A small market prop anchors the scene without prescribing story content.
    cube("wooden_crate", (1.25, 0.48, -1.0), (1.0, 0.95, 0.9), wood, 0.07)
    for y in (0.2, 0.48, 0.76):
        cube(f"crate_slat_{y}", (1.25, y, -0.53), (0.94, 0.07, 0.06), trim, 0.015)

    cylinder("tree_trunk", (-2.7, 1.0, -5.0), 0.18, 2.0, wood)
    for index, loc in enumerate(((-2.7, 2.2, -5.0), (-3.2, 2.0, -5.2), (-2.2, 2.0, -4.8))):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=0.85, location=loc)
        crown = bpy.context.object
        crown.name = f"tree_crown_{index}"
        crown.scale = (1.0, 1.15, 0.9)
        crown.data.materials.append(leaf)

    # Street lamp with a warm emissive core.
    cylinder("lamp_post", (-2.9, 1.8, 1.5), 0.07, 3.6, metal)
    cube("lamp_arm", (-2.55, 3.48, 1.5), (0.75, 0.08, 0.08), metal)
    lamp_glass = material("lamp_glow", (1.0, 0.55, 0.18), roughness=0.3)
    emission = lamp_glass.node_tree.nodes.get("Principled BSDF")
    emission.inputs["Emission Color"].default_value = (1.0, 0.35, 0.08, 1.0)
    emission.inputs["Emission Strength"].default_value = 1.8
    cube("lamp_glass", (-2.2, 3.22, 1.5), (0.28, 0.42, 0.28), lamp_glass, 0.06)

    world = bpy.context.scene.world
    world.color = (0.18, 0.18, 0.18)
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.22, 0.29, 0.4, 1.0)
    world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.45

    bpy.ops.object.light_add(type="AREA", location=(1.5, 8.0, 4.0))
    key = bpy.context.object
    key.name = "large_soft_key"
    key.data.energy = 1100
    key.data.shape = "DISK"
    key.data.size = 8.0
    look_at(key, (0, 1, 0))

    bpy.ops.object.camera_add(location=(0.0, 5.2, 13.8))
    camera = bpy.context.object
    camera.name = "vertical_story_camera"
    camera.data.lens = 42
    camera.data.sensor_fit = "VERTICAL"
    camera.data.sensor_height = 24
    look_at(camera, (0.0, 2.2, -1.5))
    bpy.context.scene.camera = camera

    # Deterministic, restrained camera drift for a short motion proof.
    camera.location.x = -0.12
    camera.keyframe_insert(data_path="location", frame=1)
    camera.location.x = 0.12
    camera.keyframe_insert(data_path="location", frame=24)
    if camera.animation_data and camera.animation_data.action:
        for curve in camera.animation_data.action.fcurves:
            for point in curve.keyframe_points:
                point.interpolation = "BEZIER"

    scene = bpy.context.scene
    scene.render.engine = "BLENDER_EEVEE_NEXT" if "BLENDER_EEVEE_NEXT" in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items.keys() else "BLENDER_EEVEE"
    scene.render.resolution_x = 360
    scene.render.resolution_y = 640
    scene.render.resolution_percentage = 100
    scene.render.fps = 24
    scene.frame_start = 1
    scene.frame_end = 24
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"
    scene.render.film_transparent = False
    scene.view_settings.view_transform = "Standard"
    scene.view_settings.look = "Medium High Contrast"
    scene.view_settings.exposure = 0.0
    scene.view_settings.gamma = 1.0
    scene.render.filepath = os.environ.get("RENDER_DIR", "/tmp/environment-frames") + "/frame_"
    scene.camera.data.lens = 42
    scene.render.image_settings.color_mode = "RGB"
    scene.render.resolution_percentage = 100
    scene.render.use_file_extension = True
    scene.render.image_settings.color_depth = "8"
    scene.render.filepath = os.path.join(
        os.environ.get("RENDER_DIR", "/tmp/environment-frames"), "frame_"
    )
    os.makedirs(os.environ.get("RENDER_DIR", "/tmp/environment-frames"), exist_ok=True)
    scene.render.image_settings.file_format = "PNG"
    scene.render.resolution_x = 360
    scene.render.resolution_y = 640
    scene.render.resolution_percentage = 100
    scene.render.fps = 24
    scene.frame_set(1)


if __name__ == "__main__":
    build_scene()
    bpy.ops.render.render(animation=True)

# Executed by the environment-render GitHub Actions job.
