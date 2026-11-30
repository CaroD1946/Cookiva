"""
Builds a multi-object, UV-mapped, PBR-textured glTF 2.0 (.glb) test asset for Phở Bò
matching metadata.json hierarchy:
  FoodRoot
    ├── Bowl
    ├── Broth
    ├── Rice_Noodles
    ├── Beef
    ├── Green_Onion
    ├── Herbs
    └── Spices
Also generates thumbnail.webp from the Phở Bò reference photo.
"""

import io
import json
import math
import struct
import urllib.request
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "client" / "public" / "assets" / "3d" / "recipes" / "pho-bo"
OUT_DIR.mkdir(parents=True, exist_ok=True)


def make_png_bytes(img: Image.Image) -> bytes:
    buf = io.BytesIO()
    img.save(buf, format="PNG", optimize=True)
    return buf.getvalue()


def tex_bowl() -> bytes:
    w, h = 512, 512
    img = Image.new("RGB", (w, h), (239, 232, 219))
    draw = ImageDraw.Draw(img)
    # Subtle ceramic speckle & traditional indigo rim band
    rng = np.random.default_rng(7)
    for _ in range(900):
        x, y = int(rng.integers(0, w)), int(rng.integers(0, h))
        c = int(rng.integers(195, 228))
        draw.point((x, y), fill=(c, c - 6, c - 14))
    draw.rectangle([0, 185, w, 210], fill=(49, 76, 108))
    draw.rectangle([0, 214, w, 220], fill=(168, 122, 68))
    img = img.filter(ImageFilter.GaussianBlur(0.5))
    return make_png_bytes(img)


def tex_broth() -> bytes:
    w, h = 512, 512
    y_grid, x_grid = np.mgrid[0:h, 0:w]
    dist = np.sqrt((x_grid - w / 2) ** 2 + (y_grid - h / 2) ** 2) / (w / 2)
    dist = np.clip(dist, 0.0, 1.0)
    r = (224 - 65 * dist).astype(np.uint8)
    g = (145 - 62 * dist).astype(np.uint8)
    b = (56 - 28 * dist).astype(np.uint8)
    arr = np.stack([r, g, b], axis=-1)
    img = Image.fromarray(arr, mode="RGB")
    draw = ImageDraw.Draw(img, "RGBA")
    rng = np.random.default_rng(42)
    # Shimmering beef fat droplets & herb/spice flecks
    for _ in range(95):
        cx, cy = int(rng.integers(50, w - 50)), int(rng.integers(50, h - 50))
        rad = int(rng.integers(3, 12))
        draw.ellipse([cx - rad, cy - rad, cx + rad, cy + rad], fill=(255, 232, 165, 85), outline=(255, 245, 200, 110))
    for _ in range(140):
        cx, cy = int(rng.integers(40, w - 40)), int(rng.integers(40, h - 40))
        draw.ellipse([cx - 2, cy - 2, cx + 2, cy + 2], fill=(78, 42, 16, 95))
    return make_png_bytes(img)


def tex_noodles() -> bytes:
    w, h = 256, 256
    img = Image.new("RGB", (w, h), (245, 236, 212))
    draw = ImageDraw.Draw(img)
    for y in range(0, h, 8):
        shade = 236 + (y % 16) // 2
        draw.line([(0, y), (w, y)], fill=(shade, shade - 10, shade - 32), width=2)
    return make_png_bytes(img)


def tex_beef() -> bytes:
    w, h = 512, 512
    img = Image.new("RGB", (w, h), (146, 68, 54))
    draw = ImageDraw.Draw(img, "RGBA")
    rng = np.random.default_rng(19)
    # Brisket muscle grain + creamy fat marbling + dark charred edge
    for i in range(28):
        y = i * 18
        draw.line([(0, y), (w, y + int(rng.integers(-8, 9)))], fill=(118, 48, 38, 130), width=4)
    for i in range(16):
        y = i * 32 + 6
        draw.line([(0, y), (w, y + 10)], fill=(238, 214, 188, 125), width=3)
    draw.rectangle([0, 0, w, 26], fill=(78, 32, 22, 175))
    draw.rectangle([0, h - 26, w, h], fill=(78, 32, 22, 175))
    img = img.filter(ImageFilter.GaussianBlur(0.8))
    return make_png_bytes(img)


