import React from 'react';
import type { HostTier, PaperConfig, ThemeId, ThemeOption } from '../types/print';

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'ink-saver',
    name: 'Ink Saver',
    description: 'Crisp black & white low-ink poster layout',
    isPro: false,
    swatchClasses: ['bg-[#FFFFFF]', 'bg-[#111827]', 'bg-[#CBD5E1]'],
  },
  {
    id: 'pitch-turf',
    name: 'Pitch Turf Green',
    description: 'Deep stadium grass stripes & bright white type',
    isPro: true,
    swatchClasses: ['bg-[#1B3C1A]', 'bg-[#254D23]', 'bg-[#FFFFFF]'],
  },
  {
    id: 'stadium-navy',
    name: 'Stadium Navy & Gold',
    description: 'Championship navy pitch with varsity gold accents',
    isPro: true,
    swatchClasses: ['bg-[#12253E]', 'bg-[#EAB308]', 'bg-[#FFFFFF]'],
  },
  {
    id: 'matchday-crimson',
    name: 'Matchday Crimson',
    description: 'Bold varsity crimson bands & warm ivory contrast',
    isPro: true,
    swatchClasses: ['bg-[#6E1423]', 'bg-[#861B2D]', 'bg-[#FAF6F0]'],
  },
];

interface FlyerPalette {
  isDark: boolean;
  pageFill: string;
  turfStripeFill: string;
  pitchLineStroke: string;
  pitchLineWidth: number;
  headlineFill: string;
  taglineFill: string;
  bannerFill: string;
  bannerText: string;
  bodyText: string;
  feeText: string;
  detailPrimary: string;
  detailSecondary: string;
  dotPrimary: string;
  dotAccent: string;
  ballHaloOuter: string | null;
  ballHaloInner: string | null;
  ballBase: string;
  ballShade: string;
  ballPanelDark: string;
  ballSeam: string;
  ballOutline: string;
  tearOffStroke: string;
  tearOffHint: string;
  tearOffPrimary: string;
  tearOffSecondary: string;
  dividerFill: string;
}

const THEME_PALETTES: Record<ThemeId, FlyerPalette> = {
  'ink-saver': {
    isDark: false,
    pageFill: '#FFFFFF',
    turfStripeFill: '#F7F8FA',
    pitchLineStroke: '#E6EBF0',
    pitchLineWidth: 0.9,
    headlineFill: '#111111',
    taglineFill: '#1F2937',
    bannerFill: '#111111',
    bannerText: '#FFFFFF',
    bodyText: '#262626',
    feeText: '#111111',
    detailPrimary: '#111111',
    detailSecondary: '#333333',
    dotPrimary: '#1F2937',
    dotAccent: '#1F2937',
    ballHaloOuter: null,
    ballHaloInner: null,
    ballBase: '#FFFFFF',
    ballShade: '#EBEEF2',
    ballPanelDark: '#111111',
    ballSeam: '#8B95A1',
    ballOutline: '#111111',
    tearOffStroke: '#6B7280',
    tearOffHint: '#6B7280',
    tearOffPrimary: '#111111',
    tearOffSecondary: '#374151',
    dividerFill: '#555555',
  },
  'pitch-turf': {
    isDark: true,
    pageFill: '#183717',
    turfStripeFill: '#20451E',
    pitchLineStroke: '#2B5329',
    pitchLineWidth: 1.05,
    headlineFill: '#FFFFFF',
    taglineFill: '#F2F7F1',
    bannerFill: '#FFFFFF',
    bannerText: '#183717',
    bodyText: '#F4F8F3',
    feeText: '#D9F0CE',
    detailPrimary: '#FFFFFF',
    detailSecondary: '#EDF5EC',
    dotPrimary: '#FFFFFF',
    dotAccent: '#FFFFFF',
    ballHaloOuter: '#2B5628',
    ballHaloInner: '#3E6E3B',
    ballBase: '#FFFFFF',
    ballShade: '#DCE3E8',
    ballPanelDark: '#14191D',
    ballSeam: '#94A3B8',
    ballOutline: '#14191D',
    tearOffStroke: '#9CC098',
    tearOffHint: '#C4DFC1',
    tearOffPrimary: '#FFFFFF',
    tearOffSecondary: '#DDEEDB',
    dividerFill: '#B6D3B3',
  },
  'stadium-navy': {
    isDark: true,
    pageFill: '#10213A',
    turfStripeFill: '#162D4D',
    pitchLineStroke: '#1F3A5E',
    pitchLineWidth: 1.05,
    headlineFill: '#FFFFFF',
    taglineFill: '#F4C94E',
    bannerFill: '#EAB308',
    bannerText: '#0F1D33',
    bodyText: '#F1F5F9',
    feeText: '#F8DA7A',
    detailPrimary: '#FFFFFF',
    detailSecondary: '#E2E8F0',
    dotPrimary: '#FFFFFF',
    dotAccent: '#EAB308',
    ballHaloOuter: '#1D3961',
    ballHaloInner: '#2B4E7F',
    ballBase: '#FFFFFF',
    ballShade: '#DCE3EC',
    ballPanelDark: '#0F172A',
    ballSeam: '#94A3B8',
    ballOutline: '#0F172A',
    tearOffStroke: '#8CA8CC',
    tearOffHint: '#C3D4EA',
    tearOffPrimary: '#FFFFFF',
    tearOffSecondary: '#DCE6F2',
    dividerFill: '#F4C94E',
  },
  'matchday-crimson': {
    isDark: true,
    pageFill: '#6A1322',
    turfStripeFill: '#7D192A',
    pitchLineStroke: '#8A2839',
    pitchLineWidth: 1.05,
    headlineFill: '#FFFFFF',
    taglineFill: '#FAF3E8',
    bannerFill: '#FAF6F0',
    bannerText: '#580E1B',
    bodyText: '#FDF7F4',
    feeText: '#F8D6A4',
    detailPrimary: '#FFFFFF',
    detailSecondary: '#F8ECE8',
    dotPrimary: '#FAF6F0',
    dotAccent: '#FAF6F0',
    ballHaloOuter: '#8E2436',
    ballHaloInner: '#A8384A',
    ballBase: '#FFFFFF',
    ballShade: '#E2DCE0',
    ballPanelDark: '#1C1417',
    ballSeam: '#9CA3AF',
    ballOutline: '#1C1417',
    tearOffStroke: '#D58C98',
    tearOffHint: '#ECC2C9',
    tearOffPrimary: '#FFFFFF',
    tearOffSecondary: '#F5E4E7',
    dividerFill: '#E5A8B2',
  },
};

