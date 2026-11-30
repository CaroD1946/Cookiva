<#
.SYNOPSIS
  Cookiva Next-Gen 3D Engine - Local AI (TripoSR) Environment Setup (Windows)
  100% Free & Open-Source. Runs in an isolated Python venv (.venv-triposr).
#>
param(
  [switch]$ConfirmDownload
)

$ErrorActionPreference = "Stop"
$PipelineDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$VenvDir = Join-Path $PipelineDir ".venv-triposr"
$TripoRepoDir = Join-Path $PipelineDir "TripoSR"

Write-Host "=== COOKIVA LOCAL AI 3D PIPELINE SETUP ===" -ForegroundColor Cyan

# 1. Check Python
$pyVersion = python --version 2>&1
Write-Host "[1/5] Python: $pyVersion"

# 2. Check NVIDIA GPU & VRAM
Write-Host "[2/5] Checking GPU / CUDA / VRAM..."
try {
  $gpuInfo = nvidia-smi --query-gpu=name,memory.total,driver_version --format=csv,noheader 2>$null
  if ($gpuInfo) {
    Write-Host "  Detected GPU: $gpuInfo" -ForegroundColor Green
    if ($gpuInfo -match "(\d+)\s*MiB") {
      $vramMb = [int]$Matches[1]
      if ($vramMb -lt 6000) {
        Write-Host "  Note: GPU has $vramMb MiB VRAM (< 6 GB). Use --low-vram (chunk-size 4096-8192) when running TripoSR." -ForegroundColor Yellow
      }
    }
  } else {
    Write-Host "  No NVIDIA GPU detected. TripoSR will fall back to CPU mode (slower)." -ForegroundColor Yellow
  }
} catch {
  Write-Host "  nvidia-smi not found. CPU fallback mode will be used." -ForegroundColor Yellow
}

# 3. Create isolated venv
Write-Host "[3/5] Creating isolated venv at $VenvDir ..."
if (!(Test-Path $VenvDir)) {
  python -m venv $VenvDir
}
$VenvPython = Join-Path $VenvDir "Scripts\python.exe"
$VenvPip = Join-Path $VenvDir "Scripts\pip.exe"

& $VenvPython -m pip install --upgrade pip setuptools wheel

# 4. Clone TripoSR (open-source MIT)
Write-Host "[4/5] Preparing TripoSR repository (https://github.com/VAST-AI-Research/TripoSR)..."
if (!(Test-Path $TripoRepoDir)) {
  $gitExe = "C:\Program Files\Git\cmd\git.exe"
  if (!(Test-Path $gitExe)) { $gitExe = "git" }
  & $gitExe clone https://github.com/VAST-AI-Research/TripoSR.git $TripoRepoDir
}

# Install PyTorch (CUDA 12.1 if NVIDIA GPU present, else CPU)
$hasNvidia = $false
try { if (nvidia-smi 2>$null) { $hasNvidia = $true } } catch {}

if ($hasNvidia) {
  Write-Host "  Installing PyTorch with CUDA 12.6 support..." -ForegroundColor Cyan
  & $VenvPip install torch torchvision --index-url https://download.pytorch.org/whl/cu126
  if ($LASTEXITCODE -ne 0) { throw "PyTorch CUDA install failed." }
} else {
  Write-Host "  Installing PyTorch CPU..." -ForegroundColor Yellow
  & $VenvPip install torch torchvision
  if ($LASTEXITCODE -ne 0) { throw "PyTorch CPU install failed." }
}

# Install TripoSR core Python dependencies using cp313-compatible versions
$tripoPkgs = @(
  "omegaconf>=2.3.0",
  "einops>=0.7.0",
  "transformers>=4.35.0",
  "trimesh>=4.0.5",
  "rembg",
  "huggingface-hub",
  "imageio[ffmpeg]",
  "xatlas",
  "moderngl"
)
& $VenvPip install @tripoPkgs
if ($LASTEXITCODE -ne 0) { throw "TripoSR requirements install failed." }

Write-Host "  Attempting torchmcubes install (falling back to PyMCubes if MSVC is absent)..." -ForegroundColor Cyan
$prevErrPref = $ErrorActionPreference
$ErrorActionPreference = "Continue"
& $VenvPip install --no-build-isolation git+https://github.com/tatsy/torchmcubes.git *> $null
$mcExit = $LASTEXITCODE
$ErrorActionPreference = $prevErrPref
if ($mcExit -ne 0) {
  Write-Host "  Note: torchmcubes build skipped (no MSVC C++ Build Tools); installing PyMCubes fallback." -ForegroundColor Yellow
  & $VenvPip install PyMCubes
}

& $VenvPip install trimesh pillow rembg onnxruntime huggingface_hub
if ($LASTEXITCODE -ne 0) { throw "Auxiliary 3D packages install failed." }

# 5. Model Weights Notice (~1.5 GB)
Write-Host "[5/5] TripoSR Model Weights Check" -ForegroundColor Cyan
if (-not $ConfirmDownload) {
  Write-Host "  NOTICE: TripoSR weights (~1.5 GB from HuggingFace stabilityai/TripoSR) were NOT downloaded automatically." -ForegroundColor Yellow
  Write-Host "  To pre-download weights now, re-run with: .\setup_triposr.ps1 -ConfirmDownload"
} else {
  Write-Host "  Downloading stabilityai/TripoSR weights..." -ForegroundColor Cyan
  & $VenvPython -c "from huggingface_hub import snapshot_download; snapshot_download('stabilityai/TripoSR')"
}

Write-Host "`nSetup complete! Run: .\.venv-triposr\Scripts\python.exe generate_3d.py --slug pho-bo" -ForegroundColor Green
