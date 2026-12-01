import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  RotateCcw,
  Sparkles,
  ExternalLink,
  ArrowDown,
  Layers,
  MousePointerClick,
  RotateCw,
  Eye,
  EyeOff,
  Focus,
  Maximize2,
} from 'lucide-react';
import { recipes, type Recipe } from '@/lib/data';
import { useT } from '@/lib/i18n';

export interface DishPartMeta {
  id: string;
  title: string;
  subtitle: string;
  role: string;
  subIngredients: string[];
  searchKeyword: string;
  relatedRecipe?: { slug: string; name: string };
  colorHex: string;
  shortLabel: string;
}

interface Dish3DViewerProps {
  recipe: Recipe;
  onJumpToSection?: (sectionId: 'ingredients' | 'steps') => void;
  onFallbackToPhoto?: () => void;
}

type DishArchetype =
  | 'soup'
  | 'drink'
  | 'pizza'
  | 'burger'
  | 'banh_mi'
  | 'pasta'
  | 'rice_bowl'
  | 'salad'
  | 'cake_dessert'
  | 'steak_grill'
  | 'plate';

interface ScreenPin {
  id: string;
  label: string;
  x: number;
  y: number;
  visible: boolean;
  color: string;
}

function detectArchetype(recipe: Recipe): DishArchetype {
  const hay = `${recipe.slug} ${recipe.name} ${recipe.category}`.toLowerCase();
  if (recipe.category === 'Drinks') return 'drink';
  if (
    /pho|ramen|udon|soup|jjigae|tom-yum|miso|minestrone|chowder|pozole|khao-soi|canh|hu-tieu|congee|bun-bo|curry|massaman|tagine|feijoada|dal|chana|butter-chicken|tikka|stew|broth|goulash/.test(
      hay,
    )
  ) {
    return 'soup';
  }
  if (/pasta|spaghetti|fettuccine|penne|lasagna|macaroni|carbonara|bolognese|alfredo|ravioli|gnocchi|pad-thai|lo-mein|chow-mein/.test(hay)) {
    return 'pasta';
  }
  if (/rice|com-|cơm|biryani|paella|risotto|pilaf|poke|bibimbap|gyudon|donburi|fried-rice|sushi/.test(hay)) {
    return 'rice_bowl';
  }
  if (/salad|slaw|coleslaw|caesar|goi-|gỏi|tabbouleh|fattoush/.test(hay)) {
    return 'salad';
  }
  if (/cake|pie|tart|brownie|cookie|cheesecake|tiramisu|muffin|cupcake|pudding|mousse|dessert|flan|pastry|waffle|donut|doughnut|churro|sweet/.test(hay)) {
    return 'cake_dessert';
  }
  if (/steak|ribeye|sirloin|salmon|fillet|chop|roast|grill|bbq|cutlet|schnitzel|teriyaki|duck|lamb|brisket/.test(hay)) {
    return 'steak_grill';
  }
  if (/pizza|pide|naan|bruschetta|okonomiyaki|banh-xeo|quiche|crepe|pancake|frittata|flatbread|tortilla/.test(hay)) {
    return 'pizza';
  }
  if (/banh-mi|baguette|hoagie|hot-dog|shawarma|\bsub\b/.test(hay)) {
    return 'banh_mi';
  }
  if (/burger|taco|quesadilla|sandwich|sando|croque|carnitas|wrap/.test(hay)) {
    return 'burger';
  }
  return 'plate';
}

function guessIngredientColor(name: string, index: number): string {
  const n = name.toLowerCase();
  if (/bò|beef|lamb|cừu|pork|heo|sườn|bacon|ham|thịt|char siu|xá xíu|gầu/.test(n)) return '#A94438';
  if (/gà|chicken|ức gà|đùi gà/.test(n)) return '#D99B58';
  if (/tôm|shrimp|salmon|cá hồi|fish|cá|clams|mussels|ngêu|vẹm|squid|mực/.test(n)) return '#EE7554';
  if (/trứng|egg|yolk/.test(n)) return '#F7C948';
  if (/phô mai|cheese|mozzarella|parmesan|cheddar|feta|gruyère|mascarpone|paneer/.test(n)) return '#F7DF8D';
  if (/cà chua|tomato|chili|ớt|paprika|gochujang|salsa/.test(n)) return '#D94F35';
  if (/bơ|avocado|rau|herb|spinach|cải|hành lá|scallion|chive|mint|basil|ngò|cilantro|parsley|dill|lettuce|xà lách|cucumber|dưa leo|okra|green/.test(n))
    return '#4F8446';
  if (/nấm|mushroom|shiitake/.test(n)) return '#8A6B53';
  if (/mì|noodle|phở|bún|hủ tiếu|pasta|spaghetti|macaroni|gnocchi|rice|cơm|gạo|bread|bánh|tortilla|flour|bột/.test(n))
    return '#F3E5C2';
  if (/nước dùng|broth|stock|coconut|nước cốt dừa|milk|sữa|cream|kem|miso|tamarind|me|cà ri|curry|soy|nước tương|tea|trà|coffee|cà phê/.test(n))
    return '#C8762E';
  const palette = ['#D94F35', '#4E6B47', '#C9932B', '#A36B4F', '#6B8E5E'];
  return palette[index % palette.length];
}

function guessDrinkBaseColor(recipe: Recipe): string {
  const hay = `${recipe.slug} ${recipe.name} ${recipe.ingredients.map((i) => i.name).join(' ')}`.toLowerCase();
  if (/matcha|green tea|trà xanh|avocado|bơ|pistachio|kiwi/.test(hay)) return '#679B46';
  if (/strawberry|dâu|raspberry|cranberry|watermelon|dưa hấu|hibiscus|cherry|grenadine/.test(hay)) return '#DC566C';
  if (/mango|xoài|orange|cam|pineapple|dứa|passion|chanh dây|turmeric/.test(hay)) return '#F0A830';
  if (/peach|đào|apricot|tangerine/.test(hay)) return '#DE7D34';
  if (/mojito|lime|chanh|mint|bạc hà|cucumber/.test(hay)) return '#8EC95C';
  if (/blueberry|việt quất|taro|khoai môn|ube|lavender/.test(hay)) return '#9267B8';
  if (/milk tea|trà sữa|thai tea|chai|caramel/.test(hay)) return '#C6884F';
  if (/coffee|cà phê|espresso|americano|cold brew|mocha|cocoa|chocolate|sô cô la/.test(hay)) return '#5E361E';
  return '#8C5E3C';
}
function isBrothOrAromaticIngredient(name: string): boolean {
  const n = name.toLowerCase();
  return /broth|stock|nước dùng|nước hầm|xương|bone|hoa hồi|star anise|quế|cinnamon|gừng|ginger|sả|lemongrass|hành tây|onion|tỏi|garlic|thảo quả|cardamom|nguyệt quế|bay leaf|mắm ruốc|shrimp paste|coconut|nước cốt dừa|curry|cà ri|miso|tamarind|me|sốt|sauce|paste|tương|vinegar|giấm|wine|rượu|tea|trà|coffee|cà phê|espresso|milk|sữa|cream|kem|nước màu|annatto|hạt điều/.test(
    n,
  );
}

