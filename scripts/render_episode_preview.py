import argparse
import colorsys
import hashlib
import json
import math
import os
import sys

import bpy
from mathutils import Quaternion, Vector


GEOMETRIES = {
    "building", "paved-surface", "barrel", "crate", "wagon", "trough",
    "rail", "tower", "lamp", "well", "pole", "fence", "planked-surface",
    "surface", "wall", "facade", "roof", "structure",
}


def parse_args():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    parser = argparse.ArgumentParser()
    parser.add_argument("--manifest", required=True)
    parser.add_argument("--output-dir", required=True)
    parser.add_argument("--scale", type=float, default=1.0)
    return parser.parse_args(argv)


def is_finite_vector(value):
    return (
        isinstance(value, list)
        and len(value) == 3
        and all(isinstance(part, (int, float)) and math.isfinite(part) for part in value)
    )


def validate_manifest(data):
    required = (
        "episodeId", "seed", "fps", "width", "height", "frameCount",
        "world", "environmentObjects", "cameraFrames", "characterFrames",
    )
    if not isinstance(data, dict) or any(key not in data for key in required):
        raise ValueError("render manifest is missing required fields")
    if not isinstance(data["cameraFrames"], list) or len(data["cameraFrames"]) != data["frameCount"]:
        raise ValueError("camera frame count does not match manifest")
    if data["frameCount"] < 1:
        raise ValueError("render manifest contains no frames")

    world = data["world"]
    if not isinstance(world, dict) or world.get("timeOfDay") not in ("day", "golden-hour"):
        raise ValueError("render world has an unsupported timeOfDay")
    if not isinstance(world.get("backgroundColor"), str) or len(world["backgroundColor"]) != 7:
        raise ValueError("render world backgroundColor must be a hex color")
    if not isinstance(world.get("keyColor"), str) or len(world["keyColor"]) != 7:
        raise ValueError("render world keyColor must be a hex color")
    if not is_finite_vector(world.get("sunDirection")):
        raise ValueError("render world sunDirection must be a finite vec3")
    for key in ("keyIntensity", "ambientIntensity", "saturation"):
        if not isinstance(world.get(key), (int, float)) or not math.isfinite(world[key]):
            raise ValueError("render world " + key + " must be finite")

    if not isinstance(data["environmentObjects"], list):
        raise ValueError("environmentObjects must be an array")
    for item in data["environmentObjects"]:
        if not isinstance(item, dict):
            raise ValueError("environment object must be an object")
        for key in ("id", "kind", "geometry", "material"):
            if key not in item:
                raise ValueError("environment object is missing " + key)
        if item["geometry"] not in GEOMETRIES:
            raise ValueError("unsupported environment geometry: " + str(item["geometry"]))
        if not is_finite_vector(item.get("position")) or not is_finite_vector(item.get("size")):
            raise ValueError("environment object position and size must be finite vec3 values")
        if any(part <= 0 for part in item["size"]):
            raise ValueError("environment object dimensions must be positive")
        if not isinstance(item["material"], dict) or not isinstance(item["material"].get("name"), str):
            raise ValueError("environment object material must include a name")

    for index, sample in enumerate(data["cameraFrames"]):
        if not isinstance(sample, dict) or sample.get("frame") != index:
            raise ValueError("camera frame samples must be ordered and zero-based")
        for key in ("position", "lookAt"):
            if not is_finite_vector(sample.get(key)):
                raise ValueError("camera " + key + " must be a finite vec3")
        if not math.isfinite(sample.get("fovDeg", float("nan"))) or not 0 < sample["fovDeg"] < 180:
            raise ValueError("camera FOV must be between 0 and 180 degrees")

    if not isinstance(data["characterFrames"], list) or len(data["characterFrames"]) != data["frameCount"]:
        raise ValueError("character frame count does not match manifest")
    for index, sample in enumerate(data["characterFrames"]):
        if not isinstance(sample, dict) or sample.get("frame") != index:
            raise ValueError("character frame samples must be ordered and zero-based")
        if not isinstance(sample.get("characters"), list):
            raise ValueError("character frame characters must be an array")
        character_ids = set()
        for character in sample["characters"]:
            if not isinstance(character, dict) or not isinstance(character.get("characterId"), str) or not character["characterId"]:
                raise ValueError("character frame entries require a non-empty characterId")
            if character["characterId"] in character_ids:
                raise ValueError("character IDs must be unique within a frame")
            character_ids.add(character["characterId"])
            if character.get("pose") not in ("idle", "stand", "react"):
                raise ValueError("unsupported character pose: " + str(character.get("pose")))
            if character.get("expression") not in ("neutral", "curious", "surprised", "happy"):
                raise ValueError("unsupported character expression: " + str(character.get("expression")))
            if not is_finite_vector(character.get("position")):
                raise ValueError("character position must be a finite vec3")
            for key in ("yawDeg", "scale"):
                if not isinstance(character.get(key), (int, float)) or not math.isfinite(character[key]):
                    raise ValueError("character " + key + " must be finite")
            if character["scale"] <= 0:
                raise ValueError("character scale must be positive")


