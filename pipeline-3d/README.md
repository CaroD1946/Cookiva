# Cookiva Local AI 3D Pipeline (Free & Open-Source)

Pipeline tạo asset 3D `.glb` chạy 100% local, không phụ thuộc API trả phí (không Meshy, không credit cloud).

## Yêu cầu phần cứng & công cụ miễn phí
- **Python 3.10–3.13** + môi trường ảo riêng `.venv-triposr`
- **GPU NVIDIA** (khuyến nghị VRAM >= 4 GB; trên RTX 2050 4 GB dùng `--low-vram`) hoặc fallback CPU
- **Blender 4.x** (miễn phí, mã nguồn mở — https://www.blender.org/download/)
- **glTF-Transform CLI** (tùy chọn nén texture/mesh): `npx @gltf-transform/cli optimize input.glb output.glb --texture-compress webp`

## Quy trình 4 bước

### Bước 1 & 2: Cài đặt & Chạy TripoSR (Image-to-3D)
```powershell
# Tạo venv riêng (chỉ tải model weights ~1.5GB khi bạn thêm -ConfirmDownload)
.\pipeline-3d\setup_triposr.ps1
.\pipeline-3d\setup_triposr.ps1 -ConfirmDownload

# Tạo mesh thô từ ảnh tham chiếu của món ăn
.\pipeline-3d\.venv-triposr\Scripts\python.exe .\pipeline-3d\generate_3d.py --slug pho-bo --low-vram
```
Bạn cũng có thể truyền ảnh đa góc chụp thực tế:
```powershell
.\pipeline-3d\.venv-triposr\Scripts\python.exe .\pipeline-3d\generate_3d.py `
  --slug pho-bo `
  --top .\refs\top.jpg `
  --angle45 .\refs\45.jpg `
  --side .\refs\side.jpg `
  --closeup .\refs\beef.jpg
```

### Bước 3: Xử lý & Tách nguyên liệu trong Blender
> **Lưu ý quan trọng:** TripoSR tạo ra 1 mesh tổng thể duy nhất từ ảnh. Để Cookiva có thể click, ẩn/hiện và tách Exploded View từng nguyên liệu, cần phân tách mesh trong Blender:
1. Mở file `raw_mesh/0/mesh.glb` trong Blender.
2. Vào **Edit Mode (`Tab`)** → chọn vùng mặt của từng nguyên liệu → nhấn **`P` → `Selection`** để tách thành object độc lập.
3. Đặt tên object đúng theo `metadata.json` dưới parent `FoodRoot`:
   - `Bowl`
   - `Broth`
   - `Rice_Noodles`
   - `Beef`
   - `Green_Onion`
   - `Herbs`
   - `Spices`
4. Kiểm tra UV & Material PBR (`Principled BSDF`), giảm poly tổng thể <= 25.000 triangles cho mobile.

### Bước 4: Xuất & Tối ưu GLB
Chạy script headless với **Blender 5.3.0** (`D:\Blender\blender.exe`) để chuẩn hóa tỷ lệ, decimate và xuất `.glb`:
```powershell
& "D:\Blender\blender.exe" --background --python .\pipeline-3d\blender_process.py -- `
  --input .\pipeline-3d\workspace\pho-bo\segmented.blend `
  --slug pho-bo `
  --target-tris 25000
```
Tối ưu dung lượng (tùy chọn):
```powershell
npx @gltf-transform/cli optimize `
  .\client\public\assets\3d\recipes\pho-bo\model.glb `
  .\client\public\assets\3d\recipes\pho-bo\model.glb `
  --texture-size 1024
```

### Cấu trúc Asset đầu ra
```
client/public/assets/3d/recipes/<slug>/
  ├── model.glb
  ├── thumbnail.webp
  └── metadata.json
```
Khai báo `<slug>` trong `client/public/assets/3d/manifest.json` để website tự động kích hoạt chế độ GLB mới cho món đó mà không cần sửa code component chính.