export interface SoccerFlyerData {
  tagline: string;
  headlineLine1: string;
  headlineLine2: string;
  headlineLine3: string;
  ageBanner: string;
  description: string;
  scheduleFee: string;
  venuePrimary: string;
  venueAddress: string;
  datePrimary: string;
  dateSecondary: string;
  dateYear: string;
  registrationHeading: string;
  website: string;
  phone: string;
  showPitchLines: boolean;
  showDotAccents: boolean;
  showTearOffTabs: boolean;
}

export interface SoccerFlyerCanvasProps {
  data: SoccerFlyerData;
  paper: PaperConfig;
  themeId: ThemeId;
  hostTier?: HostTier;
  sheetWidthClass?: string;
  onRegisterSvg: (pageIndex: number, el: SVGSVGElement | null) => void;
}

const FONT_SANS = '"Helvetica", Arial, sans-serif';

function fitFontSize(
  text: string,
  maxWidth: number,
  baseSize: number,
  minSize: number,
  charFactor = 0.62
): number {
  const clean = text.trim();
  if (!clean) {
    return baseSize;
  }
  const estimated = clean.length * baseSize * charFactor;
  if (estimated <= maxWidth) {
    return baseSize;
  }
  const scaled = (maxWidth / Math.max(1, clean.length * charFactor));
  return Math.max(minSize, Math.round(scaled * 10) / 10);
}

function wrapLines(text: string, maxCharsPerLine: number, maxLines: number): string[] {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) {
    return [];
  }
  const words = cleaned.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxCharsPerLine || !current) {
      current = candidate;
    } else {
      lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) {
        break;
      }
    }
  }

  if (lines.length < maxLines && current) {
    const usedWordsCount =
      lines.join(' ').split(' ').filter(Boolean).length +
      current.split(' ').filter(Boolean).length;
    if (usedWordsCount < words.length) {
      const remaining = words.slice(usedWordsCount).join(' ');
      const merged = `${current} ${remaining}`;
      lines.push(
        merged.length > maxCharsPerLine + 2
          ? `${merged.slice(0, maxCharsPerLine - 1).trimEnd()}…`
          : merged
      );
    } else {
      lines.push(current);
    }
  }

  return lines;
}

function clampSingleLine(text: string, maxChars: number): string {
  const clean = text.trim();
  if (clean.length <= maxChars) {
    return clean;
  }
  return `${clean.slice(0, maxChars - 1).trimEnd()}…`;
}

interface DotPoint {
  cx: number;
  cy: number;
  r: number;
}

function buildUpperChevronDots(
  innerX: number,
  widthPt: number,
  topY: number,
  bottomY: number
): DotPoint[] {
  const dots: DotPoint[] = [];
  const midY = (topY + bottomY) / 2;
  const stepX = 16;
  const stepY = 15;
  const maxReach = 92;

  let rowIdx = 0;
  for (let y = topY; y <= bottomY + 0.5; y += stepY) {
    const rowOffset = rowIdx % 2 === 0 ? 0 : stepX / 2;
    const distFromMid = Math.abs(y - midY);
    const allowedDepth = Math.min(maxReach, 14 + distFromMid * 0.72);

    for (let dx = rowOffset; dx <= allowedDepth; dx += stepX) {
      const x = innerX + 2 + dx;
      const ratio = allowedDepth > 0 ? dx / maxReach : 0;
      const r = Math.max(1.85, Math.round((3.8 - ratio * 1.75) * 100) / 100);
      dots.push({ cx: Math.round(x * 10) / 10, cy: Math.round(y * 10) / 10, r });
      const mirrorX = widthPt - x;
      dots.push({
        cx: Math.round(mirrorX * 10) / 10,
        cy: Math.round(y * 10) / 10,
        r,
      });
    }
    rowIdx += 1;
  }

  return dots;
}

