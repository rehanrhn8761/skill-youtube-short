import argparse
import colorsys
import hashlib
import json
import math
import os
import sys

import bpy
from mathutils import Quaternion, Vector


PALETTE = {
    "stone": (0.42, 0.39, 0.35),
    "wood": (0.34, 0.19, 0.10),
    "facade": (0.70, 0.53, 0.37),
    "brick": (0.43, 0.20, 0.15),
    "roof": (0.34, 0.13, 0.10),
    "water": (0.12, 0.34, 0.48),
    "grass": (0.20, 0.34, 0.16),
    "deck": (0.47, 0.31, 0.19),
    "cobblestone": (0.38, 0.37, 0.35),
    "chain": (0.18, 0.19, 0.20),
}


def parse_args():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    parser = argparse.ArgumentParser()
    parser.add_argument("--manifest", required=True)
    parser.add_argument("--output-dir", required=True)
    parser.add_argument("--scale", type=float, default=1.0)
    return parser.parse_args(argv)


def validate_manifest(data):
    required = (
        "episodeId", "seed", "fps", "width", "height",
        "frameCount", "environmentObjects", "cameraFrames",
    )
    if not isinstance(data, dict) or any(key not in data for key in required):
        raise ValueError("render manifest is missing required fields")
    if not isinstance(data["cameraFrames"], list) or len(data["cameraFrames"]) != data["frameCount"]:
        raise ValueError("camera frame count does not match manifest")
    if data["frameCount"] < 1:
        raise ValueError("render manifest contains no frames")
    for index, sample in enumerate(data["cameraFrames"]):
        if not isinstance(sample, dict) or sample.get("frame") != index:
            raise ValueError("camera frame samples must be ordered and zero-based")
        for key in ("position", "lookAt"):
            vector = sample.get(key)
            if not isinstance(vector, list) or len(vector) != 3:
                raise ValueError("camera " + key + " must contain three values")
            if not all(isinstance(value, (int, float)) and math.isfinite(value) for value in vector):
                raise ValueError("camera " + key + " contains a non-finite value")
        if not math.isfinite(sample.get("fovDeg", float("nan"))) or not 0 < sample["fovDeg"] < 180:
            raise ValueError("camera FOV must be between 0 and 180 degrees")


def clear_scene():
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)


def material_for(name, seed, cache):
    if name in cache:
        return cache[name]

    color = PALETTE.get(name)
    if color is None:
        digest = hashlib.sha256((seed + ":" + name).encode("utf-8")).digest()
        hue = digest[0] / 255.0
        saturation = 0.28 + (digest[1] / 255.0) * 0.24
        value = 0.48 + (digest[2] / 255.0) * 0.24
        color = colorsys.hsv_to_rgb(hue, saturation, value)

    material = bpy.data.materials.new(name="episode_" + name)
    material.diffuse_color = (*color, 1.0)
    material.use_nodes = True
    shader = material.node_tree.nodes.get("Principled BSDF")
    if shader:
        shader.inputs["Base Color"].default_value = (*color, 1.0)
        shader.inputs["Roughness"].default_value = 0.82
    cache[name] = material
    return material


def add_environment_object(item, seed, materials):
    name = item["id"]
    kind = item["kind"].lower()
    position = item["position"]
    size = item["size"]
    material = material_for(item["material"], seed, materials)

    if kind in ("barrel", "lamp", "well", "telegraph-pole", "water-tower"):
        radius = max(size[0], size[2]) * 0.5
        bpy.ops.mesh.primitive_cylinder_add(
            vertices=20,
            radius=radius,
            depth=size[1],
            location=position,
            rotation=(math.pi / 2.0, 0.0, 0.0),
        )
    else:
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=position)

    obj = bpy.context.object
    obj.name = "episode_" + name
    if kind not in ("barrel", "lamp", "well", "telegraph-pole", "water-tower"):
        obj.dimensions = size
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)

    obj.data.materials.append(material)
    if kind not in ("water", "grass") and min(size) > 0.08:
        bevel = obj.modifiers.new("small_edge_bevel", "BEVEL")
        bevel.width = min(size) * 0.025
        bevel.segments = 2
        obj.modifiers.new("weighted_normals", "WEIGHTED_NORMAL")
    return obj


