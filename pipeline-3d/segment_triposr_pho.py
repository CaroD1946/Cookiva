"""
Blender 5.3.0 script: Imports TripoSR baked OBJ + texture.png, orients & normalizes scale,
resizes texture to 1024px for mobile, decimates to <=24k tris, segments faces by
3D spatial zone + baked texture RGB into Cookiva's 7 Pho Bo objects under FoodRoot,
and exports client/public/assets/3d/recipes/pho-bo/model.glb.
"""

import math
import sys
from pathlib import Path

import bpy  # type: ignore
import bmesh  # type: ignore
from mathutils import Vector  # type: ignore

ROOT = Path(__file__).resolve().parent.parent
RAW_DIR = ROOT / "pipeline-3d" / "workspace" / "pho-bo" / "raw_mesh" / "0"
OUT_GLB = ROOT / "client" / "public" / "assets" / "3d" / "recipes" / "pho-bo" / "model.glb"

OBJ_PATH = RAW_DIR / "mesh.obj"
if not OBJ_PATH.exists():
    OBJ_PATH = RAW_DIR / "mesh.glb"  # TripoSR writes OBJ even when named .glb
TEX_PATH = RAW_DIR / "texture.png"


def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)

    # Copy/read as .obj so Blender's OBJ importer accepts it
    tmp_obj = RAW_DIR / "_import_mesh.obj"
    tmp_obj.write_bytes(OBJ_PATH.read_bytes())
    bpy.ops.wm.obj_import(filepath=str(tmp_obj))

    meshes = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    if not meshes:
        raise RuntimeError("No mesh imported from TripoSR output.")
    obj = meshes[0]
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)

    # Load and downscale baked texture to 1024x1024 for fast mobile WebGL
    img = bpy.data.images.load(str(TEX_PATH))
    if img.size[0] > 1024 or img.size[1] > 1024:
        img.scale(1024, 1024)
    img.pack()

    mat = bpy.data.materials.new(name="Mat_PhoBo_TripoSR")
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    tex_node = mat.node_tree.nodes.new("ShaderNodeTexImage")
    tex_node.image = img
    mat.node_tree.links.new(tex_node.outputs["Color"], bsdf.inputs["Base Color"])
    if "Roughness" in bsdf.inputs:
        bsdf.inputs["Roughness"].default_value = 0.48
    obj.data.materials.clear()
    obj.data.materials.append(mat)

    # Decimate to ~22,000 tris for mobile performance while keeping silhouette & UVs
    tri_count = sum(max(1, len(p.vertices) - 2) for p in obj.data.polygons)
    if tri_count > 22000:
        mod = obj.modifiers.new(name="DecimateMobile", type="DECIMATE")
        mod.ratio = max(0.05, 22000.0 / float(tri_count))
        bpy.ops.object.modifier_apply(modifier=mod.name)

    # Apply importer transform, then rotate shortest dimension (bowl height axis) to +Z
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    dims = obj.dimensions
    min_axis = min(range(3), key=lambda i: dims[i])
    if min_axis == 0:
        obj.rotation_euler = (0.0, math.pi / 2.0, 0.0)
    elif min_axis == 1:
        obj.rotation_euler = (math.pi / 2.0, 0.0, 0.0)
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

    # Flip 180 deg around X so the open bowl & toppings face +Z (upward)
    obj.rotation_euler = (math.pi, 0.0, 0.0)
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

    # Normalize bounding box: diameter ~2.15m centered at X=0,Y=0, minZ=0 so it fits comfortably in frame
    coords = [obj.matrix_world @ v.co for v in obj.data.vertices]
    min_x = min(c.x for c in coords)
    max_x = max(c.x for c in coords)
    min_y = min(c.y for c in coords)
    max_y = max(c.y for c in coords)
    min_z = min(c.z for c in coords)
    max_z = max(c.z for c in coords)
    span = max(max_x - min_x, max_y - min_y, 0.001)
    scale = 2.15 / span
    cx = (min_x + max_x) * 0.5
    cy = (min_y + max_y) * 0.5
    for v in obj.data.vertices:
        v.co.x = (v.co.x - cx) * scale
        v.co.y = (v.co.y - cy) * scale
        v.co.z = (v.co.z - min_z) * scale

    max_z_norm = (max_z - min_z) * scale
    r_max = 1.3

    # Read texture pixels into memory for fast RGB lookup per polygon UV
    w, h = img.size[0], img.size[1]
    pixels = list(img.pixels)  # RGBA flat float list

    def sample_rgb(u: float, v: float):
        px = min(w - 1, max(0, int((u % 1.0) * w)))
        py = min(h - 1, max(0, int((v % 1.0) * h)))
        idx = (py * w + px) * 4
        return pixels[idx], pixels[idx + 1], pixels[idx + 2]

    # Segment faces into 7 named Cookiva objects using 3D spatial zone + UV color
    uv_layer = obj.data.uv_layers.active.data if obj.data.uv_layers.active else None
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bm.faces.ensure_lookup_table()

    part_names = ["Bowl", "Broth", "Rice_Noodles", "Beef", "Green_Onion", "Herbs", "Spices"]
    buckets = {name: [] for name in part_names}

    for f in bm.faces:
        c = f.calc_center_median()
        r = math.hypot(c.x, c.y)
        # Outer rim / lower bowl wall -> Bowl
        if c.z < max_z_norm * 0.44 or r > r_max * 0.78:
            buckets["Bowl"].append(f.index)
            continue

        # Sample average RGB from face UVs
        if uv_layer is not None:
            loop_uvs = [uv_layer[l.index].uv for l in f.loops]
            u = sum(uv.x for uv in loop_uvs) / len(loop_uvs)
            v = sum(uv.y for uv in loop_uvs) / len(loop_uvs)
            rr, gg, bb = sample_rgb(u, v)
        else:
            rr, gg, bb = 0.5, 0.4, 0.3

        luma = (rr + gg + bb) / 3.0
        if gg > rr + 0.03 and gg > bb + 0.03:
            if c.y >= 0:
                buckets["Herbs"].append(f.index)
            else:
                buckets["Green_Onion"].append(f.index)
        elif rr > gg + 0.06 and luma < 0.58:
            buckets["Beef"].append(f.index)
        elif luma > 0.62 and abs(rr - bb) < 0.16:
            buckets["Rice_Noodles"].append(f.index)
        elif luma < 0.30 and r > r_max * 0.25:
            buckets["Spices"].append(f.index)
        else:
            buckets["Broth"].append(f.index)

    bm.free()

    # Create FoodRoot parent
    root = bpy.data.objects.new("FoodRoot", None)
    bpy.context.scene.collection.objects.link(root)

    created = []
    for name in part_names:
        face_indices = buckets[name]
        if not face_indices:
            continue
        part_mesh = obj.data.copy()
        part_obj = bpy.data.objects.new(name, part_mesh)
        bpy.context.scene.collection.objects.link(part_obj)

        bm_p = bmesh.new()
        bm_p.from_mesh(part_mesh)
        bm_p.faces.ensure_lookup_table()
        keep = set(face_indices)
        to_del = [f for f in bm_p.faces if f.index not in keep]
        bmesh.ops.delete(bm_p, geom=to_del, context="FACES")
        bm_p.to_mesh(part_mesh)
        bm_p.free()
        part_mesh.validate(verbose=False)

        part_obj.parent = root
        created.append((name, len(part_mesh.polygons)))

    # Remove original unsplit mesh
    bpy.data.objects.remove(obj, do_unlink=True)
    if tmp_obj.exists():
        tmp_obj.unlink()

    OUT_GLB.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.export_scene.gltf(
        filepath=str(OUT_GLB),
        export_format="GLB",
        export_image_format="WEBP",
        export_image_quality=82,
        export_yup=True,
        export_apply=True,
        export_materials="EXPORT",
        export_texcoords=True,
        export_normals=True,
    )
    print("SEGMENTED_EXPORT:", created, "->", OUT_GLB, f"({OUT_GLB.stat().st_size / 1024:.1f} KB)")


if __name__ == "__main__":
    main()