def clear_scene():
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)


def srgb_to_linear(channel):
    value = channel / 255.0
    return value / 12.92 if value <= 0.04045 else ((value + 0.055) / 1.055) ** 2.4


def hex_color(value):
    if not isinstance(value, str) or len(value) != 7 or not value.startswith("#"):
        raise ValueError("color must be a six-digit hex value")
    try:
        raw = [int(value[index:index + 2], 16) for index in (1, 3, 5)]
    except ValueError as error:
        raise ValueError("color must be a six-digit hex value") from error
    return tuple(srgb_to_linear(channel) for channel in raw)


def make_material(name, color, roughness, cache):
    key = name + ":" + ":".join("{:.4f}".format(channel) for channel in color)
    if key in cache:
        return cache[key]
    material = bpy.data.materials.new(name="episode_" + key.replace("#", ""))
    material.diffuse_color = (*color, 1.0)
    material.use_nodes = True
    shader = material.node_tree.nodes.get("Principled BSDF")
    if shader:
        shader.inputs["Base Color"].default_value = (*color, 1.0)
        shader.inputs["Roughness"].default_value = roughness
    cache[key] = material
    return material


def material_for(spec, seed, cache):
    name = spec["name"]
    if spec.get("baseColor"):
        color = hex_color(spec["baseColor"])
    else:
        digest = hashlib.sha256((seed + ":" + name).encode("utf-8")).digest()
        hue = digest[0] / 255.0
        saturation = 0.28 + (digest[1] / 255.0) * 0.24
        value = 0.48 + (digest[2] / 255.0) * 0.24
        color = colorsys.hsv_to_rgb(hue, saturation, value)
    return make_material(name, color, spec.get("roughness", 0.82), cache)


def derived_material(parent, name, factor, cache):
    color = tuple(max(0.0, min(1.0, channel * factor)) for channel in parent.diffuse_color[:3])
    return make_material(name, color, 0.85, cache)


def add_box(name, location, size, material, bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=location)
    obj = bpy.context.object
    obj.name = name
    obj.dimensions = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.data.materials.append(material)
    if bevel > 0:
        modifier = obj.modifiers.new("edge_bevel", "BEVEL")
        modifier.width = min(bevel, min(size) * 0.45)
        modifier.segments = 2
        obj.modifiers.new("weighted_normals", "WEIGHTED_NORMAL")
    return obj


def add_cylinder_y(name, location, radius, depth, material):
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=24, radius=radius, depth=depth, location=location,
        rotation=(math.pi / 2.0, 0.0, 0.0),
    )
    obj = bpy.context.object
    obj.name = name
    obj.data.materials.append(material)
    obj.modifiers.new("weighted_normals", "WEIGHTED_NORMAL")
    return obj


def add_cylinder_x(name, location, radius, depth, material):
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=24, radius=radius, depth=depth, location=location,
        rotation=(0.0, math.pi / 2.0, 0.0),
    )
    obj = bpy.context.object
    obj.name = name
    obj.data.materials.append(material)
    obj.modifiers.new("weighted_normals", "WEIGHTED_NORMAL")
    return obj


