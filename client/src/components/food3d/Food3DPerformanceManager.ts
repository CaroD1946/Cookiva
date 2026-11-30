export interface PerformanceProfile {
  isMobile: boolean;
  isLowEnd: boolean;
  webglSupported: boolean;
  pixelRatio: number;
  antialias: boolean;
  shadowsEnabled: boolean;
  shadowMapSize: number;
  powerPreference: WebGLPowerPreference;
}

export const Food3DPerformanceManager = {
  checkWebGLSupport(): boolean {
    if (typeof window === 'undefined' || typeof document === 'undefined') return false;
    try {
      const canvas = document.createElement('canvas');
      return Boolean(
        window.WebGLRenderingContext &&
          (canvas.getContext('webgl2') || canvas.getContext('webgl')),
      );
    } catch {
      return false;
    }
  },

  getProfile(): PerformanceProfile {
    const webglSupported = this.checkWebGLSupport();
    const width = typeof window !== 'undefined' ? window.innerWidth : 1024;
    const isMobile = width < 768;
    const nav = typeof navigator !== 'undefined' ? (navigator as Navigator & { deviceMemory?: number }) : undefined;
    const mem = nav?.deviceMemory ?? 8;
    const cores = nav?.hardwareConcurrency ?? 4;
    const isLowEnd = mem <= 3 || cores <= 4 || isMobile;

    return {
      isMobile,
      isLowEnd,
      webglSupported,
      pixelRatio: isLowEnd ? Math.min(window.devicePixelRatio || 1, 1.5) : Math.min(window.devicePixelRatio || 1, 2),
      antialias: !isLowEnd,
      shadowsEnabled: !isLowEnd,
      shadowMapSize: isLowEnd ? 512 : 1024,
      powerPreference: isLowEnd ? 'low-power' : 'high-performance',
    };
  },
};
