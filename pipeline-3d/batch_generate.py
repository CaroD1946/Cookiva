"""
Cookiva Batch 3D Asset Generator (TripoSR + Blender Headless)
Generates raw TripoSR meshes and normalizes them into GLB assets for prioritized recipes.

Example:
  .\\pipeline-3d\\.venv-triposr\\Scripts\\python.exe .\\pipeline-3d\\batch_generate.py --offset 0 --limit 10 --low-vram
"""

import argparse
import json
import subprocess
import sys
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
PIPELINE_DIR = Path(__file__).resolve().parent
ASSETS_DIR = ROOT_DIR / "client" / "public" / "assets" / "3d"
MANIFEST_PATH = ASSETS_DIR / "manifest.json"
BLENDER_EXE = Path(r"D:\Blender\blender.exe")


def load_slugs(offset: int, limit: int):
    catalog = json.loads((ROOT_DIR / "client" / "src" / "lib" / "catalogRecipes.json").read_text(encoding="utf-8"))
    slugs = []
    for item in catalog:
        s = item.get("slug") if isinstance(item, dict) else (item[0] if isinstance(item, list) else None)
        if s:
            slugs.append(str(s))
    return slugs[offset : offset + limit]


def main():
    parser = argparse.ArgumentParser(description="Batch TripoSR + Blender GLB generator for Cookiva")
    parser.add_argument("--offset", type=int, default=0)
    parser.add_argument("--limit", type=int, default=5)
    parser.add_argument("--low-vram", action="store_true", help="Recommended for 4GB VRAM GPUs (RTX 2050)")
    parser.add_argument("--skip-existing", action="store_true", default=True)
    args = parser.parse_args()

    slugs = load_slugs(args.offset, args.limit)
    print(f"Batch queue ({len(slugs)} recipes): {slugs}")

    for idx, slug in enumerate(slugs, 1):
        out_glb = ASSETS_DIR / "recipes" / slug / "model.glb"
        if args.skip_existing and out_glb.exists():
            print(f"[{idx}/{len(slugs)}] Skipping {slug} (model.glb already exists)")
            continue

        print(f"\n[{idx}/{len(slugs)}] Running TripoSR for {slug}...")
        gen_cmd = [sys.executable, str(PIPELINE_DIR / "generate_3d.py"), "--slug", slug, "--confirm-download"]
        if args.low_vram:
            gen_cmd.append("--low-vram")
        subprocess.run(gen_cmd, check=True)

        raw_glb = PIPELINE_DIR / "workspace" / slug / "raw_mesh" / "0" / "mesh.glb"
        if raw_glb.exists() and BLENDER_EXE.exists():
            print(f"[{idx}/{len(slugs)}] Running Blender 5.3 optimization for {slug}...")
            bl_cmd = [
                str(BLENDER_EXE),
                "--background",
                "--python",
                str(PIPELINE_DIR / "blender_process.py"),
                "--",
                "--input",
                str(raw_glb),
                "--slug",
                slug,
                "--target-tris",
                "25000",
            ]
            subprocess.run(bl_cmd, check=True)

    print("\nBatch complete. Note: TripoSR outputs single-mesh GLBs; segment ingredients in Blender for multi-part Exploded View.")


if __name__ == "__main__":
    main()