def add_gable_roof(name, location, width, depth, roof_height, material):
    half_width = width * 0.5
    half_depth = depth * 0.5
    vertices = [
        (-half_width, 0.0, -half_depth), (half_width, 0.0, -half_depth),
        (0.0, roof_height, -half_depth), (-half_width, 0.0, half_depth),
        (half_width, 0.0, half_depth), (0.0, roof_height, half_depth),
    ]
    faces = [(0, 1, 2), (3, 5, 4), (0, 2, 5, 3), (2, 1, 4, 5), (0, 3, 4, 1)]
    mesh = bpy.data.meshes.new(name + "_mesh")
    mesh.from_pydata(vertices, [], faces)
    mesh.materials.append(material)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = location
    return obj


def add_building(item, material, accent, dark):
    name = item["id"]
    x, y, z = item["position"]
    width, height, depth = item["size"]
    add_box("episode_" + name + "_body", (x, y, z), (width, height, depth), material, min(width, height, depth) * 0.025)
    roof_height = max(0.2, min(height * 0.28, width * 0.22))
    add_gable_roof("episode_" + name + "_roof", (x, y + height * 0.5, z), width * 1.08, depth * 1.08, roof_height, accent)

    front_z = z + depth * 0.5
    window_width = width * 0.14
    window_height = height * 0.20
    window_y = y + height * 0.12
    for index, direction in enumerate((-1, 1)):
        window_x = x + direction * width * 0.25
        add_box("episode_" + name + "_window_" + str(index), (window_x, window_y, front_z + 0.012), (window_width, window_height, 0.025), dark, min(window_width, window_height) * 0.06)
        add_box("episode_" + name + "_sill_" + str(index), (window_x, window_y - window_height * 0.56, front_z + 0.035), (window_width * 1.22, max(0.035, height * 0.025), 0.08), accent)


def add_crate(item, material, accent):
    name = item["id"]
    x, y, z = item["position"]
    width, height, depth = item["size"]
    add_box("episode_" + name + "_body", (x, y, z), (width, height, depth), material, min(width, height, depth) * 0.035)
    front_z = z + depth * 0.5 + 0.012
    slat_height = height * 0.12
    for index, fraction in enumerate((-0.32, 0.0, 0.32)):
        add_box("episode_" + name + "_slat_" + str(index), (x, y + height * fraction, front_z), (width * 0.92, slat_height, 0.035), accent, slat_height * 0.12)
    for index, fraction in enumerate((-0.42, 0.42)):
        add_box("episode_" + name + "_corner_" + str(index), (x + width * fraction, y, front_z + 0.018), (width * 0.07, height * 0.94, 0.05), material, width * 0.025)


def add_barrel(item, material, accent):
    name = item["id"]
    x, y, z = item["position"]
    width, height, depth = item["size"]
    radius = max(width, depth) * 0.46
    add_cylinder_y("episode_" + name + "_body", (x, y, z), radius, height, material)
    for index, fraction in enumerate((-0.34, 0.34)):
        add_cylinder_y("episode_" + name + "_band_" + str(index), (x, y + height * fraction, z), radius * 1.035, height * 0.055, accent)


def add_wagon(item, material, accent, dark):
    name = item["id"]
    x, y, z = item["position"]
    width, height, depth = item["size"]
    add_box("episode_" + name + "_bed", (x, y + height * 0.08, z), (width, height * 0.48, depth), material, min(width, depth) * 0.025)
    wheel_radius = min(height, depth) * 0.30
    wheel_depth = max(0.08, width * 0.08)
    for side, side_name in ((-1, "left"), (1, "right")):
        for end, end_name in ((-1, "rear"), (1, "front")):
            add_cylinder_x("episode_" + name + "_wheel_" + side_name + "_" + end_name, (x + side * (width * 0.5 + wheel_depth * 0.35), y - height * 0.20, z + end * depth * 0.31), wheel_radius, wheel_depth, dark)
    for side, suffix in ((-1, "a"), (1, "b")):
        add_box("episode_" + name + "_handle_" + suffix, (x + side * width * 0.23, y - height * 0.02, z + depth * 0.86), (width * 0.06, height * 0.06, depth * 0.72), accent)


