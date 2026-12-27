export const QUALITY_TIERS = {
  high: {
    tier: "high",
    maxPixelRatio: 1.5,
    antialias: true,
    shadows: true,
    shadowMapSize: 1024,
  },
  medium: {
    tier: "medium",
    maxPixelRatio: 1.25,
    antialias: true,
    shadows: false,
    shadowMapSize: 512,
  },
  low: {
    tier: "low",
    maxPixelRatio: 1,
    antialias: false,
    shadows: false,
    shadowMapSize: 0,
  },
};

export const QUALITY_ORDER = ["high", "medium", "low"];

export function getNextQualityTier(currentTier) {
  const idx = QUALITY_ORDER.indexOf(currentTier);
  return QUALITY_ORDER[(idx + 1) % QUALITY_ORDER.length];
}

export function getQualityPreset(tier, existing = {}) {
  const preset = QUALITY_TIERS[tier] || QUALITY_TIERS.high;
  const prefersReducedMotion =
    typeof existing.prefersReducedMotion === "boolean"
      ? existing.prefersReducedMotion
      : typeof window.matchMedia === "function" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isMobile =
    typeof existing.isMobile === "boolean"
      ? existing.isMobile
      : window.innerWidth <= 768;

  return {
    ...preset,
    isMobile,
    prefersReducedMotion,
    pixelRatio: Math.min(window.devicePixelRatio || 1, preset.maxPixelRatio),
  };
}

export function resolveQualitySettings() {
  const params = new URLSearchParams(window.location.search);
  const requested = (params.get("quality") || "").toLowerCase();

  const prefersReducedMotion =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const isMobile = window.innerWidth <= 768;
  const isLowCoreCount =
    typeof navigator.hardwareConcurrency === "number" &&
    navigator.hardwareConcurrency <= 4;

  let baseTier = "high";
  if (requested === "high" || requested === "medium" || requested === "low") {
    baseTier = requested;
  } else if (isMobile) {
    baseTier = "low";
  } else if (isLowCoreCount) {
    baseTier = "medium";
  }

  return getQualityPreset(baseTier, { isMobile, prefersReducedMotion });
}
