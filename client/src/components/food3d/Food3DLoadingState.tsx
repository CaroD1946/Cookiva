import { AlertTriangle, Image as ImageIcon, Loader2 } from 'lucide-react';

interface Food3DLoadingStateProps {
  loading: boolean;
  progress: number;
  error: string | null;
  isVi: boolean;
  onFallbackToPhoto?: () => void;
}

export function Food3DLoadingState({
  loading,
  progress,
  error,
  isVi,
  onFallbackToPhoto,
}: Food3DLoadingStateProps) {
  if (error) {
    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 30,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 12,
          padding: 24,
          textAlign: 'center',
          backgroundColor: 'var(--paper)',
        }}
      >
        <AlertTriangle size={28} style={{ color: 'var(--accent)' }} />
        <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: 'var(--ink)' }}>
          {error}
        </p>
        {onFallbackToPhoto && (
          <button
            type="button"
            onClick={onFallbackToPhoto}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '8px 16px',
              borderRadius: 'var(--radius-full)',
              backgroundColor: 'var(--accent)',
              color: '#FFFFFF',
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            <ImageIcon size={14} />
            <span>{isVi ? 'Chuyển về ảnh món ăn 2D' : 'Switch to 2D Dish Photo'}</span>
          </button>
        )}
      </div>
    );
  }

  if (!loading) return null;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 28,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        backgroundColor: 'rgba(255, 250, 244, 0.86)',
        backdropFilter: 'blur(4px)',
      }}
    >
      <Loader2 size={26} className="animate-spin" style={{ color: 'var(--accent)' }} />
      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink)' }}>
        {isVi ? `Đang tải mô hình 3D... ${progress}%` : `Loading 3D model... ${progress}%`}
      </div>
      <div
        style={{
          width: 180,
          height: 6,
          borderRadius: 999,
          backgroundColor: 'var(--line)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: `${Math.max(8, progress)}%`,
            height: '100%',
            backgroundColor: 'var(--accent)',
            transition: 'width 0.18s ease',
          }}
        />
      </div>
    </div>
  );
}