function buildBottomChevronDots(
  innerX: number,
  widthPt: number,
  centerY: number,
  compact: boolean
): DotPoint[] {
  const dots: DotPoint[] = [];
  const tipX = innerX + 4;
  const layers = compact ? 4 : 5;
  const steps = compact ? 5 : 6;
  const layerSpacing = compact ? 7.5 : 8.5;
  const diagStep = compact ? 5.8 : 6.6;

  for (let layer = 0; layer < layers; layer += 1) {
    const baseR = compact
      ? Math.max(0.95, 2.2 - layer * 0.35)
      : Math.max(1.0, 2.65 - layer * 0.38);

    for (let s = 0; s <= steps; s += 1) {
      const cx = tipX + layer * layerSpacing + s * diagStep;
      const r = Math.round(baseR * 100) / 100;

      if (s === 0) {
        dots.push({
          cx: Math.round(cx * 10) / 10,
          cy: Math.round(centerY * 10) / 10,
          r,
        });
        dots.push({
          cx: Math.round((widthPt - cx) * 10) / 10,
          cy: Math.round(centerY * 10) / 10,
          r,
        });
      } else {
        const dy = s * diagStep;
        for (const dir of [-1, 1] as const) {
          const cy = centerY + dir * dy;
          dots.push({
            cx: Math.round(cx * 10) / 10,
            cy: Math.round(cy * 10) / 10,
            r,
          });
          dots.push({
            cx: Math.round((widthPt - cx) * 10) / 10,
            cy: Math.round(cy * 10) / 10,
            r,
          });
        }
      }
    }
  }

  return dots;
}

function renderSoccerBall(cx: number, cy: number, radius: number, palette: FlyerPalette) {
  const rPent = radius * 0.34;
  const rSeam = radius * 0.67;
  const rShoulder = radius * 0.84;
  const rRim = radius * 0.992;

  const pentagonVertices: Array<{ x: number; y: number; angle: number }> = [];
  for (let k = 0; k < 5; k += 1) {
    const angle = -Math.PI / 2 + (k * 2 * Math.PI) / 5;
    pentagonVertices.push({
      x: Math.cos(angle) * rPent,
      y: Math.sin(angle) * rPent,
      angle,
    });
  }

  const pentPoints = pentagonVertices
    .map((v) => `${v.x.toFixed(2)},${v.y.toFixed(2)}`)
    .join(' ');

  const outerPatches = pentagonVertices.map((v, k) => {
    const a = v.angle;
    const tipX = Math.cos(a) * rSeam;
    const tipY = Math.sin(a) * rSeam;
    const leftShAngle = a - 0.31;
    const rightShAngle = a + 0.31;
    const leftRimAngle = a - 0.24;
    const rightRimAngle = a + 0.24;

    const lShX = Math.cos(leftShAngle) * rShoulder;
    const lShY = Math.sin(leftShAngle) * rShoulder;
    const rShX = Math.cos(rightShAngle) * rShoulder;
    const rShY = Math.sin(rightShAngle) * rShoulder;

    const lRimX = Math.cos(leftRimAngle) * rRim;
    const lRimY = Math.sin(leftRimAngle) * rRim;
    const rRimX = Math.cos(rightRimAngle) * rRim;
    const rRimY = Math.sin(rightRimAngle) * rRim;

    const d = [
      `M ${tipX.toFixed(2)} ${tipY.toFixed(2)}`,
      `L ${lShX.toFixed(2)} ${lShY.toFixed(2)}`,
      `L ${lRimX.toFixed(2)} ${lRimY.toFixed(2)}`,
      `A ${rRim.toFixed(2)} ${rRim.toFixed(2)} 0 0 1 ${rRimX.toFixed(2)} ${rRimY.toFixed(2)}`,
      `L ${rShX.toFixed(2)} ${rShY.toFixed(2)}`,
      'Z',
    ].join(' ');

    return {
      key: k,
      d,
      tipX,
      tipY,
      lShX,
      lShY,
      rShX,
      rShY,
      vX: v.x,
      vY: v.y,
    };
  });

  // Subtle flat crescent shadow inside the lower-right rim (pure vector, zero clipPath/filter)
  const shadeStartA = -0.35;
  const shadeEndA = 2.45;
  const rInner = radius * 0.985;
  const sx1 = Math.cos(shadeStartA) * rInner;
  const sy1 = Math.sin(shadeStartA) * rInner;
  const sx2 = Math.cos(shadeEndA) * rInner;
  const sy2 = Math.sin(shadeEndA) * rInner;
  const shadeCrescentPath = [
    `M ${sx1.toFixed(2)} ${sy1.toFixed(2)}`,
    `A ${rInner.toFixed(2)} ${rInner.toFixed(2)} 0 0 1 ${sx2.toFixed(2)} ${sy2.toFixed(2)}`,
    `A ${(radius * 1.12).toFixed(2)} ${(radius * 1.12).toFixed(2)} 0 0 0 ${sx1.toFixed(2)} ${sy1.toFixed(2)}`,
    'Z',
  ].join(' ');

  return (
    <g transform={`translate(${cx.toFixed(1)}, ${cy.toFixed(1)})`}>
      {/* Crisp flat vector spotlight rings on dark stadium themes */}
      {palette.ballHaloOuter ? (
        <circle cx={0} cy={0} r={radius + 11} fill={palette.ballHaloOuter} />
      ) : null}
      {palette.ballHaloInner ? (
        <circle cx={0} cy={0} r={radius + 5} fill={palette.ballHaloInner} />
      ) : null}

      {/* Base white leather sphere */}
      <circle cx={0} cy={0} r={radius} fill={palette.ballBase} />

      {/* Subtle flat lower-right spherical shading */}
      <path d={shadeCrescentPath} fill={palette.ballShade} />

      {/* Hexagon panel seam lines connecting outer shoulders */}
      {outerPatches.map((patch, idx) => {
        const next = outerPatches[(idx + 1) % outerPatches.length];
        return (
          <g key={`seam-${patch.key}`}>
            <line
              x1={patch.vX}
              y1={patch.vY}
              x2={patch.tipX}
              y2={patch.tipY}
              stroke={palette.ballSeam}
              strokeWidth={1.15}
            />
            <line
              x1={patch.rShX}
              y1={patch.rShY}
              x2={next.lShX}
              y2={next.lShY}
              stroke={palette.ballSeam}
              strokeWidth={1.05}
            />
          </g>
        );
      })}

      {/* 5 Outer perimeter pentagon patches */}
      {outerPatches.map((patch) => (
        <path
          key={`patch-${patch.key}`}
          d={patch.d}
          fill={palette.ballPanelDark}
          stroke={palette.ballPanelDark}
          strokeWidth={0.4}
        />
      ))}

      {/* Center classic pentagon */}
      <polygon
        points={pentPoints}
        fill={palette.ballPanelDark}
        stroke={palette.ballPanelDark}
        strokeWidth={0.5}
      />

      {/* Crisp outer silhouette ring */}
      <circle
        cx={0}
        cy={0}
        r={radius}
        fill="none"
        stroke={palette.ballOutline}
        strokeWidth={1.8}
      />
    </g>
  );
}