def tex_scallion() -> bytes:
    w, h = 256, 256
    img = Image.new("RGB", (w, h), (88, 148, 66))
    draw = ImageDraw.Draw(img)
    for x in range(0, w, 12):
        draw.line([(x, 0), (x, h)], fill=(116, 178, 84), width=3)
    draw.rectangle([0, 0, w, 40], fill=(228, 236, 206))
    return make_png_bytes(img)


def tex_herbs() -> bytes:
    w, h = 256, 256
    img = Image.new("RGB", (w, h), (58, 118, 56))
    draw = ImageDraw.Draw(img)
    # Leaf midrib & veins
    draw.line([(w // 2, 0), (w // 2, h)], fill=(128, 178, 98), width=5)
    for y in range(20, h - 20, 26):
        draw.line([(w // 2, y), (16, y - 22)], fill=(96, 154, 78), width=2)
        draw.line([(w // 2, y), (w - 16, y - 22)], fill=(96, 154, 78), width=2)
    return make_png_bytes(img)


def tex_spices() -> bytes:
    w, h = 256, 256
    img = Image.new("RGB", (w, h), (118, 64, 32))
    draw = ImageDraw.Draw(img)
    rng = np.random.default_rng(99)
    for _ in range(400):
        x, y = int(rng.integers(0, w)), int(rng.integers(0, h))
        draw.point((x, y), fill=(84, 42, 18))
    return make_png_bytes(img)


def compute_normals(positions: np.ndarray, indices: np.ndarray) -> np.ndarray:
    normals = np.zeros_like(positions, dtype=np.float32)
    tris = positions[indices.reshape(-1, 3)]
    v0, v1, v2 = tris[:, 0], tris[:, 1], tris[:, 2]
    face_n = np.cross(v1 - v0, v2 - v0)
    idx_tri = indices.reshape(-1, 3)
    for k in range(3):
        np.add.at(normals, idx_tri[:, k], face_n)
    lens = np.linalg.norm(normals, axis=1, keepdims=True)
    lens[lens < 1e-8] = 1.0
    return (normals / lens).astype(np.float32)


def build_lathe(profile_rz, segments=56):
    """Build closed lathe mesh around Y axis from [(r, y), ...]."""
    verts = []
    uvs = []
    indices = []
    n_prof = len(profile_rz)
    for i, (r, y) in enumerate(profile_rz):
        v_coord = i / max(1, n_prof - 1)
        for j in range(segments + 1):
            u_coord = j / segments
            ang = u_coord * math.pi * 2.0
            verts.append([r * math.cos(ang), y, r * math.sin(ang)])
            uvs.append([u_coord, v_coord])
    stride = segments + 1
    for i in range(n_prof - 1):
        for j in range(segments):
            a = i * stride + j
            b = a + 1
            c = (i + 1) * stride + j
            d = c + 1
            indices.extend([a, b, c, b, d, c])
    pos = np.array(verts, dtype=np.float32)
    uv = np.array(uvs, dtype=np.float32)
    idx = np.array(indices, dtype=np.uint32)
    norm = compute_normals(pos, idx)
    return pos, norm, uv, idx


def build_broth_disk(radius=1.22, rings=18, segments=56, y_base=0.68):
    verts, uvs, indices = [], [], []
    for i in range(rings + 1):
        t = i / rings
        r = radius * t
        ripple = 0.014 * math.sin(t * math.pi * 5.0) * (1.0 - 0.3 * t)
        for j in range(segments + 1):
            ang = (j / segments) * math.pi * 2.0
            x = r * math.cos(ang)
            z = r * math.sin(ang)
            y = y_base + ripple + 0.005 * math.cos(ang * 3.0) * t
            verts.append([x, y, z])
            uvs.append([0.5 + 0.5 * (x / radius), 0.5 + 0.5 * (z / radius)])
    stride = segments + 1
    for i in range(rings):
        for j in range(segments):
            a = i * stride + j
            b = a + 1
            c = (i + 1) * stride + j
            d = c + 1
            indices.extend([a, c, b, b, c, d])
    pos = np.array(verts, dtype=np.float32)
    uv = np.array(uvs, dtype=np.float32)
    idx = np.array(indices, dtype=np.uint32)
    norm = compute_normals(pos, idx)
    return pos, norm, uv, idx


def make_ribbon_strand(points, width=0.042, thickness=0.016):
    """Extrude a smooth 3D flat rice-noodle ribbon along a 3D polyline."""
    pts = np.array(points, dtype=np.float32)
    n = len(pts)
    verts, uvs, indices = [], [], []
    # Cross section: 4 corners of flat noodle (top-left, top-right, bottom-right, bottom-left)
    for i in range(n):
        p = pts[i]
        tang = pts[min(n - 1, i + 1)] - pts[max(0, i - 1)]
        tl = np.linalg.norm(tang)
        tang = tang / tl if tl > 1e-6 else np.array([1.0, 0.0, 0.0], dtype=np.float32)
        up = np.array([0.0, 1.0, 0.0], dtype=np.float32)
        side = np.cross(tang, up)
        sl = np.linalg.norm(side)
        side = side / sl if sl > 1e-6 else np.array([0.0, 0.0, 1.0], dtype=np.float32)
        up = np.cross(side, tang)
        hw, ht = width * 0.5, thickness * 0.5
        ring = [
            p - side * hw + up * ht,
            p + side * hw + up * ht,
            p + side * hw - up * ht,
            p - side * hw - up * ht,
        ]
        u = i / max(1, n - 1)
        for k, rv in enumerate(ring):
            verts.append(rv)
            uvs.append([u, k / 4.0])
    for i in range(n - 1):
        b0 = i * 4
        b1 = (i + 1) * 4
        for k in range(4):
            kn = (k + 1) % 4
            indices.extend([b0 + k, b1 + k, b0 + kn, b0 + kn, b1 + k, b1 + kn])
    return np.array(verts, dtype=np.float32), np.array(uvs, dtype=np.float32), np.array(indices, dtype=np.uint32)


def merge_parts(parts):
    all_pos, all_uv, all_idx = [], [], []
    offset = 0
    for pos, uv, idx in parts:
        all_pos.append(pos)
        all_uv.append(uv)
        all_idx.append(idx + offset)
        offset += len(pos)
    pos_m = np.concatenate(all_pos, axis=0)
    uv_m = np.concatenate(all_uv, axis=0)
    idx_m = np.concatenate(all_idx, axis=0)
    norm_m = compute_normals(pos_m, idx_m)
    return pos_m, norm_m, uv_m, idx_m


def build_rice_noodles():
    strands = []
    rng = np.random.default_rng(101)
    for s in range(18):
        ang0 = (s / 18.0) * math.pi * 2.0 + rng.uniform(-0.2, 0.2)
        r_base = 0.18 + (s % 4) * 0.19
        pts = []
        steps = 26
        for k in range(steps):
            t = k / (steps - 1)
            ang = ang0 + t * 2.6 + 0.35 * math.sin(t * math.pi * 3.0 + s)
            r = r_base + 0.24 * math.sin(t * math.pi * 2.0 + s * 0.7)
            r = min(0.88, max(0.08, r))
            y = 0.61 + 0.14 * math.sin(t * math.pi) + 0.025 * math.cos(t * 7.0 + s)
            pts.append([r * math.cos(ang), y, r * math.sin(ang)])
        strands.append(make_ribbon_strand(pts, width=0.044, thickness=0.015))
    return merge_parts(strands)


def build_beef_slice(cx, cy, cz, yaw, pitch, scale_xy=(0.24, 0.14), arch=0.05):
    nx, nz = 12, 8
    verts, uvs, indices = [], [], []
    # Double-sided thin organic wavy brisket slab (top + bottom layers)
    for layer, y_off in enumerate([0.014, -0.014]):
        for i in range(nx + 1):
            u = i / nx
            x0 = (u - 0.5) * 2.0 * scale_xy[0]
            for j in range(nz + 1):
                v = j / nz
                z0 = (v - 0.5) * 2.0 * scale_xy[1]
                # Organic irregular edge taper
                edge_r = math.sqrt((u - 0.5) ** 2 + (v - 0.5) ** 2)
                wobble = 1.0 + 0.12 * math.sin(u * 9.0) * math.cos(v * 7.0)
                px = x0 * wobble
                pz = z0 * wobble
                py = y_off + arch * math.cos((u - 0.5) * math.pi) - 0.02 * edge_r
                verts.append([px, py, pz])
                uvs.append([u, v])
    stride = nz + 1
    layer_count = (nx + 1) * (nz + 1)
    # Top surface
    for i in range(nx):
        for j in range(nz):
            a = i * stride + j
            b = a + 1
            c = (i + 1) * stride + j
            d = c + 1
            indices.extend([a, b, c, b, d, c])
    # Bottom surface (flipped winding)
    for i in range(nx):
        for j in range(nz):
            a = layer_count + i * stride + j
            b = a + 1
            c = layer_count + (i + 1) * stride + j
            d = c + 1
            indices.extend([a, c, b, b, c, d])
    pos = np.array(verts, dtype=np.float32)
    # Apply pitch & yaw rotation + translation
    cp, sp = math.cos(pitch), math.sin(pitch)
    cyw, syw = math.cos(yaw), math.sin(yaw)
    rot_p = np.array([[1, 0, 0], [0, cp, -sp], [0, sp, cp]], dtype=np.float32)
    rot_y = np.array([[cyw, 0, syw], [0, 1, 0], [-syw, 0, cyw]], dtype=np.float32)
    pos = (pos @ rot_p.T) @ rot_y.T + np.array([cx, cy, cz], dtype=np.float32)
    return pos, np.array(uvs, dtype=np.float32), np.array(indices, dtype=np.uint32)


def build_beef():
    slices = []
    configs = [
        (-0.34, 0.78, 0.14, 0.35, 0.18, (0.25, 0.15)),
        (-0.22, 0.81, 0.25, 0.65, 0.12, (0.24, 0.14)),
        (-0.46, 0.77, 0.02, -0.2, 0.22, (0.23, 0.13)),
        (-0.15, 0.79, -0.08, 1.1, 0.15, (0.22, 0.14)),
        (-0.32, 0.83, -0.18, -0.8, 0.1, (0.21, 0.13)),
        (-0.04, 0.77, 0.22, 0.15, 0.2, (0.22, 0.13)),
    ]
    for cx, cy, cz, yaw, pitch, sc in configs:
        slices.append(build_beef_slice(cx, cy, cz, yaw, pitch, sc))
    return merge_parts(slices)


def build_torus_ring(cx, cy, cz, major_r=0.055, minor_r=0.014, tilt_x=0.2, tilt_z=0.1, seg_u=14, seg_v=8):
    verts, uvs, indices = [], [], []
    for i in range(seg_u + 1):
        u = i / seg_u
        phi = u * math.pi * 2.0
        for j in range(seg_v + 1):
            v = j / seg_v
            theta = v * math.pi * 2.0
            x = (major_r + minor_r * math.cos(theta)) * math.cos(phi)
            z = (major_r + minor_r * math.cos(theta)) * math.sin(phi)
            y = minor_r * math.sin(theta)
            verts.append([x, y, z])
            uvs.append([u, v])
    stride = seg_v + 1
    for i in range(seg_u):
        for j in range(seg_v):
            a = i * stride + j
            b = a + 1
            c = (i + 1) * stride + j
            d = c + 1
            indices.extend([a, c, b, b, c, d])
    pos = np.array(verts, dtype=np.float32)
    cx_r, sx_r = math.cos(tilt_x), math.sin(tilt_x)
    cz_r, sz_r = math.cos(tilt_z), math.sin(tilt_z)
    rx = np.array([[1, 0, 0], [0, cx_r, -sx_r], [0, sx_r, cx_r]], dtype=np.float32)
    rz = np.array([[cz_r, -sz_r, 0], [sz_r, cz_r, 0], [0, 0, 1]], dtype=np.float32)
    pos = (pos @ rx.T) @ rz.T + np.array([cx, cy, cz], dtype=np.float32)
    return pos, np.array(uvs, dtype=np.float32), np.array(indices, dtype=np.uint32)


def build_green_onion():
    rng = np.random.default_rng(33)
    rings = []
    for i in range(18):
        ang = (i / 18.0) * math.pi * 2.0 + rng.uniform(-0.2, 0.2)
        dist = 0.25 + (i % 3) * 0.2
        cx = 0.22 + dist * math.cos(ang) * 0.65
        cz = 0.14 + dist * math.sin(ang) * 0.65
        cy = 0.74 + rng.uniform(0.0, 0.08)
        rings.append(
            build_torus_ring(
                cx,
                cy,
                cz,
                major_r=float(rng.uniform(0.042, 0.068)),
                minor_r=0.013,
                tilt_x=float(rng.uniform(-0.4, 0.4)),
                tilt_z=float(rng.uniform(-0.4, 0.4)),
            )
        )
    return merge_parts(rings)


def build_leaf(cx, cy, cz, yaw, tilt, length=0.22, width=0.1):
    nu, nv = 8, 6
    verts, uvs, indices = [], [], []
    for i in range(nu + 1):
        u = i / nu
        # Tapered basil leaf silhouette
        w_profile = math.sin(u * math.pi) ** 0.72
        x = (u - 0.3) * length
        arch_y = 0.045 * math.sin(u * math.pi)
        for j in range(nv + 1):
            v = j / nv
            z = (v - 0.5) * width * w_profile
            fold_y = abs(v - 0.5) * 0.025
            verts.append([x, arch_y + fold_y, z])
            uvs.append([v, u])
    stride = nv + 1
    for i in range(nu):
        for j in range(nv):
            a = i * stride + j
            b = a + 1
            c = (i + 1) * stride + j
            d = c + 1
            indices.extend([a, b, c, b, d, c, a, c, b, b, c, d])
    pos = np.array(verts, dtype=np.float32)
    ct, st = math.cos(tilt), math.sin(tilt)
    cyw, syw = math.cos(yaw), math.sin(yaw)
    rt = np.array([[ct, -st, 0], [st, ct, 0], [0, 0, 1]], dtype=np.float32)
    ry = np.array([[cyw, 0, syw], [0, 1, 0], [-syw, 0, cyw]], dtype=np.float32)
    pos = (pos @ rt.T) @ ry.T + np.array([cx, cy, cz], dtype=np.float32)
    return pos, np.array(uvs, dtype=np.float32), np.array(indices, dtype=np.uint32)


def build_herbs():
    leaves = []
    configs = [
        (0.32, 0.80, -0.34, 0.3, 0.18, 0.24, 0.11),
        (0.45, 0.83, -0.25, 1.2, 0.24, 0.22, 0.10),
        (0.24, 0.82, -0.46, -0.5, 0.15, 0.21, 0.095),
        (0.52, 0.78, -0.42, 2.1, 0.22, 0.20, 0.09),
        (0.18, 0.79, -0.22, 0.8, 0.12, 0.19, 0.085),
        (0.38, 0.85, -0.38, -1.3, 0.28, 0.18, 0.08),
        (0.48, 0.79, -0.12, 1.7, 0.14, 0.20, 0.09),
        (0.28, 0.84, -0.55, 2.6, 0.20, 0.21, 0.095),
    ]
    for cfg in configs:
        leaves.append(build_leaf(*cfg))
    return merge_parts(leaves)


def build_star_anise(cx, cy, cz, yaw, scale=0.11):
    """8-pointed star anise pod."""
    verts, uvs, indices = [], [], []
    points = 16
    verts.append([0.0, 0.025, 0.0])  # top center (0)
    uvs.append([0.5, 0.5])
    verts.append([0.0, -0.015, 0.0])  # bottom center (1)
    uvs.append([0.5, 0.5])
    for i in range(points):
        ang = (i / points) * math.pi * 2.0
        r = scale if i % 2 == 0 else scale * 0.42
        y = 0.01 if i % 2 == 0 else 0.004
        verts.append([r * math.cos(ang), y, r * math.sin(ang)])
        uvs.append([0.5 + 0.45 * math.cos(ang), 0.5 + 0.45 * math.sin(ang)])
    for i in range(points):
        cur = 2 + i
        nxt = 2 + ((i + 1) % points)
        indices.extend([0, nxt, cur, 1, cur, nxt])
    pos = np.array(verts, dtype=np.float32)
    cyw, syw = math.cos(yaw), math.sin(yaw)
    ry = np.array([[cyw, 0, syw], [0, 1, 0], [-syw, 0, cyw]], dtype=np.float32)
    pos = pos @ ry.T + np.array([cx, cy, cz], dtype=np.float32)
    return pos, np.array(uvs, dtype=np.float32), np.array(indices, dtype=np.uint32)


def build_cinnamon_stick(cx, cy, cz, yaw, length=0.28, radius=0.038):
    nu, nv = 10, 14
    verts, uvs, indices = [], [], []
    for i in range(nu + 1):
        u = i / nu
        z = (u - 0.5) * length
        for j in range(nv + 1):
            v = j / nv
            ang = v * math.pi * 1.85
            r = radius * (1.0 - 0.12 * v)
            verts.append([r * math.cos(ang), r * math.sin(ang) + radius, z])
            uvs.append([u, v])
    stride = nv + 1
    for i in range(nu):
        for j in range(nv):
            a = i * stride + j
            b = a + 1
            c = (i + 1) * stride + j
            d = c + 1
            indices.extend([a, b, c, b, d, c, a, c, b, b, c, d])
    pos = np.array(verts, dtype=np.float32)
    cyw, syw = math.cos(yaw), math.sin(yaw)
    ry = np.array([[cyw, 0, syw], [0, 1, 0], [-syw, 0, cyw]], dtype=np.float32)
    pos = pos @ ry.T + np.array([cx, cy, cz], dtype=np.float32)
    return pos, np.array(uvs, dtype=np.float32), np.array(indices, dtype=np.uint32)


def build_spices():
    parts = [
        build_star_anise(-0.36, 0.77, -0.34, 0.4, 0.115),
        build_star_anise(-0.52, 0.76, -0.22, 1.3, 0.105),
        build_cinnamon_stick(-0.42, 0.74, -0.52, 0.75, 0.28, 0.036),
    ]
    return merge_parts(parts)


def export_glb(objects_spec, out_path: Path):
    """Assemble binary glTF 2.0 (.glb) with FoodRoot parent node and named children."""
    bin_chunks = bytearray()
    buffer_views = []
    accessors = []
    images = []
    textures = []
    materials = []
    meshes = []
    nodes = []

    def pad4(buf: bytearray):
        while len(buf) % 4 != 0:
            buf.append(0)

    def add_bytes(data: bytes, target=None) -> int:
        pad4(bin_chunks)
        offset = len(bin_chunks)
        bin_chunks.extend(data)
        bv = {"buffer": 0, "byteOffset": offset, "byteLength": len(data)}
        if target is not None:
            bv["target"] = target
        buffer_views.append(bv)
        return len(buffer_views) - 1

    def add_accessor(bv_idx, comp_type, count, acc_type, min_v=None, max_v=None) -> int:
        acc = {
            "bufferView": bv_idx,
            "componentType": comp_type,
            "count": count,
            "type": acc_type,
        }
        if min_v is not None:
            acc["min"] = [float(x) for x in min_v]
        if max_v is not None:
            acc["max"] = [float(x) for x in max_v]
        accessors.append(acc)
        return len(accessors) - 1

    # Node 0: FoodRoot
    child_node_indices = []
    for idx_obj, obj in enumerate(objects_spec):
        pos, norm, uv, idx = obj["geom"]
        png_bytes = obj["png"]
        roughness = obj.get("roughness", 0.55)
        metalness = obj.get("metalness", 0.02)

        bv_img = add_bytes(png_bytes)
        images.append({"bufferView": bv_img, "mimeType": "image/png"})
        textures.append({"source": len(images) - 1})
        materials.append(
            {
                "name": f"Mat_{obj['name']}",
                "pbrMetallicRoughness": {
                    "baseColorTexture": {"index": len(textures) - 1},
                    "metallicFactor": metalness,
                    "roughnessFactor": roughness,
                },
                "doubleSided": obj.get("doubleSided", False),
            }
        )

        bv_pos = add_bytes(pos.astype("<f4").tobytes(), 34962)
        bv_norm = add_bytes(norm.astype("<f4").tobytes(), 34962)
        bv_uv = add_bytes(uv.astype("<f4").tobytes(), 34962)
        bv_idx = add_bytes(idx.astype("<u4").tobytes(), 34963)

        acc_pos = add_accessor(bv_pos, 5126, len(pos), "VEC3", pos.min(axis=0), pos.max(axis=0))
        acc_norm = add_accessor(bv_norm, 5126, len(norm), "VEC3")
        acc_uv = add_accessor(bv_uv, 5126, len(uv), "VEC2")
        acc_idx = add_accessor(bv_idx, 5125, len(idx), "SCALAR", [int(idx.min())], [int(idx.max())])

        meshes.append(
            {
                "name": obj["name"],
                "primitives": [
                    {
                        "attributes": {"POSITION": acc_pos, "NORMAL": acc_norm, "TEXCOORD_0": acc_uv},
                        "indices": acc_idx,
                        "material": len(materials) - 1,
                    }
                ],
            }
        )
        node_index = 1 + idx_obj
        child_node_indices.append(node_index)

    nodes.append({"name": "FoodRoot", "children": child_node_indices})
    for idx_obj, obj in enumerate(objects_spec):
        nodes.append({"name": obj["name"], "mesh": idx_obj})

    pad4(bin_chunks)
    gltf = {
        "asset": {"version": "2.0", "generator": "Cookiva-3D-Pipeline-1.0"},
        "scene": 0,
        "scenes": [{"name": "CookivaScene", "nodes": [0]}],
        "nodes": nodes,
        "meshes": meshes,
        "materials": materials,
        "textures": textures,
        "images": images,
        "accessors": accessors,
        "bufferViews": buffer_views,
        "buffers": [{"byteLength": len(bin_chunks)}],
    }

    json_bytes = json.dumps(gltf, separators=(",", ":")).encode("utf-8")
    while len(json_bytes) % 4 != 0:
        json_bytes += b" "

    total_len = 12 + 8 + len(json_bytes) + 8 + len(bin_chunks)
    header = struct.pack("<III", 0x46546C67, 2, total_len)
    json_chunk = struct.pack("<II", len(json_bytes), 0x4E4F534A) + json_bytes
    bin_chunk = struct.pack("<II", len(bin_chunks), 0x004E4942) + bytes(bin_chunks)

    out_path.write_bytes(header + json_chunk + bin_chunk)
    tri_total = sum(len(o["geom"][3]) // 3 for o in objects_spec)
    print(f"Exported {out_path} ({out_path.stat().st_size / 1024:.1f} KB, {tri_total} tris, {len(objects_spec)} objects)")


def build_thumbnail():
    url = (
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/03/"
        "Vietnamese_Beef_Noodle_Soup_at_Ming_Viet_Vietnamese_Cuisine_in_Central.jpg/"
        "960px-Vietnamese_Beef_Noodle_Soup_at_Ming_Viet_Vietnamese_Cuisine_in_Central.jpg"
    )
    thumb_path = OUT_DIR / "thumbnail.webp"
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "Cookiva-3D-Pipeline/1.0"})
        with urllib.request.urlopen(req, timeout=15) as resp:
            img = Image.open(io.BytesIO(resp.read())).convert("RGB")
            img.thumbnail((640, 640))
            img.save(thumb_path, format="WEBP", quality=82)
            print(f"Saved thumbnail -> {thumb_path} ({thumb_path.stat().st_size / 1024:.1f} KB)")
    except Exception as exc:
        print(f"Thumbnail download skipped ({exc}), generating placeholder webp...")
        img = Image.new("RGB", (512, 512), (200, 118, 46))
        img.save(thumb_path, format="WEBP", quality=82)


def main():
    bowl_profile = [
        (0.01, 0.0),
        (0.68, 0.0),
        (0.70, 0.08),
        (0.95, 0.24),
        (1.22, 0.56),
        (1.34, 0.90),
        (1.37, 0.94),
        (1.28, 0.94),
        (1.16, 0.58),
        (0.72, 0.20),
        (0.01, 0.16),
    ]
    objects = [
        {"name": "Bowl", "geom": build_lathe(bowl_profile, 56), "png": tex_bowl(), "roughness": 0.24, "metalness": 0.05},
        {"name": "Broth", "geom": build_broth_disk(), "png": tex_broth(), "roughness": 0.12, "metalness": 0.08, "doubleSided": True},
        {"name": "Rice_Noodles", "geom": build_rice_noodles(), "png": tex_noodles(), "roughness": 0.42},
        {"name": "Beef", "geom": build_beef(), "png": tex_beef(), "roughness": 0.48, "doubleSided": True},
        {"name": "Green_Onion", "geom": build_green_onion(), "png": tex_scallion(), "roughness": 0.36},
        {"name": "Herbs", "geom": build_herbs(), "png": tex_herbs(), "roughness": 0.52, "doubleSided": True},
        {"name": "Spices", "geom": build_spices(), "png": tex_spices(), "roughness": 0.68, "doubleSided": True},
    ]
    export_glb(objects, OUT_DIR / "model.glb")
    build_thumbnail()


if __name__ == "__main__":
    main()
