"""
Cookiva Local AI 3D Generation Pipeline (Steps 1 & 2)
- Step 1: Collects reference images (top, 45deg, side, closeup) or pulls from Cookiva recipe data.
- Step 2: Checks GPU/CUDA/VRAM and invokes TripoSR in isolated .venv-triposr.
  Never downloads large (>1.5GB) weights without explicit --confirm-download.
"""

import argparse
import json
import os
import subprocess
import sys
import urllib.request
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
PIPELINE_DIR = Path(__file__).resolve().parent
ASSETS_3D_DIR = ROOT_DIR / "client" / "public" / "assets" / "3d" / "recipes"
TRIPOSR_DIR = PIPELINE_DIR / "TripoSR"


def check_hardware():
    info = {"cuda": False, "gpu_name": None, "vram_mb": 0}
    try:
        import torch  # type: ignore

        info["cuda"] = bool(torch.cuda.is_available())
        if info["cuda"]:
            info["gpu_name"] = torch.cuda.get_device_name(0)
            props = torch.cuda.get_device_properties(0)
            info["vram_mb"] = int(props.total_memory / (1024 * 1024))
    except Exception as exc:
        info["torch_error"] = str(exc)
    return info


def fetch_recipe_image(slug: str, out_dir: Path) -> Path | None:
    """Resolve reference image URL from catalogRecipes.json or core data."""
    catalog_path = ROOT_DIR / "client" / "src" / "lib" / "catalogRecipes.json"
    img_url = None
    if slug == "pho-bo":
        img_url = (
            "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/03/"
            "Vietnamese_Beef_Noodle_Soup_at_Ming_Viet_Vietnamese_Cuisine_in_Central.jpg/"
            "960px-Vietnamese_Beef_Noodle_Soup_at_Ming_Viet_Vietnamese_Cuisine_in_Central.jpg"
        )
    elif catalog_path.exists():
        data = json.loads(catalog_path.read_text(encoding="utf-8"))
        for item in data:
            if isinstance(item, dict) and item.get("slug") == slug:
                img_url = item.get("image")
                break
    if not img_url:
        return None
    out_dir.mkdir(parents=True, exist_ok=True)
    ref_path = out_dir / "ref_primary.jpg"
    if not ref_path.exists():
        print(f"[Step 1] Downloading reference image: {img_url}")
        req = urllib.request.Request(img_url, headers={"User-Agent": "Cookiva-3D-Pipeline/1.0"})
        with urllib.request.urlopen(req, timeout=20) as resp:
            ref_path.write_bytes(resp.read())
    return ref_path


def main():
    parser = argparse.ArgumentParser(description="Cookiva Local AI 3D Generator (TripoSR)")
    parser.add_argument("--slug", required=True, help="Recipe slug, e.g. pho-bo")
    parser.add_argument("--top", help="Optional top-down reference image path")
    parser.add_argument("--angle45", help="Optional 45-deg reference image path")
    parser.add_argument("--side", help="Optional side-view reference image path")
    parser.add_argument("--closeup", help="Optional ingredient close-up image path")
    parser.add_argument("--confirm-download", action="store_true", help="Allow downloading ~1.5GB TripoSR weights")
    parser.add_argument("--low-vram", action="store_true", help="Use smaller marching-cubes chunk size for <=4GB VRAM")
    args = parser.parse_args()

    work_dir = PIPELINE_DIR / "workspace" / args.slug
    refs_dir = work_dir / "references"
    raw_dir = work_dir / "raw_mesh"
    refs_dir.mkdir(parents=True, exist_ok=True)
    raw_dir.mkdir(parents=True, exist_ok=True)

    # Step 1: Reference Images
    primary_img = Path(args.angle45 or args.top or args.side) if (args.angle45 or args.top or args.side) else None
    if not primary_img:
        primary_img = fetch_recipe_image(args.slug, refs_dir)

    if not primary_img or not primary_img.exists():
        print(f"[Error] No reference image found for '{args.slug}'. Provide --angle45 / --top / --side.", file=sys.stderr)
        sys.exit(1)

    manifest = {
        "slug": args.slug,
        "references": {
            "primary": str(primary_img),
            "top": args.top,
            "angle45": args.angle45,
            "side": args.side,
            "closeup": args.closeup,
        },
    }
    (work_dir / "references.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    print(f"[Step 1] Reference image ready: {primary_img}")

    # Step 2: Hardware & TripoSR Check
    hw = check_hardware()
    print(f"[Step 2] Hardware: CUDA={hw['cuda']}, GPU={hw['gpu_name']}, VRAM={hw['vram_mb']} MiB")

    run_py = TRIPOSR_DIR / "run.py"
    if not run_py.exists():
        print(
            "[Fallback] TripoSR repo is not installed at pipeline-3d/TripoSR.\n"
            "  Run: .\\pipeline-3d\\setup_triposr.ps1\n"
            "  No large model weights were downloaded.",
            file=sys.stderr,
        )
        sys.exit(2)

    # Check if HuggingFace cache already has stabilityai/TripoSR
    hf_cache = Path.home() / ".cache" / "huggingface" / "hub" / "models--stabilityai--TripoSR"
    if not hf_cache.exists() and not args.confirm_download:
        print(
            "[Notice] TripoSR weights (~1.5 GB) are not cached locally.\n"
            "  Re-run with --confirm-download to authorize downloading stabilityai/TripoSR.",
            file=sys.stderr,
        )
        sys.exit(3)

    device = "cuda:0" if hw["cuda"] else "cpu"
    chunk_size = "4096" if (args.low_vram or (hw["vram_mb"] and hw["vram_mb"] <= 4500)) else "8192"
    mc_res = "192" if (args.low_vram or (hw["vram_mb"] and hw["vram_mb"] <= 4500)) else "256"

    cmd = [
        sys.executable,
        str(run_py),
        str(primary_img),
        "--output-dir",
        str(raw_dir),
        "--device",
        device,
        "--chunk-size",
        chunk_size,
        "--mc-resolution",
        mc_res,
        "--bake-texture",
        "--model-save-format",
        "glb",
    ]
    print(f"[Step 2] Running TripoSR ({device}, chunk={chunk_size}, mc_res={mc_res})...")
    subprocess.run(cmd, check=True)
    print(f"[Step 2] Raw mesh exported to {raw_dir}. Next: open in Blender or run blender_process.py.")


if __name__ == "__main__":
    main()