def add_character_sphere(name, parent, location, scale, material):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=12)
    obj = bpy.context.object
    obj.name = name
    obj.parent = parent
    obj.location = location
    obj.scale = scale
    obj.data.materials.append(material)
    for polygon in obj.data.polygons:
        polygon.use_smooth = True
    return obj


def create_character(character_id, materials):
    root = bpy.data.objects.new("episode_character_" + character_id, None)
    bpy.context.collection.objects.link(root)
    root.empty_display_type = "PLAIN_AXES"
    root.hide_render = True

    skin = make_material("character_skin", hex_color("#e7b08c"), 0.78, materials)
    shirt = make_material("character_shirt", hex_color("#39877f"), 0.86, materials)
    trousers = make_material("character_trousers", hex_color("#35455d"), 0.88, materials)
    features = make_material("character_features", hex_color("#252c36"), 0.72, materials)
    rig = {
        "root": root,
        "head": add_character_sphere("character_head", root, (0.0, 1.55, 0.0), (0.36, 0.39, 0.32), skin),
        "body": add_character_sphere("character_body", root, (0.0, 1.0, 0.0), (0.31, 0.45, 0.22), shirt),
        "leftArm": add_character_sphere("character_left_arm", root, (-0.4, 1.0, 0.0), (0.12, 0.34, 0.13), shirt),
        "rightArm": add_character_sphere("character_right_arm", root, (0.4, 1.0, 0.0), (0.12, 0.34, 0.13), shirt),
        "leftLeg": add_character_sphere("character_left_leg", root, (-0.14, 0.43, 0.0), (0.14, 0.38, 0.16), trousers),
        "rightLeg": add_character_sphere("character_right_leg", root, (0.14, 0.43, 0.0), (0.14, 0.38, 0.16), trousers),
        "leftEye": add_character_sphere("character_left_eye", root, (-0.13, 1.61, 0.29), (0.045, 0.055, 0.035), features),
        "rightEye": add_character_sphere("character_right_eye", root, (0.13, 1.61, 0.29), (0.045, 0.055, 0.035), features),
        "mouth": add_character_sphere("character_mouth", root, (0.0, 1.43, 0.30), (0.09, 0.025, 0.025), features),
    }
    return rig


def apply_character_state(rig, state, camera):
    root = rig["root"]
    root.location = state["position"]
    yaw = Quaternion((0.0, 1.0, 0.0), math.radians(state["yawDeg"]))
    root.rotation_mode = "QUATERNION"
    root.rotation_quaternion = camera.rotation_quaternion @ yaw
    root.scale = (state["scale"],) * 3
    root.hide_render = False

    reacting = state["pose"] == "react"
    arm_y = 1.22 if reacting else 1.0
    rig["leftArm"].location = (-0.4, arm_y, 0.02 if reacting else 0.0)
    rig["rightArm"].location = (0.4, arm_y, 0.02 if reacting else 0.0)
    rig["leftArm"].rotation_euler = (0.0, 0.0, math.radians(reacting * 42))
    rig["rightArm"].rotation_euler = (0.0, 0.0, math.radians(reacting * -42))

    expression = state["expression"]
    eye_height = 0.085 if expression == "surprised" else 0.055
    rig["leftEye"].scale = (0.045, eye_height, 0.035)
    rig["rightEye"].scale = (0.045, eye_height, 0.035)
    rig["mouth"].scale = (
        (0.055, 0.075, 0.025) if expression == "surprised"
        else (0.09, 0.035, 0.025) if expression == "happy"
        else (0.07, 0.025, 0.025) if expression == "curious"
        else (0.075, 0.02, 0.025)
    )