def set_camera_pose(camera, sample):
    position = Vector(sample["position"])
    target = Vector(sample["lookAt"])
    direction = target - position
    if direction.length < 1e-8:
        raise ValueError("camera position and lookAt cannot be identical")

    camera.location = position
    track = direction.to_track_quat("-Z", "Y")
    roll = Quaternion((0.0, 0.0, -1.0), math.radians(sample.get("rollDeg", 0.0)))
    camera.rotation_mode = "QUATERNION"
    camera.rotation_quaternion = track @ roll

    vertical_fov = math.radians(sample["fovDeg"])
    camera.data.sensor_fit = "VERTICAL"
    camera.data.sensor_height = 24.0
    camera.data.lens = (camera.data.sensor_height * 0.5) / math.tan(vertical_fov * 0.5)


def configure_scene(data, output_dir, scale):
    scene = bpy.context.scene
    engines = bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items.keys()
    scene.render.engine = "BLENDER_EEVEE_NEXT" if "BLENDER_EEVEE_NEXT" in engines else "BLENDER_EEVEE"

    scene.render.resolution_x = max(2, int(round(data["width"] * scale / 2.0)) * 2)
    scene.render.resolution_y = max(2, int(round(data["height"] * scale / 2.0)) * 2)
    scene.render.resolution_percentage = 100
    scene.render.fps = data["fps"]
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"
    scene.render.image_settings.color_depth = "8"
    scene.render.film_transparent = False
    scene.view_settings.view_transform = "Standard"

    world = bpy.data.worlds.new("episode_world") if bpy.data.worlds.get("episode_world") is None else bpy.data.worlds["episode_world"]
    scene.world = world
    world.use_nodes = True
    background = world.node_tree.nodes.get("Background")
    background.inputs["Color"].default_value = (0.10, 0.14, 0.20, 1.0)
    background.inputs["Strength"].default_value = 0.55

    bpy.ops.object.camera_add(location=(0.0, 4.0, 8.0))
    camera = bpy.context.object
    camera.name = "episode_camera"
    camera.data.lens = 35
    camera.data.clip_start = 0.05
    camera.data.clip_end = 10000.0
    scene.camera = camera

    bpy.ops.object.light_add(type="AREA", location=(4.0, 9.0, 5.0))
    light = bpy.context.object
    light.name = "episode_key_light"
    light.data.energy = 1400
    light.data.shape = "DISK"
    light.data.size = 8.0
    light.rotation_euler = Vector((0.0, 0.0, 0.0)).__sub__(light.location).to_track_quat("-Z", "Y").to_euler()

    scene.render.filepath = os.path.join(output_dir, "frame_")
    scene.render.use_file_extension = True
    os.makedirs(output_dir, exist_ok=True)
    return scene, camera


def render(data, output_dir, scale):
    clear_scene()
    materials = {}
    for item in data["environmentObjects"]:
        add_environment_object(item, data["seed"], materials)

    scene, camera = configure_scene(data, output_dir, scale)
    for sample in data["cameraFrames"]:
        set_camera_pose(camera, sample)
        scene.frame_set(sample["frame"] + 1)
        bpy.context.view_layer.update()
        scene.render.filepath = os.path.join(
            output_dir,
            "frame_{:06d}.png".format(sample["frame"] + 1),
        )
        bpy.ops.render.render(write_still=True)


def main():
    args = parse_args()
    if not 0 < args.scale <= 1:
        raise ValueError("scale must be greater than 0 and no greater than 1")
    with open(args.manifest, "r", encoding="utf-8") as handle:
        data = json.load(handle)
    validate_manifest(data)
    render(data, args.output_dir, args.scale)


if __name__ == "__main__":
    main()