export function SoccerFlyerCanvas({
  data,
  paper,
  themeId,
  hostTier = 'free',
  sheetWidthClass = 'sheet-fit-letter',
  onRegisterSvg,
}: SoccerFlyerCanvasProps) {
  const palette = THEME_PALETTES[themeId];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === themeId) ?? THEME_OPTIONS[0];
  const showFreeWatermark = hostTier !== 'pro' && !activeTheme.isPro;

  const { widthPt, heightPt, marginPt } = paper;
  const innerX = marginPt;
  const innerY = marginPt;
  const innerW = widthPt - marginPt * 2;
  const innerH = heightPt - marginPt * 2;
  const centerX = widthPt / 2;

  const compact = data.showTearOffTabs;
  const tearOffH = compact ? 94 : 0;
  const tearOffGap = compact ? 14 : 0;
  const mainBottomY = innerY + innerH - tearOffH - tearOffGap;
  const mainH = mainBottomY - innerY;

  const taglineText = clampSingleLine(data.tagline, 40);
  const hl1 = data.headlineLine1.trim().toUpperCase();
  const hl2 = data.headlineLine2.trim().toUpperCase();
  const hl3 = data.headlineLine3.trim().toUpperCase();
  const ageBannerText = clampSingleLine(data.ageBanner, 46);
  const descriptionLines = wrapLines(data.description, 46, 2);
  const feeText = clampSingleLine(data.scheduleFee, 64);
  const hasFee = feeText.length > 0;

  const venuePrimaryText = clampSingleLine(data.venuePrimary, 20);
  const venueAddressLines = wrapLines(data.venueAddress, 18, 3);

  const dateLine1 = clampSingleLine(data.datePrimary, 16).toUpperCase();
  const dateLine2 = clampSingleLine(data.dateSecondary, 16).toUpperCase();
  const dateLine3 = clampSingleLine(data.dateYear, 16).toUpperCase();

  const regHeadingText = clampSingleLine(
    data.registrationHeading || 'REGISTRATION',
    24
  ).toUpperCase();
  const websiteText = clampSingleLine(data.website, 36);
  const phoneText = clampSingleLine(data.phone, 24);
  const contactLine =
    websiteText && phoneText
      ? `${websiteText}   |   ${phoneText}`
      : websiteText || phoneText;

  // Vertical layout coordinates
  const taglineY = innerY + mainH * 0.052;
  const hlBaseSize = compact ? (paper.id === 'a4' ? 49 : 51) : paper.id === 'a4' ? 58 : 61;
  const hlLineStep = hlBaseSize * 0.96;
  const hl1Y = innerY + mainH * 0.172;
  const hl2Y = hl1Y + hlLineStep;
  const hl3Y = hl2Y + hlLineStep;

  // Narrower available width for headline lines 1 & 3 when halftone chevrons sweep inward
  const hlMaxOuter = data.showDotAccents ? innerW - 156 : innerW - 24;
  const hlMaxMid = data.showDotAccents ? innerW - 72 : innerW - 24;
  const hl1Size = fitFontSize(hl1, hlMaxOuter, hlBaseSize, 26, 0.65);
  const hl2Size = fitFontSize(hl2, hlMaxMid, hlBaseSize, 26, 0.65);
  const hl3Size = fitFontSize(hl3, hlMaxOuter, hlBaseSize, 26, 0.65);

  const bannerH = compact ? 30 : 35;
  const bannerW = Math.min(innerW - 76, 404);
  const bannerX = centerX - bannerW / 2;
  const bannerY = hl3Y + (compact ? 20 : 28);
  const bannerFontSize = fitFontSize(ageBannerText, bannerW - 28, compact ? 16 : 19, 11, 0.56);

  const descFontSize = compact ? 13 : 15;
  const descLineGap = compact ? 17 : 20;
  const descStartY = bannerY + bannerH + (compact ? 22 : 28);
  const feeY =
    descStartY +
    Math.max(0, descriptionLines.length - 1) * descLineGap +
    (compact ? 19 : 23);
  const feeFontSize = fitFontSize(feeText, innerW - 48, compact ? 11.5 : 13, 9.5, 0.55);

  const ballRadius = compact ? 50 : 60;
  const middleCenterY = innerY + mainH * (hasFee ? 0.695 : 0.678);

  const sideColWidth = innerW / 2 - ballRadius - 18;
  const leftColCenterX = innerX + sideColWidth / 2;
  const rightColCenterX = innerX + innerW - sideColWidth / 2;

  const venuePrimarySize = fitFontSize(
    venuePrimaryText,
    sideColWidth - 8,
    compact ? 21 : 25,
    14,
    0.62
  );
  const venueAddrSize = compact ? 12.5 : 14;
  const venueBlockTotalH =
    venuePrimarySize + (venueAddressLines.length > 0 ? 8 + venueAddressLines.length * (venueAddrSize + 4) : 0);
  const venueStartY = middleCenterY - venueBlockTotalH / 2 + venuePrimarySize * 0.78;

  const dateLines = [dateLine1, dateLine2, dateLine3].filter(Boolean);
  const dateBaseSize = compact ? 19.5 : 23;
  const dateLineGap = compact ? 23 : 27;
  const dateBlockH = Math.max(1, dateLines.length) * dateLineGap - 6;
  const dateStartY = middleCenterY - dateBlockH / 2 + dateBaseSize * 0.72;

  const regHeadingSize = fitFontSize(
    regHeadingText,
    data.showDotAccents ? innerW - 188 : innerW - 40,
    compact ? 21 : 25,
    15,
    0.66
  );
  const regHeadingY = innerY + mainH * 0.905;
  const contactY = regHeadingY + (compact ? 22 : 28);
  const contactFontSize = fitFontSize(
    contactLine,
    data.showDotAccents ? innerW - 156 : innerW - 24,
    compact ? 13 : 15,
    9.5,
    0.55
  );
  const regChevronCenterY = (regHeadingY - regHeadingSize * 0.35 + contactY) / 2;

  // Subtle, collision-free pitch geometry anchored cleanly around copy zones
  const pitchEdgeLeft = palette.isDark ? 0 : innerX;
  const pitchEdgeRight = palette.isDark ? widthPt : innerX + innerW;
  const pitchBoxW = Math.min(innerW * 0.72, 386);
  const pitchBoxLeft = centerX - pitchBoxW / 2;
  const pitchBoxRight = centerX + pitchBoxW / 2;

  // Top penalty area frames the top tagline with generous breathing room above the headline
  const topBoxTopY = palette.isDark ? 0 : innerY;
  const topBoxBottomY = Math.round(taglineY + (compact ? 15 : 19));

  // Halfway line aligns directly behind the solid age banner so it never slices through copy
  const pitchMidY = bannerY + bannerH / 2;
  const lowestUpperTextY = hasFee
    ? feeY + 8
    : descStartY + Math.max(0, descriptionLines.length - 1) * descLineGap + 10;
  const ballSafeTopY = middleCenterY - ballRadius - (palette.ballHaloOuter ? 18 : 10);
  const idealCircleBottomY = Math.min(
    ballSafeTopY,
    Math.max(lowestUpperTextY + 14, (lowestUpperTextY + ballSafeTopY) / 2)
  );
  const centerCircleR = Math.max(66, Math.min(118, idealCircleBottomY - pitchMidY));

  // Bottom penalty area frames the registration block cleanly below the soccer ball
  const bottomBoxTopY = Math.round(regHeadingY - regHeadingSize - (compact ? 10 : 14));
  const bottomBoxBottomY = compact
    ? mainBottomY
    : palette.isDark
      ? heightPt
      : innerY + innerH;
  const bottomArcSpanX = compact ? 42 : 48;
  const bottomArcR = compact ? 52 : 60;

  // Turf stripes (8 alternating horizontal mowed bands for Pro color themes)
  const stripeCount = 8;
  const stripeH = heightPt / stripeCount;

  // Halftone dot chevrons
  const upperDots = data.showDotAccents
    ? buildUpperChevronDots(innerX, widthPt, hl1Y - hlBaseSize * 0.85, hl3Y + 14)
    : [];
  const bottomDots = data.showDotAccents
    ? buildBottomChevronDots(innerX, widthPt, regChevronCenterY, compact)
    : [];

  // Tear-off tabs (6 equal vertical cut strips)
  const tearOffTopY = innerY + innerH - tearOffH;
  const tabCount = 6;
  const tabWidth = innerW / tabCount;
  const shortEventTitle = clampSingleLine(
    [hl1, hl2, hl3].filter(Boolean).join(' ') || 'YOUTH SOCCER',
    22
  );
  const tearOffContactA = clampSingleLine(phoneText || websiteText || 'CALL TO REGISTER', 20);
  const tearOffContactB = phoneText && websiteText ? clampSingleLine(websiteText, 22) : '';

  const aspectClass =
    paper.id === 'a4' ? 'aspect-[595.28/841.89]' : 'aspect-[612/792]';
  const ariaTitle = [hl1, hl2, hl3].filter(Boolean).join(' ') || 'Youth Soccer Flyer';

  return (
    <div
      className={`print-sheet-frame mx-auto shrink-0 overflow-hidden ${aspectClass} ${sheetWidthClass} bg-white shadow-[0_12px_32px_rgba(15,23,42,0.12),0_2px_6px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/8`}
    >
      <svg
        ref={(el) => onRegisterSvg(0, el)}
        xmlns="http://www.w3.org/2000/svg"
        width={widthPt}
        height={heightPt}
        viewBox={`0 0 ${widthPt} ${heightPt}`}
        preserveAspectRatio="xMidYMid meet"
        className="w-full h-auto block"
        role="img"
        aria-label={`${ariaTitle} Printable Vector Flyer`}
      >
        {/* Base Sheet Background */}
        <rect x={0} y={0} width={widthPt} height={heightPt} fill={palette.pageFill} />

        {/* Mowed Turf Alternating Bands (Pro color themes when pitch lines are enabled) */}
        {data.showPitchLines && palette.isDark
          ? Array.from({ length: stripeCount }, (_, idx) =>
              idx % 2 === 1 ? (
                <rect
                  key={`stripe-${idx}`}
                  x={0}
                  y={Math.round(idx * stripeH * 10) / 10}
                  width={widthPt}
                  height={Math.ceil(stripeH) + 0.5}
                  fill={palette.turfStripeFill}
                />
              ) : null
            )
          : null}

        {/* Top-Down Soccer Pitch Vector Markings (recessive background layer) */}
        {data.showPitchLines ? (
          <g fill="none" stroke={palette.pitchLineStroke} strokeWidth={palette.pitchLineWidth}>
            {/* Top Penalty Box (wide open interior for tagline) & Subtle Arc */}
            <path
              d={`M ${pitchBoxLeft.toFixed(1)} ${topBoxTopY.toFixed(1)} L ${pitchBoxLeft.toFixed(1)} ${topBoxBottomY.toFixed(1)} L ${pitchBoxRight.toFixed(1)} ${topBoxBottomY.toFixed(1)} L ${pitchBoxRight.toFixed(1)} ${topBoxTopY.toFixed(1)}`}
            />
            <path
              d={`M ${(centerX - 38).toFixed(1)} ${topBoxBottomY.toFixed(1)} A 62 62 0 0 0 ${(centerX + 38).toFixed(1)} ${topBoxBottomY.toFixed(1)}`}
            />

            {/* Halfway Line (masked behind solid age banner) & Spacious Center Circle */}
            <line
              x1={pitchEdgeLeft}
              y1={pitchMidY}
              x2={pitchEdgeRight}
              y2={pitchMidY}
            />
            <circle cx={centerX} cy={pitchMidY} r={centerCircleR} />

            {/* Bottom Penalty Box (wide open interior for registration block) & Subtle Arc */}
            <path
              d={`M ${pitchBoxLeft.toFixed(1)} ${bottomBoxBottomY.toFixed(1)} L ${pitchBoxLeft.toFixed(1)} ${bottomBoxTopY.toFixed(1)} L ${pitchBoxRight.toFixed(1)} ${bottomBoxTopY.toFixed(1)} L ${pitchBoxRight.toFixed(1)} ${bottomBoxBottomY.toFixed(1)}`}
            />
            <path
              d={`M ${(centerX - bottomArcSpanX).toFixed(1)} ${bottomBoxTopY.toFixed(1)} A ${bottomArcR} ${bottomArcR} 0 0 1 ${(centerX + bottomArcSpanX).toFixed(1)} ${bottomBoxTopY.toFixed(1)}`}
            />
          </g>
        ) : null}

        {/* Upper Flanking Halftone Dot Chevrons */}
        {upperDots.length > 0 ? (
          <g fill={palette.dotPrimary}>
            {upperDots.map((dot, idx) => (
              <circle key={`ud-${idx}`} cx={dot.cx} cy={dot.cy} r={dot.r} />
            ))}
          </g>
        ) : null}

        {/* Top Club / League Tagline */}
        {taglineText ? (
          <text
            x={centerX}
            y={taglineY}
            fill={palette.taglineFill}
            fontFamily={FONT_SANS}
            fontSize={compact ? 14 : 16}
            fontWeight={700}
            fontStyle="italic"
            letterSpacing={0.6}
            textAnchor="middle"
            dominantBaseline="alphabetic"
          >
            {taglineText}
          </text>
        ) : null}

        {/* Giant 3-Line Stacked Athletic Headline */}
        {hl1 ? (
          <text
            x={centerX}
            y={hl1Y}
            fill={palette.headlineFill}
            fontFamily={FONT_SANS}
            fontSize={hl1Size}
            fontWeight={700}
            fontStyle="italic"
            letterSpacing={-0.8}
            textAnchor="middle"
            dominantBaseline="alphabetic"
          >
            {hl1}
          </text>
        ) : null}

        {hl2 ? (
          <text
            x={centerX}
            y={hl2Y}
            fill={palette.headlineFill}
            fontFamily={FONT_SANS}
            fontSize={hl2Size}
            fontWeight={700}
            fontStyle="italic"
            letterSpacing={-0.8}
            textAnchor="middle"
            dominantBaseline="alphabetic"
          >
            {hl2}
          </text>
        ) : null}

        {hl3 ? (
          <text
            x={centerX}
            y={hl3Y}
            fill={palette.headlineFill}
            fontFamily={FONT_SANS}
            fontSize={hl3Size}
            fontWeight={700}
            fontStyle="italic"
            letterSpacing={-0.8}
            textAnchor="middle"
            dominantBaseline="alphabetic"
          >
            {hl3}
          </text>
        ) : null}

        {/* Contrasting Eligibility / Age Group Highlight Bar */}
        {ageBannerText ? (
          <g>
            <rect
              x={bannerX}
              y={bannerY}
              width={bannerW}
              height={bannerH}
              fill={palette.bannerFill}
            />
            <text
              x={centerX}
              y={bannerY + bannerH / 2 + bannerFontSize * 0.34}
              fill={palette.bannerText}
              fontFamily={FONT_SANS}
              fontSize={bannerFontSize}
              fontWeight={700}
              fontStyle="italic"
              textAnchor="middle"
              dominantBaseline="alphabetic"
            >
              {ageBannerText}
            </text>
          </g>
        ) : null}

        {/* Promotional Description (1–2 centered italic lines) */}
        {descriptionLines.map((line, idx) => (
          <text
            key={`desc-${idx}`}
            x={centerX}
            y={descStartY + idx * descLineGap}
            fill={palette.bodyText}
            fontFamily={FONT_SANS}
            fontSize={descFontSize}
            fontWeight={700}
            fontStyle="italic"
            textAnchor="middle"
            dominantBaseline="alphabetic"
          >
            {line}
          </text>
        ))}

        {/* Optional Session Hours & Registration Fee Line */}
        {hasFee ? (
          <text
            x={centerX}
            y={feeY}
            fill={palette.feeText}
            fontFamily={FONT_SANS}
            fontSize={feeFontSize}
            fontWeight={700}
            letterSpacing={0.3}
            textAnchor="middle"
            dominantBaseline="alphabetic"
          >
            {feeText}
          </text>
        ) : null}

        {/* Middle 3-Column Feature Zone: Venue | Geometric Soccer Ball | Event Dates */}
        {/* Left Column: Venue / Address */}
        <g>
          {venuePrimaryText ? (
            <text
              x={leftColCenterX}
              y={venueStartY}
              fill={palette.detailPrimary}
              fontFamily={FONT_SANS}
              fontSize={venuePrimarySize}
              fontWeight={700}
              textAnchor="middle"
              dominantBaseline="alphabetic"
            >
              {venuePrimaryText}
            </text>
          ) : null}
          {venueAddressLines.map((line, idx) => (
            <text
              key={`addr-${idx}`}
              x={leftColCenterX}
              y={venueStartY + (venuePrimaryText ? 20 : 0) + idx * (venueAddrSize + 4)}
              fill={palette.detailSecondary}
              fontFamily={FONT_SANS}
              fontSize={venueAddrSize}
              fontWeight={700}
              fontStyle="italic"
              textAnchor="middle"
              dominantBaseline="alphabetic"
            >
              {line}
            </text>
          ))}
        </g>

        {/* Centerpiece: Pure-Vector Geometric Soccer Ball */}
        {renderSoccerBall(centerX, middleCenterY, ballRadius, palette)}

        {/* Right Column: Stacked Event Dates */}
        <g>
          {dateLines.map((line, idx) => {
            const lineSize = fitFontSize(line, sideColWidth - 6, dateBaseSize, 13, 0.64);
            return (
              <text
                key={`date-${idx}`}
                x={rightColCenterX}
                y={dateStartY + idx * dateLineGap}
                fill={palette.detailPrimary}
                fontFamily={FONT_SANS}
                fontSize={lineSize}
                fontWeight={700}
                textAnchor="middle"
                dominantBaseline="alphabetic"
              >
                {line}
              </text>
            );
          })}
        </g>

        {/* Bottom Registration Dot Chevrons */}
        {bottomDots.length > 0 ? (
          <g fill={palette.dotAccent}>
            {bottomDots.map((dot, idx) => (
              <circle key={`bd-${idx}`} cx={dot.cx} cy={dot.cy} r={dot.r} />
            ))}
          </g>
        ) : null}

        {/* Bottom Registration Heading & Contact Bar */}
        <text
          x={centerX}
          y={regHeadingY}
          fill={palette.headlineFill}
          fontFamily={FONT_SANS}
          fontSize={regHeadingSize}
          fontWeight={700}
          fontStyle="italic"
          letterSpacing={0.5}
          textAnchor="middle"
          dominantBaseline="alphabetic"
        >
          {regHeadingText}
        </text>

        {contactLine ? (
          <text
            x={centerX}
            y={contactY}
            fill={palette.detailPrimary}
            fontFamily={FONT_SANS}
            fontSize={contactFontSize}
            fontWeight={700}
            fontStyle="italic"
            textAnchor="middle"
            dominantBaseline="alphabetic"
          >
            {contactLine}
          </text>
        ) : null}

        {/* Optional Printable Tear-Off Contact Tabs */}
        {data.showTearOffTabs ? (
          <g>
            {/* Subtle Cut Guide Caption */}
            <text
              x={innerX + innerW}
              y={tearOffTopY - 4}
              fill={palette.tearOffHint}
              fontFamily={FONT_SANS}
              fontSize={7.5}
              fontWeight={700}
              letterSpacing={0.6}
              textAnchor="end"
              dominantBaseline="alphabetic"
            >
              CUT ALONG DASHED LINES
            </text>

            {/* Horizontal Top Cut Line */}
            <line
              x1={innerX}
              y1={tearOffTopY}
              x2={innerX + innerW}
              y2={tearOffTopY}
              stroke={palette.tearOffStroke}
              strokeWidth={1}
              strokeDasharray="5 4"
            />

            {/* Vertical Cut Dividers & Rotated Contact Slips */}
            {Array.from({ length: tabCount }, (_, idx) => {
              const tabX = innerX + idx * tabWidth;
              const tabCenterX = tabX + tabWidth / 2;
              const tabCenterY = tearOffTopY + tearOffH / 2;

              return (
                <g key={`tab-${idx}`}>
                  {idx > 0 ? (
                    <line
                      x1={tabX}
                      y1={tearOffTopY}
                      x2={tabX}
                      y2={innerY + innerH}
                      stroke={palette.tearOffStroke}
                      strokeWidth={0.9}
                      strokeDasharray="4 4"
                    />
                  ) : null}

                  <g
                    transform={`translate(${tabCenterX.toFixed(1)}, ${tabCenterY.toFixed(1)}) rotate(-90)`}
                  >
                    <text
                      x={0}
                      y={tearOffContactB ? -9 : -4}
                      fill={palette.tearOffPrimary}
                      fontFamily={FONT_SANS}
                      fontSize={8}
                      fontWeight={700}
                      textAnchor="middle"
                      dominantBaseline="alphabetic"
                    >
                      {shortEventTitle}
                    </text>
                    <text
                      x={0}
                      y={tearOffContactB ? 3 : 8}
                      fill={palette.tearOffSecondary}
                      fontFamily={FONT_SANS}
                      fontSize={8}
                      fontWeight={700}
                      textAnchor="middle"
                      dominantBaseline="alphabetic"
                    >
                      {tearOffContactA}
                    </text>
                    {tearOffContactB ? (
                      <text
                        x={0}
                        y={14}
                        fill={palette.tearOffSecondary}
                        fontFamily={FONT_SANS}
                        fontSize={7}
                        fontWeight={400}
                        textAnchor="middle"
                        dominantBaseline="alphabetic"
                      >
                        {tearOffContactB}
                      </text>
                    ) : null}
                  </g>
                </g>
              );
            })}
          </g>
        ) : null}

        {/* Conditional Free-Tier Centered Footer Watermark (Ink Saver Free Theme Only) */}
        {showFreeWatermark ? (
          <text
            x={centerX}
            y={heightPt - 15}
            fill="#8C95A1"
            fontFamily={FONT_SANS}
            fontSize={8}
            fontWeight={400}
            letterSpacing={0.4}
            textAnchor="middle"
            dominantBaseline="alphabetic"
          >
            PrintReadyTool.com
          </text>
        ) : null}
      </svg>
    </div>
  );
}