def add_environment_object(item, seed, materials):
    name = item["id"]
    geometry = item["geometry"]
    x, y, z = item["position"]
    width, height, depth = item["size"]
    material = material_for(item["material"], seed, materials)
    accent = derived_material(material, "accent", 1.18, materials)
    dark = derived_material(material, "shadow", 0.30, materials)

    if geometry in ("building", "facade"):
        add_building(item, material, accent, dark)
    elif geometry == "crate":
        add_crate(item, material, accent)
    elif geometry == "barrel":
        add_barrel(item, material, accent)
    elif geometry == "wagon":
        add_wagon(item, material, accent, dark)
    elif geometry == "trough":
        add_box("episode_" + name + "_body", (x, y, z), (width, height, depth), material, min(width, height, depth) * 0.04)
        add_box("episode_" + name + "_interior", (x, y + height * 0.48, z), (width * 0.76, height * 0.08, depth * 0.72), dark)
    elif geometry == "rail":
        for index, fraction in enumerate((-0.42, 0.42)):
            add_box("episode_" + name + "_post_" + str(index), (x + width * fraction, y, z), (width * 0.08, height, depth), material)
        add_box("episode_" + name + "_bar", (x, y + height * 0.28, z), (width, height * 0.12, depth), accent)
    elif geometry == "tower":
        for index, (dx, dz) in enumerate(((-0.38, -0.38), (0.38, -0.38), (-0.38, 0.38), (0.38, 0.38))):
            add_box("episode_" + name + "_support_" + str(index), (x + width * dx, y - height * 0.17, z + depth * dz), (width * 0.10, height * 0.68, depth * 0.10), accent)
        add_cylinder_y("episode_" + name + "_tank", (x, y + height * 0.28, z), max(width, depth) * 0.47, height * 0.40, material)
    elif geometry == "lamp":
        add_cylinder_y("episode_" + name + "_post", (x, y, z), max(width, depth) * 0.22, height * 0.88, material)
        add_box("episode_" + name + "_arm", (x + width * 1.4, y + height * 0.38, z), (width * 3.1, height * 0.045, width * 0.045), accent)
        add_box("episode_" + name + "_lantern", (x + width * 2.65, y + height * 0.24, z), (width * 0.9, height * 0.23, width * 0.9), derived_material(accent, "lantern", 1.45, materials), width * 0.08)
    elif geometry == "well":
        radius = max(width, depth) * 0.42
        add_cylinder_y("episode_" + name + "_base", (x, y - height * 0.10, z), radius, height * 0.75, material)
        add_cylinder_y("episode_" + name + "_rim", (x, y + height * 0.31, z), radius * 1.12, height * 0.10, accent)
        for index, dx in enumerate((-0.75, 0.75)):
            add_box("episode_" + name + "_post_" + str(index), (x + width * dx * 0.35, y + height * 0.42, z), (width * 0.07, height * 0.9, depth * 0.07), accent)
        add_box("episode_" + name + "_crossbar", (x, y + height * 0.82, z), (width * 0.92, height * 0.07, depth * 0.07), accent)
    elif geometry == "pole":
        add_cylinder_y("episode_" + name + "_post", (x, y, z), max(width, depth) * 0.23, height, material)
        add_box("episode_" + name + "_crossbar", (x, y + height * 0.36, z), (width * 3.0, height * 0.035, depth * 0.035), accent)
    elif geometry == "fence":
        post_count = max(2, int(math.ceil(width / 2.0)) + 1)
        for index in range(post_count):
            fraction = index / (post_count - 1) - 0.5
            add_box("episode_" + name + "_post_" + str(index), (x + fraction * width, y, z), (max(0.07, width * 0.035), height, max(0.07, depth)), material)
        for index, level in enumerate((0.22, 0.62)):
            add_box("episode_" + name + "_rail_" + str(index), (x, y + height * level, z), (width, height * 0.09, depth * 1.25), accent)
    elif geometry == "planked-surface":
        add_box("episode_" + name + "_base", (x, y, z), (width, height, depth), material)
        plank_count = max(1, int(math.ceil(width / 0.45)))
        plank_width = width / plank_count
        for index in range(plank_count):
            plank_x = x - width * 0.5 + plank_width * (index + 0.5)
            add_box("episode_" + name + "_plank_" + str(index), (plank_x, y + height * 0.55, z), (plank_width * 0.94, max(0.015, height * 0.10), depth * 0.96), accent if index % 3 == 0 else material)
    elif geometry == "paved-surface":
        add_box("episode_" + name + "_base", (x, y, z), (width, height, depth), material)
        tile_x = max(0.55, min(1.2, width / max(1, round(width / 0.9))))
        tile_z = max(0.45, min(0.9, depth / max(1, round(depth / 0.68))))
        columns = max(1, int(math.ceil(width / tile_x)))
        rows = max(1, int(math.ceil(depth / tile_z)))
        tile_height = max(0.025, min(0.06, height * 0.35))
        for row in range(rows):
            for column in range(columns):
                offset = tile_x * 0.5 if row % 2 else 0.0
                tile_pos_x = x - width * 0.5 + tile_x * (column + 0.5) + offset
                tile_pos_z = z - depth * 0.5 + tile_z * (row + 0.5)
                if tile_pos_x > x + width * 0.5 - tile_x * 0.35:
                    continue
                add_box("episode_" + name + "_tile_" + str(row) + "_" + str(column), (tile_pos_x, y + height * 0.5 + tile_height * 0.5, tile_pos_z), (tile_x * 0.90, tile_height, tile_z * 0.90), material, tile_height * 0.20)
    elif geometry == "roof":
        add_gable_roof("episode_" + name, (x, y, z), width, depth, height, material)
    elif geometry == "surface":
        add_box("episode_" + name, (x, y, z), (width, max(0.025, height), depth), material)
    elif geometry in ("wall", "structure"):
        add_box("episode_" + name, (x, y, z), (width, height, depth), material, min(width, height, depth) * 0.025)
    else:
        raise ValueError("unsupported environment geometry: " + str(geometry))