function findRelatedRecipe(currentSlug: string, keyword: string): { slug: string; name: string } | undefined {
  const k = keyword.toLowerCase().split(/[&,/(]/)[0].trim();
  if (!k || k.length < 2) return undefined;
  const hit = recipes.find(
    (other) =>
      other.slug !== currentSlug &&
      (other.ingredients.some((i) => i.name.toLowerCase().includes(k)) ||
        (other.vi?.ingredients?.some((i) => i.name.toLowerCase().includes(k)) ?? false)),
  );
  return hit ? { slug: hit.slug, name: hit.name } : undefined;
}

function buildDishParts(recipe: Recipe, archetype: DishArchetype, locale: string): DishPartMeta[] {
  const isVi = locale === 'vi';
  const parts: DishPartMeta[] = [];

  const brothIngs = recipe.ingredients.filter((i) => isBrothOrAromaticIngredient(i.name));
  const solidIngs = recipe.ingredients.filter((i) => !isBrothOrAromaticIngredient(i.name));

  if (archetype === 'soup' || archetype === 'drink' || brothIngs.length > 0) {
    const title =
      archetype === 'drink'
        ? isVi
          ? 'Nền thức uống & Pha chế'
          : 'Beverage Base & Infusion'
        : archetype === 'soup'
          ? isVi
            ? 'Nước lèo / Nước dùng cốt'
            : 'Simmered Broth / Sauce Base'
          : isVi
            ? 'Nước sốt & Gia vị nền'
            : 'Signature Sauce & Glaze';

    const subList =
      brothIngs.length > 0
        ? brothIngs.map((i) => `${i.name} (${i.amount} ${i.unit})`)
        : recipe.ingredients.slice(0, 3).map((i) => `${i.name} (${i.amount} ${i.unit})`);

    const keyword = brothIngs[0]?.name || recipe.cuisine;

    parts.push({
      id: 'broth-base',
      title,
      shortLabel: archetype === 'drink' ? (isVi ? 'Nền nước' : 'Base') : archetype === 'soup' ? (isVi ? 'Nước lèo' : 'Broth') : isVi ? 'Nước sốt' : 'Sauce',
      subtitle: isVi
        ? `${subList.length} thành phần hòa quyện · Nền hương vị`
        : `${subList.length} infused components · Flavor base`,
      role:
        archetype === 'soup'
          ? isVi
            ? 'Linh hồn của món ăn — ninh từ xương, thảo mộc nướng và gia vị tạo vị ngọt sâu.'
            : 'The soul of the dish — slow-simmered bones, toasted spices, and aromatics creating deep umami.'
          : archetype === 'drink'
            ? isVi
              ? 'Phần nền pha chế quyết định hương thơm, độ ngọt thanh và độ sánh mát lạnh.'
              : 'The core infusion balancing aroma, sweetness, and chilled texture.'
            : isVi
              ? 'Lớp sốt kết dính toàn bộ nguyên liệu và tạo hương vị đặc trưng.'
              : 'Coats and unifies every ingredient with signature flavor.',
      subIngredients: subList,
      searchKeyword: keyword,
      relatedRecipe: findRelatedRecipe(recipe.slug, keyword),
      colorHex: archetype === 'drink' ? guessDrinkBaseColor(recipe) : '#C97A2E',
    });
  }

  const targetIngs = solidIngs.length > 0 ? solidIngs : recipe.ingredients;
  targetIngs.slice(0, 6).forEach((ing, idx) => {
    const cleanKey = ing.name.split(/[&,/(]/)[0].trim();
    parts.push({
      id: `ing-${idx}`,
      title: ing.name,
      shortLabel: cleanKey.length > 16 ? `${cleanKey.slice(0, 15)}…` : cleanKey,
      subtitle: `${ing.amount} ${ing.unit}`,
      role: isVi
        ? `Nguyên liệu chính trong ${recipe.name}. Bấm link bên dưới để xem bước chế biến hoặc tìm món khác dùng "${cleanKey}".`
        : `Core ingredient in ${recipe.name}. Use the links below to jump to steps or explore other recipes using "${cleanKey}".`,
      subIngredients: [
        isVi ? `Định lượng: ${ing.amount} ${ing.unit}` : `Amount: ${ing.amount} ${ing.unit}`,
        isVi ? `Ẩm thực: ${recipe.cuisine}` : `Cuisine: ${recipe.cuisine}`,
      ],
      searchKeyword: cleanKey,
      relatedRecipe: findRelatedRecipe(recipe.slug, cleanKey),
      colorHex: guessIngredientColor(ing.name, idx),
    });
  });

  return parts;
}

// Procedural CanvasTextures so food surfaces look richly textured instead of flat plastic
function createBrothTexture(baseHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(256, 256, 30, 256, 256, 256);
  grad.addColorStop(0, '#E39A48');
  grad.addColorStop(0.6, baseHex);
  grad.addColorStop(1, '#8D491B');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Shimmering broth oil droplets & spice flecks
  for (let i = 0; i < 65; i++) {
    const x = 60 + ((i * 73) % 392);
    const y = 60 + ((i * 137) % 392);
    const r = 3 + (i % 9);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = i % 3 === 0 ? 'rgba(255, 232, 165, 0.35)' : 'rgba(255, 200, 110, 0.22)';
    ctx.fill();
  }
  for (let i = 0; i < 90; i++) {
    const x = 50 + ((i * 193) % 412);
    const y = 50 + ((i * 89) % 412);
    ctx.fillStyle = i % 2 === 0 ? 'rgba(90, 40, 15, 0.25)' : 'rgba(78, 125, 68, 0.25)';
    ctx.fillRect(x, y, 2.5, 2.5);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createMeatTexture(baseHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  // Marbling / grill marks
  ctx.strokeStyle = 'rgba(255, 228, 210, 0.28)';
  ctx.lineWidth = 4;
  for (let i = 0; i < 8; i++) {
    ctx.beginPath();
    ctx.moveTo(0, i * 32 + 10);
    ctx.bezierCurveTo(90, i * 32 - 6, 160, i * 32 + 24, 256, i * 32 + 8);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(70, 24, 15, 0.32)';
  ctx.lineWidth = 6;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 56, 0);
    ctx.lineTo(i * 56 + 32, 256);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBreadTexture(baseHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 140; i++) {
    const x = (i * 53) % 256;
    const y = (i * 97) % 256;
    ctx.fillStyle = i % 4 === 0 ? 'rgba(255, 246, 218, 0.55)' : 'rgba(155, 95, 36, 0.18)';
    ctx.beginPath();
    ctx.ellipse(x, y, 3, 1.8, (i % 6) * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function Dish3DViewer({ recipe, onJumpToSection }: Dish3DViewerProps) {
  const { locale } = useT();
  const isVi = locale === 'vi';
  const mountRef = useRef<HTMLDivElement>(null);

  const archetype = useMemo(() => detectArchetype(recipe), [recipe]);
  const [refTintHex, setRefTintHex] = useState<string | null>(null);
  const parts = useMemo(() => {
    const base = buildDishParts(recipe, archetype, locale);
    if (refTintHex) {
      const broth = base.find((p) => p.id === 'broth-base');
      if (broth) broth.colorHex = refTintHex;
    }
    return base;
  }, [recipe, archetype, locale, refTintHex]);

  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(parts[0]?.id ?? null);
  const [autoSpin, setAutoSpin] = useState(false);
  const [explodeFactor, setExplodeFactor] = useState(0);
  const [focusMode, setFocusMode] = useState(false);
  const [hiddenIds, setHiddenIds] = useState<Set<string>>(() => new Set());
  const [isolatedId, setIsolatedId] = useState<string | null>(null);
  const [resetTick, setResetTick] = useState(0);
  const [pins, setPins] = useState<ScreenPin[]>([]);

  const activeId = hoveredId ?? selectedId;
  // Inspector card tracks selectedId (click) so hovering layer pills never causes layout shift jitter.
  const activePart = parts.find((p) => p.id === selectedId) ?? parts[0] ?? null;

  const activeIdRef = useRef<string | null>(activeId);
  activeIdRef.current = activeId;
  const autoSpinRef = useRef<boolean>(autoSpin);
  autoSpinRef.current = autoSpin;
  const explodeRef = useRef<number>(explodeFactor);
  explodeRef.current = explodeFactor;
  const focusRef = useRef<boolean>(focusMode);
  focusRef.current = focusMode;
  const hiddenRef = useRef<Set<string>>(hiddenIds);
  hiddenRef.current = hiddenIds;
  const isolatedRef = useRef<string | null>(isolatedId);
  isolatedRef.current = isolatedId;

  // Sample dominant warm/food tone from reference photo when CORS permits
  useEffect(() => {
    let active = true;
    setRefTintHex(null);
    const imgEl = new Image();
    imgEl.crossOrigin = 'anonymous';
    imgEl.onload = () => {
      if (!active) return;
      try {
        const c = document.createElement('canvas');
        c.width = 24;
        c.height = 24;
        const ctx = c.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(imgEl, 0, 0, 24, 24);
        const px = ctx.getImageData(4, 4, 16, 16).data;
        let r = 0, g = 0, b = 0, cnt = 0;
        for (let i = 0; i < px.length; i += 4) {
          const lum = (px[i] + px[i + 1] + px[i + 2]) / 3;
          if (lum > 35 && lum < 235) {
            r += px[i]; g += px[i + 1]; b += px[i + 2]; cnt++;
          }
        }
        if (cnt > 0) {
          const hex = `#${[r, g, b].map((v) => Math.round(v / cnt).toString(16).padStart(2, '0')).join('')}`;
          setRefTintHex(hex);
        }
      } catch {
        // Cross-origin image without CORS headers; keep ingredient-derived palette
      }
    };
    imgEl.src = recipe.image;
    return () => { active = false; };
  }, [recipe.image]);

  useEffect(() => {
    setSelectedId(parts[0]?.id ?? null);
    setHoveredId(null);
    setExplodeFactor(0);
    setFocusMode(false);
    setHiddenIds(new Set());
    setIsolatedId(null);
  }, [recipe.slug, parts]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 520;
    const height = container.clientHeight || 360;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 50);
    camera.position.set(0, 3.05, 3.85);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.enablePan = false;
    controls.minDistance = 2.4;
    controls.maxDistance = 6.2;
    controls.minPolarAngle = 0.2;
    controls.maxPolarAngle = Math.PI / 2 - 0.1;
    controls.target.set(0, 0.48, 0);

    // Studio culinary lighting
    const hemiLight = new THREE.HemisphereLight('#FFFBF2', '#524336', 1.25);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#FFF5E4', 2.4);
    keyLight.position.set(3.2, 5.8, 3.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight('#DAE8D4', 0.9);
    fillLight.position.set(-4.0, 3.2, -2.2);
    scene.add(fillLight);

    const rimLight = new THREE.PointLight('#FFB074', 1.35, 10);
    rimLight.position.set(0, 2.8, -3.4);
    scene.add(rimLight);

    // Table mat under dish
    const matGeo = new THREE.CylinderGeometry(2.05, 2.08, 0.04, 64);
    const matMat = new THREE.MeshStandardMaterial({
      color: '#DCD2C3',
      roughness: 0.9,
      transparent: true,
      opacity: 0.35,
    });
    const matMesh = new THREE.Mesh(matGeo, matMat);
    matMesh.position.y = -0.02;
    matMesh.receiveShadow = true;
    scene.add(matMesh);

    const dishGroup = new THREE.Group();
    scene.add(dishGroup);

    const interactiveMeshes: THREE.Object3D[] = [];
    const partMap = new Map<string, THREE.Object3D[]>();
    const basePosMap = new Map<THREE.Object3D, THREE.Vector3>();
    const explodeVecMap = new Map<THREE.Object3D, THREE.Vector3>();
    const pinAnchorMap = new Map<string, THREE.Vector3>();
    const disposableGeos: THREE.BufferGeometry[] = [matGeo];
    const disposableMats: THREE.Material[] = [matMat];
    const disposableTexs: THREE.Texture[] = [];

    function registerPart(partId: string, obj: THREE.Object3D, pinOffset = new THREE.Vector3(0, 0.18, 0)) {
      obj.userData.partId = partId;
      obj.traverse((child) => {
        child.userData.partId = partId;
        if ((child as THREE.Mesh).isMesh && !(child as THREE.Mesh).userData.isHitbox) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });

      // Invisible generous hitbox sphere so hovering/clicking small ingredients is effortless!
      const box = new THREE.Box3().setFromObject(obj);
      const size = new THREE.Vector3();
      box.getSize(size);
      const hitRadius = Math.max(0.28, Math.min(0.65, Math.max(size.x, size.z) * 0.65));
      if (partId !== 'broth-base') {
        const hitGeo = new THREE.SphereGeometry(hitRadius, 12, 10);
        const hitMat = new THREE.MeshBasicMaterial({ visible: false });
        const hitMesh = new THREE.Mesh(hitGeo, hitMat);
        hitMesh.userData.isHitbox = true;
        hitMesh.userData.partId = partId;
        obj.add(hitMesh);
        disposableGeos.push(hitGeo);
        disposableMats.push(hitMat);
      }

      interactiveMeshes.push(obj);
      basePosMap.set(obj, obj.position.clone());
      const radial = new THREE.Vector3(obj.position.x, 0, obj.position.z);
      if (radial.lengthSq() > 0.01) radial.normalize().multiplyScalar(0.45);
      const yLift = partId === 'broth-base' ? 0.18 : 0.65 + (partMap.size % 4) * 0.18;
      explodeVecMap.set(obj, new THREE.Vector3(radial.x, yLift, radial.z));
      const arr = partMap.get(partId) || [];
      arr.push(obj);
      partMap.set(partId, arr);

      const anchor = obj.position.clone().add(pinOffset);
      pinAnchorMap.set(partId, anchor);
    }

    function makeMat(hex: string, opts: Partial<THREE.MeshStandardMaterialParameters> = {}) {
      const mat = new THREE.MeshStandardMaterial({
        color: hex,
        roughness: 0.42,
        metalness: 0.04,
        ...opts,
      });
      disposableMats.push(mat);
      return mat;
    }

    const solidParts = parts.filter((p) => p.id !== 'broth-base');
    const brothPart = parts.find((p) => p.id === 'broth-base');

    if (archetype === 'soup') {
      // Glazed Ceramic Bowl with subtle teal/cream rim
      const points = [
        new THREE.Vector2(0.01, 0),
        new THREE.Vector2(0.75, 0),
        new THREE.Vector2(0.84, 0.14),
        new THREE.Vector2(1.26, 0.48),
        new THREE.Vector2(1.42, 0.92),
        new THREE.Vector2(1.46, 0.98),
        new THREE.Vector2(1.36, 0.98),
        new THREE.Vector2(1.2, 0.54),
        new THREE.Vector2(0.7, 0.18),
        new THREE.Vector2(0.01, 0.15),
      ];
      const bowlGeo = new THREE.LatheGeometry(points, 56);
      const bowlMat = makeMat('#F7F2E8', { roughness: 0.18, metalness: 0.06 });
      const bowl = new THREE.Mesh(bowlGeo, bowlMat);
      bowl.castShadow = true;
      bowl.receiveShadow = true;
      dishGroup.add(bowl);

      const rimBandGeo = new THREE.TorusGeometry(1.41, 0.032, 14, 56);
      const rimBand = new THREE.Mesh(rimBandGeo, makeMat('#3B5F4C', { roughness: 0.25 }));
      rimBand.rotation.x = Math.PI / 2;
      rimBand.position.y = 0.96;
      dishGroup.add(rimBand);
      disposableGeos.push(bowlGeo, rimBandGeo);

      // Rich textured Broth / Nước lèo surface
      const brothTex = createBrothTexture(brothPart?.colorHex || '#C97A2E');
      disposableTexs.push(brothTex);
      const brothGeo = new THREE.CylinderGeometry(1.27, 0.94, 0.48, 56);
      const brothMat = new THREE.MeshPhysicalMaterial({
        map: brothTex,
        roughness: 0.1,
        metalness: 0.02,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
        transparent: true,
        opacity: 0.93,
      });
      disposableGeos.push(brothGeo);
      disposableMats.push(brothMat);
      const brothMesh = new THREE.Mesh(brothGeo, brothMat);
      brothMesh.position.y = 0.54;
      dishGroup.add(brothMesh);

      // Add a floating Star Anise & Cinnamon aromatic cluster inside broth area
      if (brothPart) {
        registerPart(brothPart.id, brothMesh, new THREE.Vector3(-0.72, 0.34, 0.45));
      }

      // Arrange sculpted ingredients clearly ABOVE broth surface (y ~ 0.82 - 0.95)
      const slotPositions = [
        new THREE.Vector3(0.45, 0.82, 0.28),
        new THREE.Vector3(-0.46, 0.84, -0.25),
        new THREE.Vector3(0.08, 0.85, -0.56),
        new THREE.Vector3(-0.35, 0.83, 0.48),
        new THREE.Vector3(0.56, 0.84, -0.32),
        new THREE.Vector3(-0.04, 0.88, 0.06),
      ];

      solidParts.forEach((p, idx) => {
        const cluster = new THREE.Group();
        const pos = slotPositions[idx % slotPositions.length];
        cluster.position.copy(pos);

        const titleLower = p.title.toLowerCase();
        const isNoodle = /noodle|mì|phở|bún|hủ tiếu|rice|cơm/i.test(titleLower);
        const isEgg = /trứng|egg/i.test(titleLower);
        const isHerb = /hành|herb|rau|spinach|cải|mint|basil|ngò|cilantro|chives|hẹ/i.test(titleLower);
        const isShrimp = /tôm|shrimp/i.test(titleLower);

        if (isNoodle) {
          // Lush bundle of 6 curved noodle strands (TubeGeometry)
          const noodleMat = makeMat('#FAF0D4', { roughness: 0.3 });
          for (let s = 0; s < 6; s++) {
            const offset = (s - 2.5) * 0.075;
            const curve = new THREE.CatmullRomCurve3([
              new THREE.Vector3(-0.45, -0.04, offset - 0.15),
              new THREE.Vector3(-0.15, 0.06 + (s % 2) * 0.03, offset + 0.08),
              new THREE.Vector3(0.18, 0.05, offset - 0.08),
              new THREE.Vector3(0.42, -0.03, offset + 0.14),
            ]);
            const tubeGeo = new THREE.TubeGeometry(curve, 20, 0.032, 8, false);
            const strand = new THREE.Mesh(tubeGeo, noodleMat);
            cluster.add(strand);
            disposableGeos.push(tubeGeo);
          }
        } else if (isEgg) {
          // Halved jammy egg with bright golden yolk
          const whiteGeo = new THREE.SphereGeometry(0.24, 28, 20);
          const whiteMesh = new THREE.Mesh(whiteGeo, makeMat('#FFFDF7', { roughness: 0.22 }));
          whiteMesh.scale.set(1.0, 0.45, 1.28);
          const yolkGeo = new THREE.SphereGeometry(0.13, 24, 18);
          const yolkMesh = new THREE.Mesh(yolkGeo, makeMat('#F39C12', { roughness: 0.16, clearcoat: 0.6 } as any));
          yolkMesh.scale.set(1, 0.65, 1);
          yolkMesh.position.y = 0.07;
          cluster.add(whiteMesh, yolkMesh);
          disposableGeos.push(whiteGeo, yolkGeo);
        } else if (isHerb) {
          // Crisp green scallion rings + curved herb leaves
          const ringGeo = new THREE.TorusGeometry(0.065, 0.022, 10, 18);
          const herbMat = makeMat('#4B8B3B', { roughness: 0.45 });
          for (let k = 0; k < 5; k++) {
            const ring = new THREE.Mesh(ringGeo, herbMat);
            ring.position.set(Math.cos(k * 1.3) * 0.16, 0.04 + (k % 2) * 0.02, Math.sin(k * 1.3) * 0.16);
            ring.rotation.set(Math.PI / 2 + (k % 3) * 0.18, k * 0.4, 0.2);
            cluster.add(ring);
          }
          const leafGeo = new THREE.SphereGeometry(0.14, 16, 12);
          for (let k = 0; k < 3; k++) {
            const leaf = new THREE.Mesh(leafGeo, makeMat('#3B7330', { roughness: 0.48 }));
            leaf.scale.set(1.4, 0.15, 0.72);
            leaf.position.set((k - 1) * 0.14, 0.06, (k % 2) * 0.12 - 0.05);
            leaf.rotation.set(0.15, k * 1.1, 0.2);
            cluster.add(leaf);
          }
          disposableGeos.push(ringGeo, leafGeo);
        } else if (isShrimp) {
          // Curved pink-coral shrimp arcs
          const shrimpMat = makeMat('#EE6E4C', { roughness: 0.3 });
          for (let k = 0; k < 2; k++) {
            const arcGeo = new THREE.TorusGeometry(0.16, 0.062, 12, 20, Math.PI * 1.35);
            const shrimp = new THREE.Mesh(arcGeo, shrimpMat);
            shrimp.rotation.set(Math.PI / 2 - 0.2, k * 1.8, 0.4);
            shrimp.position.set(k * 0.16 - 0.08, 0.05, k * 0.12 - 0.06);
            cluster.add(shrimp);
            disposableGeos.push(arcGeo);
          }
        } else {
          // Sculpted marbled meat medallions fanned neatly
          const meatTex = createMeatTexture(p.colorHex);
          disposableTexs.push(meatTex);
          const meatMat = makeMat('#FFFFFF', { map: meatTex, roughness: 0.36 });
          const sliceGeo = new THREE.CylinderGeometry(0.24, 0.26, 0.055, 24);
          for (let k = 0; k < 3; k++) {
            const slice = new THREE.Mesh(sliceGeo, meatMat);
            slice.scale.set(1.35, 1, 0.88);
            slice.position.set((k - 1) * 0.14, 0.03 + k * 0.035, (k - 1) * 0.05);
            slice.rotation.set(0.22, k * 0.35, -0.18);
            cluster.add(slice);
          }
          disposableGeos.push(sliceGeo);
        }

        dishGroup.add(cluster);
        registerPart(p.id, cluster, new THREE.Vector3(0, 0.24, 0));
      });
    } else if (archetype === 'drink') {
      // Clear tall glass tumbler
      const glassGeo = new THREE.CylinderGeometry(0.68, 0.52, 1.72, 48, 1, true);
      const glassMat = new THREE.MeshPhysicalMaterial({
        color: '#FFFFFF',
        roughness: 0.06,
        metalness: 0.02,
        transmission: 0.78,
        transparent: true,
        opacity: 0.36,
        side: THREE.DoubleSide,
      });
      const baseGlassGeo = new THREE.CylinderGeometry(0.52, 0.5, 0.12, 48);
      const glass = new THREE.Mesh(glassGeo, glassMat);
      glass.position.y = 0.88;
      const baseGlass = new THREE.Mesh(baseGlassGeo, glassMat);
      baseGlass.position.y = 0.06;
      dishGroup.add(glass, baseGlass);
      disposableGeos.push(glassGeo, baseGlassGeo);
      disposableMats.push(glassMat);

      const liqGeo = new THREE.CylinderGeometry(0.62, 0.48, 1.32, 48);
      const liqMat = new THREE.MeshPhysicalMaterial({
        color: brothPart?.colorHex || '#C97B36',
        roughness: 0.12,
        transmission: 0.35,
        transparent: true,
        opacity: 0.92,
      });
      const liq = new THREE.Mesh(liqGeo, liqMat);
      liq.position.y = 0.76;
      dishGroup.add(liq);
      disposableGeos.push(liqGeo);
      disposableMats.push(liqMat);
      if (brothPart) {
        registerPart(brothPart.id, liq, new THREE.Vector3(-0.55, 0.15, 0.3));
      }

      solidParts.forEach((p, idx) => {
        const group = new THREE.Group();
        const angle = (idx / Math.max(1, solidParts.length)) * Math.PI * 2;
        const isIce = /đá|ice/i.test(p.title);
        const isFoam = /kem|cream|sữa|milk|foam/i.test(p.title);
        if (isFoam) {
          const foamGeo = new THREE.SphereGeometry(0.58, 32, 20, 0, Math.PI * 2, 0, Math.PI / 2);
          const foam = new THREE.Mesh(foamGeo, makeMat('#FFF9EE', { roughness: 0.55 }));
          group.position.set(0, 1.42, 0);
          group.add(foam);
          disposableGeos.push(foamGeo);
        } else if (isIce) {
          const iceGeo = new THREE.BoxGeometry(0.25, 0.25, 0.25);
          const iceMat = new THREE.MeshPhysicalMaterial({
            color: '#E9F7FF',
            roughness: 0.06,
            transmission: 0.7,
            transparent: true,
            opacity: 0.82,
          });
          disposableGeos.push(iceGeo);
          disposableMats.push(iceMat);
          for (let k = 0; k < 3; k++) {
            const cube = new THREE.Mesh(iceGeo, iceMat);
            cube.position.set(Math.cos(k * 2.1) * 0.22, 1.38 + k * 0.06, Math.sin(k * 2.1) * 0.22);
            cube.rotation.set(k * 0.4, k * 0.7, 0.3);
            group.add(cube);
          }
        } else if (/lemon|lime|orange|peach|chanh|cam|đào/i.test(p.title)) {
          const sliceGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.045, 24);
          const slice = new THREE.Mesh(sliceGeo, makeMat(p.colorHex, { roughness: 0.3 }));
          slice.rotation.set(0.45, angle, 0.7);
          group.position.set(Math.cos(angle) * 0.44, 1.56, Math.sin(angle) * 0.44);
          group.add(slice);
          disposableGeos.push(sliceGeo);
        } else {
          const gemGeo = new THREE.DodecahedronGeometry(0.14, 1);
          const gem = new THREE.Mesh(gemGeo, makeMat(p.colorHex, { roughness: 0.35 }));
          group.position.set(Math.cos(angle) * 0.28, 1.46 + (idx % 2) * 0.05, Math.sin(angle) * 0.28);
          group.add(gem);
          disposableGeos.push(gemGeo);
        }
        dishGroup.add(group);
        registerPart(p.id, group, new THREE.Vector3(0, 0.2, 0));
      });
    } else if (archetype === 'pizza') {
      const boardGeo = new THREE.CylinderGeometry(1.48, 1.52, 0.09, 56);
      const boardTex = createBreadTexture('#C59360');
      disposableTexs.push(boardTex);
      const board = new THREE.Mesh(boardGeo, makeMat('#FFFFFF', { map: boardTex, roughness: 0.65 }));
      board.position.y = 0.05;
      dishGroup.add(board);

      const crustTex = createBreadTexture('#DFAD6B');
      disposableTexs.push(crustTex);
      const crustGeo = new THREE.CylinderGeometry(1.25, 1.28, 0.14, 56);
      const crust = new THREE.Mesh(crustGeo, makeMat('#FFFFFF', { map: crustTex, roughness: 0.58 }));
      crust.position.y = 0.16;
      const rimGeo = new THREE.TorusGeometry(1.2, 0.12, 18, 56);
      const rim = new THREE.Mesh(rimGeo, makeMat('#CF9248', { roughness: 0.55 }));
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.22;
      dishGroup.add(crust, rim);
      disposableGeos.push(boardGeo, crustGeo, rimGeo);

      if (brothPart) {
        const sauceGeo = new THREE.CylinderGeometry(1.12, 1.12, 0.05, 56);
        const sauce = new THREE.Mesh(sauceGeo, makeMat(brothPart.colorHex, { roughness: 0.25 }));
        sauce.position.y = 0.24;
        dishGroup.add(sauce);
        disposableGeos.push(sauceGeo);
        registerPart(brothPart.id, sauce, new THREE.Vector3(-0.7, 0.22, 0.45));
      }

      solidParts.forEach((p, idx) => {
        const cluster = new THREE.Group();
        const aBase = (idx / Math.max(1, solidParts.length)) * Math.PI * 2;
        cluster.position.set(Math.cos(aBase) * 0.55, 0.31, Math.sin(aBase) * 0.55);
        const itemGeo = new THREE.CylinderGeometry(0.18, 0.19, 0.07, 24);
        disposableGeos.push(itemGeo);
        for (let k = 0; k < 3; k++) {
          const piece = new THREE.Mesh(itemGeo, makeMat(p.colorHex, { roughness: 0.36 }));
          piece.position.set(Math.cos(k * 2.1) * 0.22, k * 0.015, Math.sin(k * 2.1) * 0.22);
          cluster.add(piece);
        }
        dishGroup.add(cluster);
        registerPart(p.id, cluster, new THREE.Vector3(0, 0.2, 0));
      });
    } else if (archetype === 'banh_mi') {
      // Elongated crispy Vietnamese baguette (Bánh Mì) on ceramic plate
      const plateGeo = new THREE.CylinderGeometry(1.52, 1.28, 0.09, 56);
      const plate = new THREE.Mesh(plateGeo, makeMat('#F7F3EC', { roughness: 0.2 }));
      plate.scale.set(1.22, 1, 0.85);
      plate.position.y = 0.05;
      dishGroup.add(plate);
      disposableGeos.push(plateGeo);

      const bunTex = createBreadTexture('#DEA459');
      disposableTexs.push(bunTex);
      const breadMat = makeMat('#FFFFFF', { map: bunTex, roughness: 0.56 });

      const botGeo = new THREE.CapsuleGeometry(0.36, 1.32, 12, 24);
      const botBread = new THREE.Mesh(botGeo, breadMat);
      botBread.rotation.z = Math.PI / 2;
      botBread.scale.set(0.55, 1, 1.08);
      botBread.position.y = 0.22;
      dishGroup.add(botBread);
      disposableGeos.push(botGeo);

      let yCursor = 0.34;
      if (brothPart) {
        const sauceGeo = new THREE.BoxGeometry(1.58, 0.05, 0.48);
        const sauce = new THREE.Mesh(sauceGeo, makeMat(brothPart.colorHex, { roughness: 0.24 }));
        sauce.position.y = yCursor;
        dishGroup.add(sauce);
        disposableGeos.push(sauceGeo);
        registerPart(brothPart.id, sauce, new THREE.Vector3(-0.75, 0.16, 0.38));
        yCursor += 0.06;
      }

      solidParts.forEach((p, idx) => {
        const isBread = /bun|bread|bánh mì|baguette/i.test(p.title);
        if (isBread && idx === 0) {
          registerPart(p.id, botBread, new THREE.Vector3(0.85, 0.08, 0.32));
          return;
        }
        const stripGeo = new THREE.BoxGeometry(1.54 - idx * 0.04, 0.1, 0.52 - idx * 0.02);
        const strip = new THREE.Mesh(stripGeo, makeMat(p.colorHex, { roughness: 0.42 }));
        strip.position.set(0, yCursor, (idx % 2 === 0 ? 1 : -1) * 0.04);
        dishGroup.add(strip);
        disposableGeos.push(stripGeo);
        const xPin = -0.65 + (idx / Math.max(1, solidParts.length - 1)) * 1.3;
        registerPart(p.id, strip, new THREE.Vector3(xPin, 0.14, 0.34));
        yCursor += 0.1;
      });

      const topGeo = new THREE.CapsuleGeometry(0.36, 1.32, 12, 24);
      const topBread = new THREE.Mesh(topGeo, breadMat);
      topBread.rotation.z = Math.PI / 2;
      topBread.scale.set(0.58, 1, 1.08);
      topBread.position.y = yCursor + 0.08;
      dishGroup.add(topBread);
      disposableGeos.push(topGeo);
    } else if (archetype === 'burger') {
      const plateGeo = new THREE.CylinderGeometry(1.42, 1.18, 0.1, 56);
      const plate = new THREE.Mesh(plateGeo, makeMat('#F7F3EC', { roughness: 0.2 }));
      plate.position.y = 0.05;
      dishGroup.add(plate);
      disposableGeos.push(plateGeo);

      const bunTex = createBreadTexture('#DDA55D');
      disposableTexs.push(bunTex);
      let yCursor = 0.19;
      const botBunGeo = new THREE.CylinderGeometry(0.86, 0.82, 0.2, 44);
      const botBun = new THREE.Mesh(botBunGeo, makeMat('#FFFFFF', { map: bunTex, roughness: 0.55 }));
      botBun.position.y = yCursor;
      dishGroup.add(botBun);
      disposableGeos.push(botBunGeo);
      yCursor += 0.16;

      if (brothPart) {
        const sauceGeo = new THREE.CylinderGeometry(0.82, 0.82, 0.07, 40);
        const sauce = new THREE.Mesh(sauceGeo, makeMat(brothPart.colorHex, { roughness: 0.25 }));
        sauce.position.y = yCursor;
        dishGroup.add(sauce);
        disposableGeos.push(sauceGeo);
        registerPart(brothPart.id, sauce, new THREE.Vector3(-0.78, 0.08, 0.35));
        yCursor += 0.1;
      }

      solidParts.forEach((p, idx) => {
        const isBread = /bun|bread|bánh mì|tortilla/i.test(p.title);
        if (isBread && idx === 0) {
          registerPart(p.id, botBun, new THREE.Vector3(0.8, 0.05, 0.3));
          return;
        }
        const layerGeo = new THREE.CylinderGeometry(0.84 - idx * 0.02, 0.84 - idx * 0.02, 0.15, 40);
        const layer = new THREE.Mesh(layerGeo, makeMat(p.colorHex, { roughness: 0.4 }));
        layer.position.y = yCursor;
        dishGroup.add(layer);
        disposableGeos.push(layerGeo);
        const pinAngle = idx * 1.4;
        registerPart(p.id, layer, new THREE.Vector3(Math.cos(pinAngle) * 0.78, 0.06, Math.sin(pinAngle) * 0.78));
        yCursor += 0.16;
      });

      const topBunGeo = new THREE.SphereGeometry(0.86, 40, 22, 0, Math.PI * 2, 0, Math.PI / 2);
      const topBun = new THREE.Mesh(topBunGeo, makeMat('#FFFFFF', { map: bunTex, roughness: 0.5 }));
      topBun.scale.set(1, 0.52, 1);
      topBun.position.y = yCursor - 0.04;
      dishGroup.add(topBun);
      disposableGeos.push(topBunGeo);
    } else if (archetype === 'pasta') {
      // Deep pasta plate with coiled 3D noodle nest & sauce glaze
      const pastaPlatePts = [
        new THREE.Vector2(0.01, 0),
        new THREE.Vector2(0.88, 0),
        new THREE.Vector2(1.42, 0.24),
        new THREE.Vector2(1.48, 0.30),
        new THREE.Vector2(1.36, 0.31),
        new THREE.Vector2(0.84, 0.11),
        new THREE.Vector2(0.01, 0.09),
      ];
      const plateGeo = new THREE.LatheGeometry(pastaPlatePts, 56);
      const plate = new THREE.Mesh(plateGeo, makeMat('#FAF6EE', { roughness: 0.18 }));
      dishGroup.add(plate);
      disposableGeos.push(plateGeo);

      const pastaNestGeo = new THREE.TorusKnotGeometry(0.46, 0.065, 90, 14, 3, 5);
      const pastaNest = new THREE.Mesh(pastaNestGeo, makeMat('#F2D488', { roughness: 0.42 }));
      pastaNest.scale.set(1.15, 0.46, 1.15);
      pastaNest.position.y = 0.32;
      dishGroup.add(pastaNest);
      disposableGeos.push(pastaNestGeo);

      if (brothPart) {
        const sauceGeo = new THREE.CylinderGeometry(0.76, 0.85, 0.06, 48);
        const sauce = new THREE.Mesh(
          sauceGeo,
          makeMat(brothPart.colorHex, { roughness: 0.22, transparent: true, opacity: 0.88 }),
        );
        sauce.position.y = 0.26;
        dishGroup.add(sauce);
        disposableGeos.push(sauceGeo);
        registerPart(brothPart.id, sauce, new THREE.Vector3(-0.7, 0.2, 0.45));
      }

      solidParts.forEach((p, idx) => {
        const cluster = new THREE.Group();
        const a = (idx / Math.max(1, solidParts.length)) * Math.PI * 2;
        const d = idx === 0 ? 0.15 : 0.62;
        cluster.position.set(Math.cos(a) * d, 0.42, Math.sin(a) * d);
        const g = new THREE.SphereGeometry(0.16, 18, 14);
        const m = new THREE.Mesh(g, makeMat(p.colorHex, { roughness: 0.36 }));
        m.scale.set(1.2, 0.8, 1.0);
        cluster.add(m);
        disposableGeos.push(g);
        dishGroup.add(cluster);
        registerPart(p.id, cluster, new THREE.Vector3(0, 0.22, 0));
      });
    } else if (archetype === 'rice_bowl') {
      // Glazed rice bowl with fluffy rice dome and fanned toppings
      const bowlPts = [
        new THREE.Vector2(0.01, 0),
        new THREE.Vector2(0.68, 0),
        new THREE.Vector2(1.25, 0.46),
        new THREE.Vector2(1.36, 0.86),
        new THREE.Vector2(1.26, 0.86),
        new THREE.Vector2(0.68, 0.18),
        new THREE.Vector2(0.01, 0.15),
      ];
      const bowlGeo = new THREE.LatheGeometry(bowlPts, 56);
      const bowl = new THREE.Mesh(bowlGeo, makeMat('#2F3C4F', { roughness: 0.25 }));
      dishGroup.add(bowl);
      disposableGeos.push(bowlGeo);

      const riceTex = createBreadTexture('#FBF7EC');
      disposableTexs.push(riceTex);
      const riceGeo = new THREE.SphereGeometry(1.12, 36, 20, 0, Math.PI * 2, 0, Math.PI * 0.55);
      const rice = new THREE.Mesh(riceGeo, makeMat('#FFFFFF', { map: riceTex, roughness: 0.72 }));
      rice.scale.set(1, 0.42, 1);
      rice.position.y = 0.52;
      dishGroup.add(rice);
      disposableGeos.push(riceGeo);

      if (brothPart) {
        const drizzleGeo = new THREE.TorusGeometry(0.45, 0.045, 10, 40);
        const drizzle = new THREE.Mesh(drizzleGeo, makeMat(brothPart.colorHex, { roughness: 0.22 }));
        drizzle.rotation.x = Math.PI / 2;
        drizzle.position.y = 0.96;
        dishGroup.add(drizzle);
        disposableGeos.push(drizzleGeo);
        registerPart(brothPart.id, drizzle, new THREE.Vector3(-0.68, 0.22, 0.42));
      }

      solidParts.forEach((p, idx) => {
        const cluster = new THREE.Group();
        const a = (idx / Math.max(1, solidParts.length)) * Math.PI * 2;
        const d = idx === 0 ? 0.15 : 0.64;
        cluster.position.set(Math.cos(a) * d, 0.92, Math.sin(a) * d);
        const g = new THREE.BoxGeometry(0.32, 0.14, 0.24);
        const m = new THREE.Mesh(g, makeMat(p.colorHex, { roughness: 0.42 }));
        m.rotation.y = a;
        cluster.add(m);
        disposableGeos.push(g);
        dishGroup.add(cluster);
        registerPart(p.id, cluster, new THREE.Vector3(0, 0.22, 0));
      });
    } else if (archetype === 'salad') {
      // Glass salad bowl with layered leafy greens and crisp toppings
      const glassPts = [
        new THREE.Vector2(0.01, 0),
        new THREE.Vector2(0.75, 0),
        new THREE.Vector2(1.32, 0.48),
        new THREE.Vector2(1.44, 0.88),
        new THREE.Vector2(1.38, 0.88),
        new THREE.Vector2(0.72, 0.14),
        new THREE.Vector2(0.01, 0.12),
      ];
      const bowlGeo = new THREE.LatheGeometry(glassPts, 56);
      const bowl = new THREE.Mesh(
        bowlGeo,
        makeMat('#E6F3EE', { roughness: 0.12, transparent: true, opacity: 0.45 }),
      );
      dishGroup.add(bowl);
      disposableGeos.push(bowlGeo);

      if (brothPart) {
        const dressGeo = new THREE.CylinderGeometry(0.72, 0.68, 0.08, 36);
        const dress = new THREE.Mesh(dressGeo, makeMat(brothPart.colorHex, { roughness: 0.18, transparent: true, opacity: 0.8 }));
        dress.position.y = 0.22;
        dishGroup.add(dress);
        disposableGeos.push(dressGeo);
        registerPart(brothPart.id, dress, new THREE.Vector3(-0.72, 0.2, 0.4));
      }

      solidParts.forEach((p, idx) => {
        const cluster = new THREE.Group();
        const a = (idx / Math.max(1, solidParts.length)) * Math.PI * 2;
        const d = idx === 0 ? 0.1 : 0.68;
        cluster.position.set(Math.cos(a) * d, 0.56 + (idx % 2) * 0.12, Math.sin(a) * d);
        const leafGeo = new THREE.SphereGeometry(0.28, 16, 12);
        for (let k = 0; k < 3; k++) {
          const leaf = new THREE.Mesh(leafGeo, makeMat(p.colorHex, { roughness: 0.55 }));
          leaf.scale.set(1.25, 0.28, 0.85);
          leaf.rotation.set(0.25 * k, a + k * 0.9, 0.18);
          leaf.position.set(Math.cos(k * 2.1) * 0.15, k * 0.05, Math.sin(k * 2.1) * 0.15);
          cluster.add(leaf);
        }
        disposableGeos.push(leafGeo);
        dishGroup.add(cluster);
        registerPart(p.id, cluster, new THREE.Vector3(0, 0.22, 0));
      });
    } else if (archetype === 'cake_dessert') {
      // Dessert pedestal plate with multi-tier cake/tart & glossy glaze
      const standGeo = new THREE.CylinderGeometry(1.38, 1.38, 0.08, 56);
      const stand = new THREE.Mesh(standGeo, makeMat('#FAF7F2', { roughness: 0.18 }));
      stand.position.y = 0.04;
      dishGroup.add(stand);
      disposableGeos.push(standGeo);

      const cakeTex = createBreadTexture('#E3B274');
      disposableTexs.push(cakeTex);
      const baseTierGeo = new THREE.CylinderGeometry(0.95, 0.98, 0.52, 48);
      const baseTier = new THREE.Mesh(baseTierGeo, makeMat('#FFFFFF', { map: cakeTex, roughness: 0.62 }));
      baseTier.position.y = 0.34;
      dishGroup.add(baseTier);
      disposableGeos.push(baseTierGeo);

      if (brothPart) {
        const glazeGeo = new THREE.CylinderGeometry(0.97, 0.97, 0.12, 48);
        const glaze = new THREE.Mesh(glazeGeo, makeMat(brothPart.colorHex, { roughness: 0.16, metalness: 0.05 }));
        glaze.position.y = 0.64;
        dishGroup.add(glaze);
        disposableGeos.push(glazeGeo);
        registerPart(brothPart.id, glaze, new THREE.Vector3(-0.78, 0.22, 0.38));
      }

      solidParts.forEach((p, idx) => {
        const cluster = new THREE.Group();
        const a = (idx / Math.max(1, solidParts.length)) * Math.PI * 2;
        const d = idx === 0 ? 0.0 : 0.56;
        cluster.position.set(Math.cos(a) * d, 0.78, Math.sin(a) * d);
        const topGeo = new THREE.SphereGeometry(idx === 0 ? 0.24 : 0.14, 20, 14);
        const top = new THREE.Mesh(topGeo, makeMat(p.colorHex, { roughness: 0.3 }));
        top.scale.set(1.1, 0.85, 1.1);
        cluster.add(top);
        disposableGeos.push(topGeo);
        dishGroup.add(cluster);
        registerPart(p.id, cluster, new THREE.Vector3(0, 0.22, 0));
      });
    } else if (archetype === 'steak_grill') {
      // Wooden carving board with seared steak/fillet & roasted sides
      const boardGeo = new THREE.BoxGeometry(2.6, 0.1, 1.85);
      const boardTex = createBreadTexture('#A57042');
      disposableTexs.push(boardTex);
      const board = new THREE.Mesh(boardGeo, makeMat('#FFFFFF', { map: boardTex, roughness: 0.68 }));
      board.position.y = 0.05;
      dishGroup.add(board);
      disposableGeos.push(boardGeo);

      if (brothPart) {
        const jusGeo = new THREE.CylinderGeometry(0.55, 0.58, 0.03, 32);
        const jus = new THREE.Mesh(jusGeo, makeMat(brothPart.colorHex, { roughness: 0.16, transparent: true, opacity: 0.88 }));
        jus.position.set(-0.2, 0.115, 0.15);
        dishGroup.add(jus);
        disposableGeos.push(jusGeo);
        registerPart(brothPart.id, jus, new THREE.Vector3(-0.75, 0.22, 0.35));
      }

      solidParts.forEach((p, idx) => {
        const cluster = new THREE.Group();
        if (idx === 0) {
          cluster.position.set(-0.18, 0.25, 0.05);
          const meatTex = createMeatTexture(p.colorHex);
          disposableTexs.push(meatTex);
          const steakGeo = new THREE.BoxGeometry(1.05, 0.26, 0.68);
          const steak = new THREE.Mesh(steakGeo, makeMat('#FFFFFF', { map: meatTex, roughness: 0.4 }));
          steak.rotation.y = 0.22;
          cluster.add(steak);
          disposableGeos.push(steakGeo);
        } else {
          const a = ((idx - 1) / Math.max(1, solidParts.length - 1)) * Math.PI * 1.4 - 0.7;
          cluster.position.set(0.62 + Math.cos(a) * 0.28, 0.22, Math.sin(a) * 0.52);
          const sideGeo = new THREE.DodecahedronGeometry(0.18, 1);
          const side = new THREE.Mesh(sideGeo, makeMat(p.colorHex, { roughness: 0.45 }));
          side.scale.set(1.2, 0.75, 1.0);
          cluster.add(side);
          disposableGeos.push(sideGeo);
        }
        dishGroup.add(cluster);
        registerPart(p.id, cluster, new THREE.Vector3(0, 0.24, 0));
      });
    } else {
      // Ceramic Dinner Plate with generous sculpted food clusters
      const platePoints = [
        new THREE.Vector2(0.01, 0),
        new THREE.Vector2(0.95, 0),
        new THREE.Vector2(1.48, 0.18),
        new THREE.Vector2(1.52, 0.22),
        new THREE.Vector2(1.42, 0.24),
        new THREE.Vector2(0.92, 0.09),
        new THREE.Vector2(0.01, 0.08),
      ];
      const plateGeo = new THREE.LatheGeometry(platePoints, 56);
      const plate = new THREE.Mesh(plateGeo, makeMat('#FAF7F2', { roughness: 0.18, metalness: 0.06 }));
      dishGroup.add(plate);
      disposableGeos.push(plateGeo);

      if (brothPart) {
        const poolGeo = new THREE.CylinderGeometry(0.88, 0.88, 0.04, 48);
        const pool = new THREE.Mesh(
          poolGeo,
          makeMat(brothPart.colorHex, { roughness: 0.18, transparent: true, opacity: 0.9 }),
        );
        pool.position.y = 0.11;
        dishGroup.add(pool);
        disposableGeos.push(poolGeo);
        registerPart(brothPart.id, pool, new THREE.Vector3(-0.75, 0.2, 0.45));
      }

      solidParts.forEach((p, idx) => {
        const cluster = new THREE.Group();
        const angle = (idx / Math.max(1, solidParts.length)) * Math.PI * 2;
        const dist = idx === 0 ? 0.12 : 0.65;
        cluster.position.set(Math.cos(angle) * dist, 0.28 + (idx === 0 ? 0.06 : 0), Math.sin(angle) * dist);

        if (idx === 0) {
          const meatTex = createMeatTexture(p.colorHex);
          disposableTexs.push(meatTex);
          const shapeGeo = new THREE.CylinderGeometry(0.42, 0.46, 0.22, 32);
          const mesh = new THREE.Mesh(shapeGeo, makeMat('#FFFFFF', { map: meatTex, roughness: 0.38 }));
          mesh.scale.set(1.2, 0.88, 0.85);
          cluster.add(mesh);
          disposableGeos.push(shapeGeo);
        } else {
          const shapeGeo = new THREE.DodecahedronGeometry(0.22, 1);
          const mesh = new THREE.Mesh(shapeGeo, makeMat(p.colorHex, { roughness: 0.4 }));
          mesh.scale.set(1.15, 0.72, 1.0);
          cluster.add(mesh);
          disposableGeos.push(shapeGeo);
        }
        dishGroup.add(cluster);
        registerPart(p.id, cluster, new THREE.Vector3(0, 0.22, 0));
      });
    }

    // Raycaster interaction
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    function pickPart(clientX: number, clientY: number): string | null {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(interactiveMeshes, true);
      // Prefer solid ingredients over broth-base if both intersect along ray
      const solidHit = hits.find(
        (h) => h.object.userData?.partId && h.object.userData.partId !== 'broth-base',
      );
      if (solidHit) return solidHit.object.userData.partId as string;
      const anyHit = hits.find((h) => h.object.userData?.partId);
      return anyHit ? (anyHit.object.userData.partId as string) : null;
    }

    function onPointerDown(e: PointerEvent) {
      downX = e.clientX;
      downY = e.clientY;
    }

    function onPointerMove(e: PointerEvent) {
      const hitId = pickPart(e.clientX, e.clientY);
      renderer.domElement.style.cursor = hitId ? 'pointer' : 'grab';
      setHoveredId((prev) => (prev === hitId ? prev : hitId));
    }

    function onPointerLeave() {
      renderer.domElement.style.cursor = 'grab';
      setHoveredId(null);
    }

    function onClick(e: MouseEvent) {
      const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (dist > 6) return;
      const hitId = pickPart(e.clientX, e.clientY);
      if (hitId) {
        setSelectedId(hitId);
      }
    }

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerleave', onPointerLeave);
    renderer.domElement.addEventListener('click', onClick);

    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect.width;
        const h = entry.contentRect.height;
        if (w > 0 && h > 0) {
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        }
      }
    });
    ro.observe(container);

    let rafId = 0;
    const clock = new THREE.Clock();
    const projVec = new THREE.Vector3();
    const targetPosVec = new THREE.Vector3();
    let frameCount = 0;
    let curExplode = 0;

    function animate() {
      rafId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();
      const curActive = activeIdRef.current;
      const curIsolated = isolatedRef.current;
      const curHidden = hiddenRef.current;
      const curFocus = focusRef.current;
      curExplode += (explodeRef.current - curExplode) * 0.14;
      controls.autoRotate = autoSpinRef.current;
      controls.autoRotateSpeed = 0.8;

      partMap.forEach((objs, pid) => {
        const isHighlighted = pid === curActive;
        const isVisible = curIsolated ? pid === curIsolated : !curHidden.has(pid);
        const isDimmed = Boolean(curFocus && curActive && pid !== curActive);
        objs.forEach((obj) => {
          obj.visible = isVisible;
          const basePos = basePosMap.get(obj);
          const expVec = explodeVecMap.get(obj);
          if (basePos) {
            targetPosVec.copy(basePos);
            if (expVec) targetPosVec.addScaledVector(expVec, curExplode);
            const lift = pid === 'broth-base' ? 0.03 : 0.14;
            if (isHighlighted) targetPosVec.y += lift + Math.sin(elapsed * 3.2) * 0.015;
            obj.position.lerp(targetPosVec, 0.16);
          }

          obj.traverse((child) => {
            const mesh = child as THREE.Mesh;
            if (mesh.isMesh && !mesh.userData.isHitbox && mesh.material) {
              const mat = mesh.material as THREE.MeshStandardMaterial;
              if ('emissive' in mat) {
                mat.emissive.set(isHighlighted ? '#D94F35' : '#000000');
                mat.emissiveIntensity = isHighlighted ? 0.34 : 0;
              }
              if (mat.userData.origOpacity === undefined) {
                mat.userData.origOpacity = mat.opacity;
                mat.userData.origTransparent = mat.transparent;
              }
              if (isDimmed) {
                mat.transparent = true;
                mat.opacity = Math.min(mat.userData.origOpacity, 0.28);
              } else {
                mat.transparent = mat.userData.origTransparent;
                mat.opacity = mat.userData.origOpacity;
              }
            }
          });
        });
      });

      controls.update();
      renderer.render(scene, camera);

      // Update projected 2D hotspot pin coordinates over the 3D canvas
      frameCount++;
      if (frameCount % 2 === 0) {
        const cw = container!.clientWidth || width;
        const ch = container!.clientHeight || height;
        const nextPins: ScreenPin[] = [];
        parts.forEach((p) => {
          const anchor = pinAnchorMap.get(p.id);
          if (!anchor) return;
          projVec.copy(anchor);
          projVec.project(camera);
          const x = (projVec.x * 0.5 + 0.5) * cw;
          const y = (-projVec.y * 0.5 + 0.5) * ch;
          const visible = projVec.z < 1 && x > 24 && x < cw - 24 && y > 24 && y < ch - 24;
          nextPins.push({
            id: p.id,
            label: p.shortLabel,
            x,
            y,
            visible,
            color: p.colorHex,
          });
        });
        setPins(nextPins);
      }
    }

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      renderer.domElement.removeEventListener('click', onClick);
      controls.dispose();
      disposableGeos.forEach((g) => g.dispose());
      disposableMats.forEach((m) => m.dispose());
      disposableTexs.forEach((t) => t.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [recipe.slug, archetype, parts, resetTick]);

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        background:
          'radial-gradient(circle at 50% 35%, var(--paper-warm) 0%, var(--paper) 78%)',
      }}
    >
      {/* Top-Left Hint Pill */}
      <span
        style={{
          position: 'absolute',
          top: 12,
          left: 12,
          zIndex: 20,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 5,
          fontSize: 11,
          fontWeight: 600,
          padding: '5px 10px',
          borderRadius: 'var(--radius-full)',
          backgroundColor: 'var(--paper)',
          border: '1px solid var(--line)',
          color: 'var(--muted)',
          boxShadow: 'var(--shadow-sm)',
          pointerEvents: 'none',
        }}
      >
        <MousePointerClick size={12} style={{ color: 'var(--accent)' }} />
        {isVi ? 'Bấm nhãn hoặc rê lên món' : 'Click pins or hover dish'}
      </span>

      {/* Top-Right 3D Controls */}
      <div
        style={{
          position: 'absolute',
          top: 12,
          right: 12,
          zIndex: 20,
          display: 'flex',
          alignItems: 'center',
          gap: 8,
        }}
      >

        <button
          type="button"
          onClick={() => setFocusMode((f) => !f)}
          title={isVi ? 'Tập trung vào nguyên liệu đang chọn' : 'Focus selected ingredient'}
          className="icon-btn"
          style={{
            width: 34,
            height: 34,
            borderColor: focusMode ? 'var(--accent)' : 'var(--line)',
            color: focusMode ? 'var(--accent)' : 'var(--ink)',
          }}
        >
          <Focus size={15} />
        </button>

        <button
          type="button"
          onClick={() => setAutoSpin((s) => !s)}
          title={isVi ? 'Bật/tắt tự xoay' : 'Toggle auto-rotate'}
          className="icon-btn"
          style={{
            width: 34,
            height: 34,
            borderColor: autoSpin ? 'var(--accent)' : 'var(--line)',
            color: autoSpin ? 'var(--accent)' : 'var(--ink)',
          }}
        >
          <RotateCw size={15} />
        </button>

        <button
          type="button"
          onClick={() => {
            setExplodeFactor(0);
            setFocusMode(false);
            setHiddenIds(new Set());
            setIsolatedId(null);
            setAutoSpin(false);
            setResetTick((t) => t + 1);
          }}
          title={isVi ? 'Đặt lại góc nhìn 3D' : 'Reset 3D camera'}
          className="icon-btn"
          style={{ width: 34, height: 34 }}
        >
          <RotateCcw size={15} />
        </button>
      </div>

      {/* 3D Canvas + Floating Projected Hotspot Pins */}
      <div style={{ position: 'relative', width: '100%', height: 350, flexShrink: 0 }}>
        <div ref={mountRef} style={{ width: '100%', height: '100%', touchAction: 'none' }} />

        {/* Projected 2D Hotspot Labels over 3D Ingredients */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            overflow: 'hidden',
          }}
        >
          {pins.map((pin) => {
            if (!pin.visible) return null;
            const isActive = pin.id === activeId;
            return (
              <button
                key={pin.id}
                type="button"
                onMouseEnter={() => setHoveredId(pin.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() => setSelectedId(pin.id)}
                style={{
                  pointerEvents: 'auto',
                  position: 'absolute',
                  left: pin.x,
                  top: pin.y,
                  transform: 'translate(-50%, -50%)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  padding: '3px 9px',
                  borderRadius: 'var(--radius-full)',
                  fontSize: 11,
                  fontWeight: 700,
                  whiteSpace: 'nowrap',
                  backgroundColor: isActive ? 'var(--accent)' : 'var(--paper)',
                  color: isActive ? '#FFFFFF' : 'var(--ink)',
                  border: `1.5px solid ${isActive ? 'var(--accent)' : 'var(--line)'}`,
                  boxShadow: isActive ? 'var(--shadow)' : 'var(--shadow-sm)',
                  zIndex: isActive ? 18 : 12,
                  transition: 'background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease',
                }}
              >
                <span
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: '50%',
                    backgroundColor: isActive ? '#FFFFFF' : pin.color,
                    flexShrink: 0,
                  }}
                />
                <span>{pin.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Inspector Card for Hovered / Selected Ingredient */}
      {activePart && (
        <div
          style={{
            margin: '0 14px 12px',
            padding: '14px 16px',
            backgroundColor: 'var(--paper)',
            border: '1px solid var(--line)',
            borderLeft: `4px solid ${activePart.colorHex}`,
            borderRadius: 'var(--radius)',
            boxShadow: 'var(--shadow)',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
              flexWrap: 'wrap',
              marginBottom: 4,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: '50%',
                  backgroundColor: activePart.colorHex,
                  display: 'inline-block',
                  flexShrink: 0,
                }}
              />
              <strong style={{ fontSize: 15, color: 'var(--ink)' }}>{activePart.title}</strong>
            </div>
            <span
              style={{
                fontSize: 12,
                fontWeight: 600,
                color: 'var(--accent)',
                backgroundColor: 'var(--accent-soft)',
                padding: '2px 9px',
                borderRadius: 'var(--radius-full)',
              }}
            >
              {activePart.subtitle}
            </span>
          </div>

          <p style={{ margin: '4px 0 8px', fontSize: 13, color: 'var(--muted)', lineHeight: 1.45 }}>
            {activePart.role}
          </p>

          {activePart.subIngredients.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
              {activePart.subIngredients.map((item, i) => (
                <span
                  key={i}
                  style={{
                    fontSize: 12,
                    padding: '3px 9px',
                    borderRadius: 'var(--radius-full)',
                    backgroundColor: 'var(--paper-warm)',
                    border: '1px solid var(--line)',
                    color: 'var(--ink-light)',
                    fontWeight: 500,
                  }}
                >
                  {item}
                </span>
              ))}
            </div>
          )}

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
            {onJumpToSection && (
              <button
                type="button"
                onClick={() => onJumpToSection('steps')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  fontSize: 12,
                  fontWeight: 600,
                  padding: '5px 11px',
                  borderRadius: 'var(--radius-full)',
                  backgroundColor: 'var(--accent)',
                  color: '#FFFFFF',
                }}
              >
                <ArrowDown size={13} />
                <span>{isVi ? 'Xem bước chế biến' : 'View cooking steps'}</span>
              </button>
            )}

            {activePart.relatedRecipe && (
              <Link
                to={`/recipes/${activePart.relatedRecipe.slug}`}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  fontSize: 12,
                  fontWeight: 600,
                  padding: '5px 11px',
                  borderRadius: 'var(--radius-full)',
                  backgroundColor: 'var(--green-soft)',
                  border: '1px solid var(--green-border)',
                  color: 'var(--green)',
                }}
              >
                <Sparkles size={12} />
                <span>
                  {isVi
                    ? `Công thức liên quan: ${activePart.relatedRecipe.name}`
                    : `Related recipe: ${activePart.relatedRecipe.name}`}
                </span>
              </Link>
            )}

            <Link
              to={`/recipes?search=${encodeURIComponent(activePart.searchKeyword)}`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                fontSize: 12,
                fontWeight: 600,
                padding: '5px 11px',
                borderRadius: 'var(--radius-full)',
                backgroundColor: 'var(--paper-warm)',
                border: '1px solid var(--line)',
                color: 'var(--ink)',
              }}
            >
              <ExternalLink size={12} />
              <span>{isVi ? `Tìm món có "${activePart.searchKeyword}"` : `Recipes with "${activePart.searchKeyword}"`}</span>
            </Link>
          </div>
        </div>
      )}

        {/* Exploded View & Isolate Controls */}
      <div
        style={{
          margin: '0 14px 10px',
          padding: '10px 12px',
          borderRadius: 'var(--radius)',
          backgroundColor: 'var(--paper-warm)',
          border: '1px solid var(--line)',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flex: '1 1 170px' }}>
          <Maximize2 size={14} style={{ color: 'var(--accent)', flexShrink: 0 }} />
          <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--ink)', whiteSpace: 'nowrap' }}>
            {isVi ? 'Tách lớp:' : 'Explode:'}
          </span>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(explodeFactor * 100)}
            onChange={(e) => setExplodeFactor(Number(e.target.value) / 100)}
            aria-label={isVi ? 'Khoảng cách tách nguyên liệu' : 'Exploded view distance'}
            style={{ width: '100%', accentColor: 'var(--accent)' }}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => setExplodeFactor((v) => (v > 0.2 ? 0 : 1))}
            style={{
              fontSize: 12,
              fontWeight: 600,
              padding: '4px 10px',
              borderRadius: 'var(--radius-full)',
              border: '1px solid var(--line)',
              backgroundColor: explodeFactor > 0.2 ? 'var(--accent)' : 'var(--paper)',
              color: explodeFactor > 0.2 ? '#FFFFFF' : 'var(--ink)',
            }}
          >
            {explodeFactor > 0.2 ? (isVi ? 'Ghép lại' : 'Assemble') : isVi ? 'Tách nguyên liệu' : 'Explode'}
          </button>

          <button
            type="button"
            onClick={() => {
              if (!activePart) return;
              if (isolatedId === activePart.id) setIsolatedId(null);
              else {
                setIsolatedId(activePart.id);
                setHiddenIds(new Set());
              }
            }}
            disabled={!activePart}
            style={{
              fontSize: 12,
              fontWeight: 600,
              padding: '4px 10px',
              borderRadius: 'var(--radius-full)',
              border: '1px solid var(--line)',
              backgroundColor: isolatedId ? 'var(--accent-soft)' : 'var(--paper)',
              color: isolatedId ? 'var(--accent)' : 'var(--ink)',
            }}
          >
            {isolatedId ? (isVi ? 'Hiện tất cả' : 'Show All') : isVi ? 'Chỉ xem món này' : 'Isolate'}
          </button>
        </div>
      </div>

      {/* Quick Select Pills with Hide/Show */}
      <div
        style={{
          padding: '0 14px 14px',
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          flexWrap: 'wrap',
        }}
      >
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            fontSize: 11,
            fontWeight: 700,
            textTransform: 'uppercase',
            color: 'var(--muted)',
            marginRight: 2,
          }}
        >
          <Layers size={12} />
          {isVi ? 'Thành phần 3D:' : '3D Layers:'}
        </span>
        {parts.map((p) => {
          const active = p.id === activeId;
          const isHidden = isolatedId ? isolatedId !== p.id : hiddenIds.has(p.id);
          return (
            <div
              key={p.id}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                borderRadius: 'var(--radius-full)',
                border: `1px solid ${active ? 'var(--accent)' : 'var(--line)'}`,
                backgroundColor: active ? 'var(--accent-soft)' : 'var(--paper)',
                opacity: isHidden ? 0.5 : 1,
                overflow: 'hidden',
              }}
            >
              <button
                type="button"
                onMouseEnter={() => setHoveredId(p.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() => setSelectedId(p.id)}
                style={{
                  fontSize: 12,
                  fontWeight: active ? 700 : 500,
                  padding: '4px 8px 4px 10px',
                  color: active ? 'var(--accent)' : 'var(--ink)',
                }}
              >
                {p.title}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsolatedId(null);
                  setHiddenIds((prev) => {
                    const next = new Set(prev);
                    if (next.has(p.id)) next.delete(p.id);
                    else next.add(p.id);
                    return next;
                  });
                }}
                title={isHidden ? (isVi ? 'Hiện thành phần' : 'Show layer') : isVi ? 'Ẩn thành phần' : 'Hide layer'}
                style={{ padding: '4px 8px 4px 4px', color: 'var(--muted)', display: 'inline-flex', alignItems: 'center' }}
              >
                {isHidden ? <EyeOff size={12} /> : <Eye size={12} />}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
