"""
Cookiva Blender Processing & GLB Export Script (Steps 3 & 4)
Run headless via Blender:
  blender --background --python pipeline-3d/blender_process.py -- ^
    --input pipeline-3d/workspace/pho-bo/raw_mesh/0/mesh.glb ^
    --slug pho-bo ^
    --target-tris 25000
"""

import json
import math
import sys
from pathlib import Path

try:
    import bpy  # type: ignore
    from mathutils import Vector  # type: ignore
except ImportError:
    print(
        "[Error] This script must be run inside Blender:\n"
        "  blender --background --python pipeline-3d/blender_process.py -- --input <mesh> --slug <slug>",
        file=sys.stderr,
    )
    sys.exit(1)


def parse_args():
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    args = {"input": None, "slug": None, "target_tris": 25000, "output": None}
    i = 0
    while i < len(argv):
        k = argv[i]
        if k == "--input" and i + 1 < len(argv):
            args["input"] = argv[i + 1]
            i += 2
        elif k == "--slug" and i + 1 < len(argv):
            args["slug"] = argv[i + 1]
            i += 2
        elif k == "--target-tris" and i + 1 < len(argv):
            args["target_tris"] = int(argv[i + 1])
            i += 2
        elif k == "--output" and i + 1 < len(argv):
            args["output"] = argv[i + 1]
            i += 2
        else:
            i += 1
    if not args["input"] or not args["slug"]:
        raise ValueError("Required arguments: --input <file> --slug <recipe-slug>")
    return args


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def import_mesh(filepath: Path):
    ext = filepath.suffix.lower()
    if ext in (".glb", ".gltf"):
        bpy.ops.import_scene.gltf(filepath=str(filepath))
    elif ext == ".obj":
        bpy.ops.wm.obj_import(filepath=str(filepath))
    else:
        raise ValueError(f"Unsupported mesh format: {ext}")


def clean_and_decimate(obj, max_tris: int):
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.mesh.remove_doubles(threshold=0.0005)
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode="OBJECT")

    tri_count = sum(max(1, len(p.vertices) - 2) for p in obj.data.polygons)
    if tri_count > max_tris:
        ratio = max(0.08, min(1.0, max_tris / float(tri_count)))
        mod = obj.modifiers.new(name="CookivaDecimate", type="DECIMATE")
        mod.ratio = ratio
        bpy.ops.object.modifier_apply(modifier=mod.name)
    obj.select_set(False)


def ensure_food_root(mesh_objects):
    root = bpy.data.objects.get("FoodRoot")
    if root is None:
        root = bpy.data.objects.new("FoodRoot", None)
        bpy.context.scene.collection.objects.link(root)

    # Normalize combined bounding box to diameter ~2.6m centered at X=0,Z=0, minY=0
    min_v = Vector((math.inf, math.inf, math.inf))
    max_v = Vector((-math.inf, -math.inf, -math.inf))
    for obj in mesh_objects:
        for corner in obj.bound_box:
            wc = obj.matrix_world @ Vector(corner)
            min_v.x = min(min_v.x, wc.x)
            min_v.y = min(min_v.y, wc.y)
            min_v.z = min(min_v.z, wc.z)
            max_v.x = max(max_v.x, wc.x)
            max_v.y = max(max_v.y, wc.y)
            max_v.z = max(max_v.z, wc.z)

    span = max(max_v.x - min_v.x, max_v.y - min_v.y, 0.001)
    scale_factor = 2.6 / span
    center_x = (min_v.x + max_v.x) * 0.5
    center_y = (min_v.y + max_v.y) * 0.5

    for obj in mesh_objects:
        obj.parent = root
        obj.location.x = (obj.location.x - center_x) * scale_factor
        obj.location.y = (obj.location.y - center_y) * scale_factor
        obj.location.z = (obj.location.z - min_v.z) * scale_factor
        obj.scale *= scale_factor
        bpy.context.view_layer.objects.active = obj
        obj.select_set(True)
        bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
        obj.select_set(False)
    return root


def main():
    args = parse_args()
    in_path = Path(args["input"]).resolve()
    slug = args["slug"]
    out_dir = Path(__file__).resolve().parent.parent / "client" / "public" / "assets" / "3d" / "recipes" / slug
    out_dir.mkdir(parents=True, exist_ok=True)
    out_glb = Path(args["output"]).resolve() if args["output"] else (out_dir / "model.glb")

    clear_scene()
    import_mesh(in_path)

    meshes = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    if not meshes:
        raise RuntimeError("No mesh objects found in imported file.")

    if len(meshes) == 1:
        print(
            "[WARNING] Imported model is a SINGLE fused mesh!\n"
            "  TripoSR does not automatically segment ingredients.\n"
            "  Open the .blend / mesh in Blender Edit Mode, select faces per ingredient, and press P -> Selection,\n"
            "  then name objects (e.g. Bowl, Broth, Rice_Noodles, Beef, Green_Onion, Herbs, Spices) before exporting."
        )

    per_obj_budget = max(1200, args["target_tris"] // len(meshes))
    for obj in meshes:
        clean_and_decimate(obj, per_obj_budget)

    ensure_food_root(meshes)

    bpy.ops.export_scene.gltf(
        filepath=str(out_glb),
        export_format="GLB",
        export_yup=True,
        export_apply=True,
        export_materials="EXPORT",
        export_texcoords=True,
        export_normals=True,
    )
    print(f"[Step 4] Exported GLB ({len(meshes)} mesh object(s)) -> {out_glb}")


if __name__ == "__main__":
    main()