def set_camera_pose(camera, sample):
    position = Vector(sample["position"])
    target = Vector(sample["lookAt"])
    direction = target - position
    if direction.length < 1e-8:
        raise ValueError("camera position and lookAt cannot be identical")
    camera.location = position
    forward = direction.normalized()
    world_up = Vector((0.0, 1.0, 0.0))
    projected_up = world_up - forward * world_up.dot(forward)
    if projected_up.length < 1e-8:
        world_up = Vector((0.0, 0.0, 1.0))
        projected_up = world_up - forward * world_up.dot(forward)
    projected_up.normalize()
    track = direction.to_track_quat("-Z", "Y")
    current_up = track @ Vector((0.0, 1.0, 0.0))
    alignment_angle = math.atan2(
        forward.dot(current_up.cross(projected_up)),
        current_up.dot(projected_up),
    )
    alignment = Quaternion(forward, alignment_angle)
    roll = Quaternion((0.0, 0.0, -1.0), math.radians(sample.get("rollDeg", 0.0)))
    camera.rotation_mode = "QUATERNION"
    camera.rotation_quaternion = alignment @ track @ roll
    vertical_fov = math.radians(sample["fovDeg"])
    camera.data.sensor_fit = "VERTICAL"
    camera.data.sensor_height = 24.0
    camera.data.lens = (camera.data.sensor_height * 0.5) / math.tan(vertical_fov * 0.5)


def configure_grade(scene, saturation):
    if hasattr(scene, "compositing_node_group"):
        tree = bpy.data.node_groups.new("episode_color_grade", "CompositorNodeTree")
        scene.compositing_node_group = tree
        tree.interface.new_socket(name="Image", in_out="OUTPUT", socket_type="NodeSocketColor")
        render_layers = tree.nodes.new("CompositorNodeRLayers")
        hue_saturation = tree.nodes.new("CompositorNodeHueSat")
        hue_saturation.inputs["Saturation"].default_value = saturation
        group_output = tree.nodes.new("NodeGroupOutput")
        tree.links.new(render_layers.outputs["Image"], hue_saturation.inputs["Image"])
        tree.links.new(hue_saturation.outputs["Image"], group_output.inputs["Image"])
        return

    if not hasattr(scene, "node_tree"):
        raise RuntimeError("Blender exposes no supported compositor API")
    scene.use_nodes = True
    tree = scene.node_tree
    tree.nodes.clear()
    render_layers = tree.nodes.new("CompositorNodeRLayers")
    hue_saturation = tree.nodes.new("CompositorNodeHueSat")
    hue_saturation.inputs["Saturation"].default_value = saturation
    composite = tree.nodes.new("CompositorNodeComposite")
    tree.links.new(render_layers.outputs["Image"], hue_saturation.inputs["Image"])
    tree.links.new(hue_saturation.outputs["Image"], composite.inputs["Image"])


