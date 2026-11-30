import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import * as THREE from 'three';
import {
  ArrowDown,
  Box,
  Eye,
  EyeOff,
  Focus,
  Layers,
  Maximize2,
  Play,
  RotateCcw,
  RotateCw,
  Sparkles,
  Square,
} from 'lucide-react';
import type { Recipe } from '@/lib/data';
import { useT } from '@/lib/i18n';
import {
  Food3DAssetManager,
  type ResolvedFoodObject,
} from './Food3DAssetManager';
import { Food3DPerformanceManager } from './Food3DPerformanceManager';
import { Food3DModelLoader, type LoadedFoodModel } from './Food3DModelLoader';
import { Food3DCameraController } from './Food3DCameraController';
import { IngredientHighlight } from './IngredientHighlight';
import { IngredientInteraction, type ScreenPin } from './IngredientInteraction';
import { ExplodedViewController } from './ExplodedViewController';
import { IngredientVisibilityController } from './IngredientVisibilityController';
import { Food3DLoadingState } from './Food3DLoadingState';

interface Food3DViewerProps {
  recipe: Recipe;
  onJumpToSection?: (sectionId: 'ingredients' | 'steps') => void;
  onFallbackToPhoto?: () => void;
}

export function Food3DViewer({
  recipe,
  onJumpToSection,
  onFallbackToPhoto,
}: Food3DViewerProps) {
  const { locale } = useT();
  const isVi = locale === 'vi';
  const mountRef = useRef<HTMLDivElement>(null);

  const perf = useMemo(() => Food3DPerformanceManager.getProfile(), []);
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const [objects, setObjects] = useState<ResolvedFoodObject[]>([]);
  const [selectedName, setSelectedName] = useState<string | null>(null);
  const [hoveredName, setHoveredName] = useState<string | null>(null);
  const [explodeFactor, setExplodeFactor] = useState(0);
  const [focusMode, setFocusMode] = useState(false);
  const [autoSpin, setAutoSpin] = useState(false);
  const [hiddenNames, setHiddenNames] = useState<Set<string>>(() => new Set());
  const [isolatedName, setIsolatedName] = useState<string | null>(null);
  const [isRevealing, setIsRevealing] = useState(false);
  const [pins, setPins] = useState<ScreenPin[]>([]);

  // Imperative refs for animation loop without rebuilding WebGL scene
  const camCtrlRef = useRef<Food3DCameraController | null>(null);
  const explodeCtrlRef = useRef<ExplodedViewController>(new ExplodedViewController());
  const loadedModelRef = useRef<LoadedFoodModel | null>(null);

  const activeName = hoveredName ?? selectedName;
  // Inspector card tracks selectedName (click) rather than hover so hovering pills never shifts layout height.
  const activeObj = objects.find((o) => o.objectName === selectedName) ?? objects[0] ?? null;

  const activeNameRef = useRef<string | null>(activeName);
  activeNameRef.current = activeName;
  const focusModeRef = useRef(focusMode);
  focusModeRef.current = focusMode;
  const autoSpinRef = useRef(autoSpin);
  autoSpinRef.current = autoSpin;
  const hiddenRef = useRef(hiddenNames);
  hiddenRef.current = hiddenNames;
  const isolatedRef = useRef(isolatedName);
  isolatedRef.current = isolatedName;
  const objectsRef = useRef(objects);
  objectsRef.current = objects;

  // Keep ExplodedViewController synced with slider/buttons
  useEffect(() => {
    explodeCtrlRef.current.setFactor(explodeFactor);
  }, [explodeFactor]);

  // Trigger camera focus when focusMode is active and selection changes
  useEffect(() => {
    if (!focusMode || !selectedName) return;
    const obj3d = loadedModelRef.current?.objectMap.get(selectedName);
    if (obj3d && camCtrlRef.current) {
      camCtrlRef.current.focusOnObject(obj3d);
    }
  }, [focusMode, selectedName]);

  // Sequential Reveal animation (can be stopped or reset cleanly)
  useEffect(() => {
    if (!isRevealing || objects.length === 0) return;
    let step = 0;
    const allHidden = new Set(objects.map((o) => o.objectName));
    setIsolatedName(null);
    setHiddenNames(allHidden);

    const timer = window.setInterval(() => {
      const item = objects[step];
      if (!item) {
        setIsRevealing(false);
        window.clearInterval(timer);
        return;
      }
      setHiddenNames((prev) => {
        const next = new Set(prev);
        next.delete(item.objectName);
        return next;
      });
      setSelectedName(item.objectName);
      step += 1;
      if (step >= objects.length) {
        setIsRevealing(false);
        window.clearInterval(timer);
      }
    }, 650);

    return () => window.clearInterval(timer);
  }, [isRevealing, objects]);

  // Mount WebGLRenderer + load GLB
  useEffect(() => {
    if (!perf.webglSupported) {
      setLoading(false);
      setError(
        isVi
          ? 'Thiết bị hoặc trình duyệt chưa hỗ trợ WebGL để hiển thị 3D.'
          : 'WebGL is not available on this device/browser.',
      );
      return;
    }

    const container = mountRef.current;
    if (!container) return;

    let cancelled = false;
    let rafId = 0;
    let interaction: IngredientInteraction | null = null;
    let renderer: THREE.WebGLRenderer | null = null;
    let ro: ResizeObserver | null = null;

    setLoading(true);
    setProgress(5);
    setError(null);

    async function init() {
      const assetInfo = await Food3DAssetManager.loadMetadata(recipe.slug);
      if (!assetInfo) {
        throw new Error(
          isVi ? 'Chưa tìm thấy asset 3D cho món ăn này.' : '3D asset not found for this recipe.',
        );
      }
      if (cancelled || !container) return;

      const resolved = Food3DAssetManager.resolveObjects(assetInfo.metadata, recipe, locale);
      setObjects(resolved);
      setSelectedName(resolved.find((o) => !o.isVessel)?.objectName ?? resolved[0]?.objectName ?? null);
      explodeCtrlRef.current.configure(resolved);

      const width = container.clientWidth || 520;
      const height = container.clientHeight || 360;

      const scene = new THREE.Scene();
      renderer = new THREE.WebGLRenderer({
        antialias: perf.antialias,
        alpha: true,
        powerPreference: perf.powerPreference,
      });
      renderer.setSize(width, height);
      renderer.setPixelRatio(perf.pixelRatio);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.1;
      renderer.shadowMap.enabled = perf.shadowsEnabled;
      if (perf.shadowsEnabled) {
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      }
      container.appendChild(renderer.domElement);

      const camCtrl = new Food3DCameraController(renderer.domElement, width / height, assetInfo.metadata.camera);
      camCtrlRef.current = camCtrl;

      // Studio culinary lighting
      const hemi = new THREE.HemisphereLight('#FFFBF2', '#524336', 1.3);
      scene.add(hemi);

      const key = new THREE.DirectionalLight('#FFF6E8', 2.2);
      key.position.set(3.2, 5.6, 3.6);
      if (perf.shadowsEnabled) {
        key.castShadow = true;
        key.shadow.mapSize.set(perf.shadowMapSize, perf.shadowMapSize);
        key.shadow.bias = -0.0005;
      }
      scene.add(key);

      const fill = new THREE.DirectionalLight('#DCEAD7', 0.9);
      fill.position.set(-4.0, 3.0, -2.5);
      scene.add(fill);

      const rim = new THREE.PointLight('#FFB476', 1.1, 10);
      rim.position.set(0, 2.8, -3.2);
      scene.add(rim);

      const loaded = await Food3DModelLoader.loadGLB(
        assetInfo.modelUrl,
        resolved.map((o) => o.objectName),
        (pct) => {
          if (!cancelled) setProgress(pct);
        },
        perf.shadowsEnabled,
      );

      if (cancelled) {
        loaded.dispose();
        return;
      }

      loadedModelRef.current = loaded;
      scene.add(loaded.scene);
      setLoading(false);

      interaction = new IngredientInteraction({
        domElement: renderer.domElement,
        camera: camCtrl.camera,
        getPickables: () => Array.from(loaded.objectMap.values()),
        onHover: (name) => setHoveredName((prev) => (prev === name ? prev : name)),
        onSelect: (name) => setSelectedName(name),
        onUserDrag: () => camCtrl.cancelTween(),
      });

      ro = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const w = entry.contentRect.width;
          const h = entry.contentRect.height;
          if (w > 0 && h > 0 && renderer) {
            renderer.setSize(w, h);
            camCtrl.update(w / h);
          }
        }
      });
      ro.observe(container);

      const clock = new THREE.Clock();
      let frame = 0;

      const animate = () => {
        if (cancelled || !renderer) return;
        rafId = requestAnimationFrame(animate);
        const elapsed = clock.getElapsedTime();

        camCtrl.setAutoRotate(autoSpinRef.current);
        camCtrl.update();

        IngredientVisibilityController.apply(
          loaded.objectMap,
          hiddenRef.current,
          isolatedRef.current,
        );
        explodeCtrlRef.current.update(
          loaded.objectMap,
          loaded.basePositions,
          activeNameRef.current,
          elapsed,
        );
        IngredientHighlight.apply(
          loaded.objectMap,
          activeNameRef.current,
          focusModeRef.current,
        );

        renderer.render(scene, camCtrl.camera);

        frame += 1;
        if (frame % 2 === 0 && interaction) {
          const cw = container.clientWidth || width;
          const ch = container.clientHeight || height;
          setPins(interaction.computePins(loaded.objectMap, objectsRef.current, cw, ch));
        }
      };

      animate();
    }

    init().catch((err) => {
      if (!cancelled) {
        setLoading(false);
        setError(
          err instanceof Error
            ? err.message
            : isVi
              ? 'Không thể tải mô hình 3D.'
              : 'Unable to load 3D model.',
        );
      }
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      ro?.disconnect();
      interaction?.dispose();
      camCtrlRef.current?.dispose();
      camCtrlRef.current = null;
      loadedModelRef.current?.dispose();
      loadedModelRef.current = null;
      if (renderer) {
        renderer.dispose();
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      }
    };
  }, [recipe, locale, perf, isVi]);

  function handleResetAll() {
    setIsRevealing(false);
    setExplodeFactor(0);
    setFocusMode(false);
    setHiddenNames(new Set());
    setIsolatedName(null);
    setAutoSpin(false);
    camCtrlRef.current?.reset();
  }

  function toggleHideObject(name: string) {
    setIsolatedName(null);
    setHiddenNames((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  }

  function handleToggleIsolate() {
    if (!activeObj) return;
    if (isolatedName === activeObj.objectName) {
      setIsolatedName(null);
    } else {
      setIsolatedName(activeObj.objectName);
      setHiddenNames(new Set());
    }
  }

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: 'radial-gradient(circle at 50% 35%, var(--paper-warm) 0%, var(--paper) 78%)',
      }}
    >
      {/* Top Action Bar */}
      <div
        style={{
          position: 'absolute',
          top: 10,
          left: 10,
          right: 10,
          zIndex: 20,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          pointerEvents: 'none',
          flexWrap: 'wrap',
        }}
      >
        <span
          style={{
            pointerEvents: 'auto',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 5,
            fontSize: 11,
            fontWeight: 700,
            padding: '5px 10px',
            borderRadius: 'var(--radius-full)',
            backgroundColor: 'var(--paper)',
            border: '1px solid var(--line)',
            color: 'var(--accent)',
            boxShadow: 'var(--shadow-sm)',
          }}
        >
          <Box size={13} />
          <span>GLB 3D</span>
        </span>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6, pointerEvents: 'auto' }}>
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
            onClick={handleResetAll}
            title={isVi ? 'Đặt lại toàn bộ 3D' : 'Reset 3D view'}
            className="icon-btn"
            style={{ width: 34, height: 34 }}
          >
            <RotateCcw size={15} />
          </button>
        </div>
      </div>

      {/* 3D Canvas + Projected Pins + Loading/Error */}
      <div style={{ position: 'relative', width: '100%', height: perf.isMobile ? 310 : 370, flexShrink: 0 }}>
        <div ref={mountRef} style={{ width: '100%', height: '100%', touchAction: 'none' }} />

        <Food3DLoadingState
          loading={loading}
          progress={progress}
          error={error}
          isVi={isVi}
          onFallbackToPhoto={onFallbackToPhoto}
        />

        {/* Projected 2D Hotspot Labels */}
        {!loading && !error && (
          <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
            {pins.map((pin) => {
              if (!pin.visible) return null;
              const isActive = pin.id === activeName;
              return (
                <button
                  key={pin.id}
                  type="button"
                  onMouseEnter={() => setHoveredName(pin.id)}
                  onMouseLeave={() => setHoveredName(null)}
                  onClick={() => setSelectedName(pin.id)}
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
        )}
      </div>

      {/* Exploded View & Animation Controls */}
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
            {explodeFactor > 0.2
              ? isVi
                ? 'Ghép lại'
                : 'Assemble'
              : isVi
                ? 'Tách nguyên liệu'
                : 'Explode'}
          </button>

          <button
            type="button"
            onClick={() => setIsRevealing((r) => !r)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              fontSize: 12,
              fontWeight: 600,
              padding: '4px 10px',
              borderRadius: 'var(--radius-full)',
              border: '1px solid var(--line)',
              backgroundColor: isRevealing ? 'var(--accent-soft)' : 'var(--paper)',
              color: isRevealing ? 'var(--accent)' : 'var(--ink)',
            }}
          >
            {isRevealing ? <Square size={11} /> : <Play size={11} />}
            <span>{isRevealing ? (isVi ? 'Dừng' : 'Stop') : isVi ? 'Hiện lần lượt' : 'Reveal'}</span>
          </button>

          <button
            type="button"
            onClick={handleToggleIsolate}
            disabled={!activeObj}
            style={{
              fontSize: 12,
              fontWeight: 600,
              padding: '4px 10px',
              borderRadius: 'var(--radius-full)',
              border: '1px solid var(--line)',
              backgroundColor: isolatedName ? 'var(--accent-soft)' : 'var(--paper)',
              color: isolatedName ? 'var(--accent)' : 'var(--ink)',
            }}
          >
            {isolatedName
              ? isVi
                ? 'Hiện tất cả'
                : 'Show All'
              : isVi
                ? 'Chỉ xem món này'
                : 'Isolate'}
          </button>
        </div>
      </div>

      {/* Selected Ingredient Inspector Card */}
      {activeObj && (
        <div
          style={{
            margin: '0 14px 12px',
            padding: '13px 15px',
            backgroundColor: 'var(--paper)',
            border: '1px solid var(--line)',
            borderLeft: `4px solid ${activeObj.colorHex}`,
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
            <strong style={{ fontSize: 15, color: 'var(--ink)' }}>{activeObj.title}</strong>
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
              {activeObj.amountLabel}
            </span>
          </div>

          <p style={{ margin: '4px 0 8px', fontSize: 13, color: 'var(--muted)', lineHeight: 1.45 }}>
            {activeObj.description}
          </p>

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

            {activeObj.ingredientSlug && (
              <Link
                to={`/ingredients/${activeObj.ingredientSlug}`}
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
                <span>{isVi ? 'Thông tin & Nguyên liệu thay thế' : 'Ingredient info & substitutes'}</span>
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Synchronized Ingredient List with Hide/Show Toggles */}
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

        {objects.map((o) => {
          const isActive = o.objectName === activeName;
          const isHidden = isolatedName ? isolatedName !== o.objectName : hiddenNames.has(o.objectName);
          return (
            <div
              key={o.objectName}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                borderRadius: 'var(--radius-full)',
                border: `1px solid ${isActive ? 'var(--accent)' : 'var(--line)'}`,
                backgroundColor: isActive ? 'var(--accent-soft)' : 'var(--paper)',
                opacity: isHidden ? 0.5 : 1,
                overflow: 'hidden',
              }}
            >
              <button
                type="button"
                onMouseEnter={() => setHoveredName(o.objectName)}
                onMouseLeave={() => setHoveredName(null)}
                onClick={() => setSelectedName(o.objectName)}
                style={{
                  fontSize: 12,
                  fontWeight: isActive ? 700 : 500,
                  padding: '4px 8px 4px 10px',
                  color: isActive ? 'var(--accent)' : 'var(--ink)',
                }}
              >
                {o.title}
              </button>
              <button
                type="button"
                onClick={() => toggleHideObject(o.objectName)}
                title={isHidden ? (isVi ? 'Hiện thành phần' : 'Show layer') : isVi ? 'Ẩn thành phần' : 'Hide layer'}
                style={{
                  padding: '4px 8px 4px 4px',
                  color: 'var(--muted)',
                  display: 'inline-flex',
                  alignItems: 'center',
                }}
              >
                {isHidden ? <EyeOff size={12} /> : <Eye size={12} />}
              </button>
            </div>
          );
        })}

        {(hiddenNames.size > 0 || isolatedName) && (
          <button
            type="button"
            onClick={() => {
              setHiddenNames(new Set());
              setIsolatedName(null);
            }}
            style={{
              fontSize: 11,
              fontWeight: 600,
              padding: '4px 9px',
              borderRadius: 'var(--radius-full)',
              border: '1px dashed var(--accent)',
              color: 'var(--accent)',
            }}
          >
            {isVi ? 'Hiện tất cả' : 'Show all'}
          </button>
        )}
      </div>
    </div>
  );
}