def configure_scene(data, output_dir, scale):
    scene = bpy.context.scene
    engines = bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items.keys()
    scene.render.engine = "BLENDER_EEVEE_NEXT" if "BLENDER_EEVEE_NEXT" in engines else "BLENDER_EEVEE"
    scene.render.resolution_x = max(2, int(round(data["width"] * scale / 2.0)) * 2
    )
    scene.render.resolution_y = max(2, int(round(data["height"] * scale / 2.0)) * 2
    )
    scene.render.resolution_percentage = 100
    scene.render.fps = data["fps"]
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"
    scene.render.image_settings.color_depth = "8"
    scene.render.film_transparent = False
    scene.view_settings.view_transform = "Standard"
    scene.view_settings.look = "Medium High Contrast"

    world_data = data["world"]
    world = bpy.data.worlds.new("episode_world") if bpy.data.worlds.get("episode_world") is None else bpy.data.worlds["episode_world"]
    scene.world = world
    world.use_nodes = True
    background = world.node_tree.nodes.get("Background")
    background.inputs["Color"].default_value = (*hex_color(world_data["backgroundColor"]), 1.0)
    background.inputs["Strength"].default_value = world_data["ambientIntensity"]

    camera = bpy.data.objects.new("episode_camera", bpy.data.cameras.new("episode_camera_data"))
    bpy.context.collection.objects.link(camera)
    camera.data.clip_start = 0.05
    camera.data.clip_end = 10000.0
    scene.camera = camera

    target = Vector(data["cameraFrames"][0]["lookAt"])
    sun_direction = Vector(world_data["sunDirection"]).normalized()
    light_location = target + sun_direction * 22.0
    bpy.ops.object.light_add(type="AREA", location=light_location)
    light = bpy.context.object
    light.name = "episode_key_light"
    light.data.energy = 1600.0 * world_data["keyIntensity"]
    light.data.shape = "DISK"
    light.data.size = 8.0
    light.data.color = hex_color(world_data["keyColor"])
    light.rotation_euler = (target - light.location).to_track_quat("-Z", "Y").to_euler()

    configure_grade(scene, world_data["saturation"])
    scene.render.filepath = os.path.join(output_dir, "frame_")
    scene.render.use_file_extension = True
    os.makedirs(output_dir, exist_ok=True)
    return scene, camera


def render(data, output_dir, scale):
    clear_scene()
    materials = {}
    for item in data["environmentObjects"]:
        add_environment_object(item, data["seed"], materials)
    character_ids = {
        character["characterId"]
        for sample in data["characterFrames"]
        for character in sample["characters"]
    }
    character_rigs = {
        character_id: create_character(character_id, materials)
        for character_id in sorted(character_ids)
    }
    scene, camera = configure_scene(data, output_dir, scale)
    for camera_sample, character_sample in zip(data["cameraFrames"], data["characterFrames"]):
        set_camera_pose(camera, camera_sample)
        scene.frame_set(camera_sample["frame"] + 1)
        active_characters = set()
        for state in character_sample["characters"]:
            character_id = state["characterId"]
            apply_character_state(character_rigs[character_id], state, camera)
            active_characters.add(character_id)
        for character_id, rig in character_rigs.items():
            rig["root"].hide_render = character_id not in active_characters
        bpy.context.view_layer.update()
        scene.render.filepath = os.path.join(output_dir, "frame_{:06d}.png".format(camera_sample["frame"] + 1))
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
