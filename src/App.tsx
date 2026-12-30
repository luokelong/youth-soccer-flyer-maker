import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Download, Loader2, Lock } from 'lucide-react';
import { WorkspaceLayout } from './components/WorkspaceLayout';
import {
  SoccerFlyerCanvas,
  THEME_OPTIONS,
  type SoccerFlyerData,
} from './components/SoccerFlyerCanvas';
import type { HostContext, HostTier, PaperSize, ThemeId, ToastNotice } from './types/print';
import {
  DEFAULT_HOST_CONTEXT,
  EXPORT_FALLBACK_TIMEOUT_MS,
  PAPER_CONFIGS,
  createExportRequestId,
  exportSvgStream,
  formatBytes,
  hasReceivedHostInit,
  isStandaloneWindow,
  subscribeExportComplete,
  subscribeHostInit,
} from './utils/printBridge';
import { buildStorageKey, usePersistedFormState } from './utils/formStorage';

interface FlyerFormState extends SoccerFlyerData, Record<string, unknown> {
  paperSize: PaperSize;
  themeId: ThemeId;
}

type EventPresetId = 'camp' | 'tryouts' | 'clinic' | 'league';

interface EventPreset {
  id: EventPresetId;
  label: string;
  copy: Omit<SoccerFlyerData, 'showPitchLines' | 'showDotAccents' | 'showTearOffTabs'>;
}

const TOOL_SLUG = 'youth-soccer-flyer-maker';
const TOOL_TITLE = 'Youth Soccer Flyer Maker';
const TOOL_SUBTITLE = 'Customize event copy, dates, venue, tear-offs & themes';

const FORM_STORAGE_KEY = buildStorageKey(TOOL_SLUG, 1);
const SHEET_PAGE_COUNT = 1;

const EVENT_PRESETS: EventPreset[] = [
  {
    id: 'camp',
    label: 'Camp',
    copy: {
      tagline: 'Active Spirit',
      headlineLine1: 'YOUTH',
      headlineLine2: 'SOCCER',
      headlineLine3: 'CAMP',
      ageBanner: 'Open to kids ages 8–15',
      description:
        'Now is the time to sign up for soccer training with top coaches in the league',
      scheduleFee: '9:00 AM – 12:30 PM  ·  $85 Registration (Jersey Included)',
      venuePrimary: '123',
      venueAddress: 'Oakridge Park, Austin, TX 78704',
      datePrimary: '24–29',
      dateSecondary: 'MARCH,',
      dateYear: '2029',
      registrationHeading: 'REGISTRATION',
      website: 'www.oakridgeyouthfc.org',
      phone: '(555) 234-8910',
    },
  },
  {
    id: 'tryouts',
    label: 'Tryouts',
    copy: {
      tagline: 'Northside United FC',
      headlineLine1: 'SELECT',
      headlineLine2: 'SOCCER',
      headlineLine3: 'TRYOUTS',
      ageBanner: 'Boys & girls U9 through U16',
      description:
        'Bring cleats, shin guards, and water to compete for our fall travel squads',
      scheduleFee: '5:30 PM Check-In  ·  Free Tryout Evaluation',
      venuePrimary: 'FIELD 4',
      venueAddress: 'Riverside Complex, Portland, OR 97205',
      datePrimary: '12–14',
      dateSecondary: 'MAY,',
      dateYear: '2026',
      registrationHeading: 'REGISTER ONLINE',
      website: 'www.northsideunitedfc.org',
      phone: '(555) 418-2290',
    },
  },
  {
    id: 'clinic',
    label: 'Clinic',
    copy: {
      tagline: 'Pro Touch Academy',
      headlineLine1: 'SKILLS',
      headlineLine2: 'STRIKER',
      headlineLine3: 'CLINIC',
      ageBanner: 'All skill levels ages 7–14',
      description:
        'Focused small-group sessions on ball control, first touch, and finishing',
      scheduleFee: 'Saturday 10:00 AM – 1:00 PM  ·  $45 Per Player',
      venuePrimary: 'TURF B',
      venueAddress: '480 Meadow Ln, Denver, CO 80211',
      datePrimary: '18',
      dateSecondary: 'APRIL,',
      dateYear: '2026',
      registrationHeading: 'RESERVE A SPOT',
      website: 'www.protouchsoccer.org',
      phone: '(555) 802-6415',
    },
  },
  {
    id: 'league',
    label: 'League',
    copy: {
      tagline: 'Community Rec Sports',
      headlineLine1: 'FALL REC',
      headlineLine2: 'SOCCER',
      headlineLine3: 'LEAGUE',
      ageBanner: 'Divisions for ages 6–14',
      description:
        'Weekly Saturday matches, balanced teams, and volunteer parent coaching',
      scheduleFee: '8-Week Season  ·  $75 Early Bird (Includes Uniform)',
      venuePrimary: 'PARK 2',
      venueAddress: '750 Maple Ave, Columbus, OH 43215',
      datePrimary: 'SEP 12',
      dateSecondary: 'THRU',
      dateYear: 'NOV 7',
      registrationHeading: 'SIGN UP TODAY',
      website: 'www.maplerecsoccer.org',
      phone: '(555) 390-7741',
    },
  },
];

const DEFAULT_FORM_STATE: FlyerFormState = {
  ...EVENT_PRESETS[0].copy,
  showPitchLines: true,
  showDotAccents: true,
  showTearOffTabs: false,
  paperSize: 'letter',
  themeId: 'ink-saver',
};

const VALID_THEME_IDS = new Set<ThemeId>(THEME_OPTIONS.map((option) => option.id));

function readString(
  raw: Record<string, unknown>,
  key: keyof FlyerFormState,
  fallback: string,
  maxLen: number
): string {
  const val = raw[key];
  return typeof val === 'string' ? val.slice(0, maxLen) : fallback;
}

function readBoolean(
  raw: Record<string, unknown>,
  key: keyof FlyerFormState,
  fallback: boolean
): boolean {
  const val = raw[key];
  return typeof val === 'boolean' ? val : fallback;
}

function sanitizeFormState(
  raw: Record<string, unknown>,
  defaults: FlyerFormState
): FlyerFormState {
  const paperSize: PaperSize =
    raw.paperSize === 'letter' || raw.paperSize === 'a4'
      ? raw.paperSize
      : defaults.paperSize;
  const themeId: ThemeId =
    typeof raw.themeId === 'string' && VALID_THEME_IDS.has(raw.themeId as ThemeId)
      ? (raw.themeId as ThemeId)
      : defaults.themeId;

  return {
    tagline: readString(raw, 'tagline', defaults.tagline, 40),
    headlineLine1: readString(raw, 'headlineLine1', defaults.headlineLine1, 16),
    headlineLine2: readString(raw, 'headlineLine2', defaults.headlineLine2, 16),
    headlineLine3: readString(raw, 'headlineLine3', defaults.headlineLine3, 16),
    ageBanner: readString(raw, 'ageBanner', defaults.ageBanner, 46),
    description: readString(raw, 'description', defaults.description, 110),
    scheduleFee: readString(raw, 'scheduleFee', defaults.scheduleFee, 68),
    venuePrimary: readString(raw, 'venuePrimary', defaults.venuePrimary, 20),
    venueAddress: readString(raw, 'venueAddress', defaults.venueAddress, 60),
    datePrimary: readString(raw, 'datePrimary', defaults.datePrimary, 16),
    dateSecondary: readString(raw, 'dateSecondary', defaults.dateSecondary, 16),
    dateYear: readString(raw, 'dateYear', defaults.dateYear, 16),
    registrationHeading: readString(
      raw,
      'registrationHeading',
      defaults.registrationHeading,
      24
    ),
    website: readString(raw, 'website', defaults.website, 40),
    phone: readString(raw, 'phone', defaults.phone, 24),
    showPitchLines: readBoolean(raw, 'showPitchLines', defaults.showPitchLines),
    showDotAccents: readBoolean(raw, 'showDotAccents', defaults.showDotAccents),
    showTearOffTabs: readBoolean(raw, 'showTearOffTabs', defaults.showTearOffTabs),
    paperSize,
    themeId,
  };
}

function toSafeFilename(lines: string[]): string {
  const combined = lines
    .map((part) => part.trim())
    .filter(Boolean)
    .join(' ');
  const slug = combined
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return `${slug || TOOL_SLUG}.pdf`;
}

export default function App() {
  const [formState, setFormState] = usePersistedFormState(
    FORM_STORAGE_KEY,
    DEFAULT_FORM_STATE,
    sanitizeFormState
  );
  const { paperSize, themeId } = formState;
  const pageCount = SHEET_PAGE_COUNT;

  const updateFormField = useCallback(
    <K extends keyof FlyerFormState>(field: K, value: FlyerFormState[K]) => {
      setFormState((prev) =>
        prev[field] === value ? prev : { ...prev, [field]: value }
      );
    },
    [setFormState]
  );

  const [hostContext, setHostContext] = useState<HostContext>(DEFAULT_HOST_CONTEXT);
  const showDevTierToggle = useMemo(
    () => import.meta.env.DEV && isStandaloneWindow(),
    []
  );
  const [devTierOverride, setDevTierOverride] = useState<HostTier | null>(null);
  const [toast, setToast] = useState<ToastNotice | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const svgRefs = useRef<(SVGSVGElement | null)[]>([]);
  const toastTimerRef = useRef<number | null>(null);
  const isExportingRef = useRef(false);
  const activeExportRef = useRef<{
    requestId: string;
    filename: string;
    pageCount: number;
    paperLabel: string;
  } | null>(null);
  const exportTimerRef = useRef<number | null>(null);
  const exportRafRef = useRef<number | null>(null);
  const afterPrintCleanupRef = useRef<(() => void) | null>(null);

  const clearExportPending = useCallback(() => {
    if (exportTimerRef.current !== null) {
      window.clearTimeout(exportTimerRef.current);
      exportTimerRef.current = null;
    }
    if (exportRafRef.current !== null) {
      window.cancelAnimationFrame(exportRafRef.current);
      exportRafRef.current = null;
    }
    if (afterPrintCleanupRef.current) {
      afterPrintCleanupRef.current();
      afterPrintCleanupRef.current = null;
    }
  }, []);

  useEffect(() => {
    return subscribeHostInit((incoming) => {
      setHostContext(incoming);
    });
  }, []);

  useEffect(() => {
    svgRefs.current.length = pageCount;
  }, [pageCount]);

  useEffect(() => {
    return () => {
      clearExportPending();
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, [clearExportPending]);

  const showToast = useCallback((notice: Omit<ToastNotice, 'id'>) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), ...notice });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 5500);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const finishExport = useCallback(
    (notice?: Omit<ToastNotice, 'id'>) => {
      clearExportPending();
      activeExportRef.current = null;
      isExportingRef.current = false;
      setIsExporting(false);
      if (notice) {
        showToast(notice);
      }
    },
    [clearExportPending, showToast]
  );

  useEffect(() => {
    return subscribeExportComplete((event) => {
      if (!isExportingRef.current) {
        return;
      }
      const active = activeExportRef.current;
      if (event.requestId && active?.requestId && event.requestId !== active.requestId) {
        return;
      }

      if (event.status === 'error') {
        finishExport({
          tone: 'error',
          title: 'PDF export failed',
          detail:
            event.message ?? 'Unable to generate your vector PDF. Please try again.',
        });
        return;
      }

      if (event.status === 'cancelled') {
        finishExport(
          event.message
            ? {
                tone: 'info',
                title: 'Export cancelled',
                detail: event.message,
              }
            : undefined
        );
        return;
      }

      const pageWord = active?.pageCount === 1 ? 'page' : 'pages';
      finishExport({
        tone: 'success',
        title: 'Vector PDF downloaded',
        detail:
          event.message ??
          (active
            ? `${active.filename} · ${active.pageCount} ${pageWord} · ${active.paperLabel}`
            : 'Your vector PDF is ready.'),
      });
    });
  }, [finishExport]);

  const handleRegisterSvg = useCallback((pageIndex: number, el: SVGSVGElement | null) => {
    svgRefs.current[pageIndex] = el;
  }, []);

  const handleApplyPreset = useCallback(
    (preset: EventPreset) => {
      setFormState((prev) => ({
        ...prev,
        ...preset.copy,
      }));
      showToast({
        tone: 'info',
        title: `${preset.label} preset loaded`,
        detail: 'Updated flyer headline, dates, venue, and registration copy.',
      });
    },
    [setFormState, showToast]
  );

  const handleReset = useCallback(() => {
    setFormState(DEFAULT_FORM_STATE);
    showToast({
      tone: 'info',
      title: 'Workspace reset',
      detail: 'Restored default Youth Soccer Camp copy, US Letter size, and Ink Saver theme.',
    });
  }, [setFormState, showToast]);

  const activePresetId = useMemo<EventPresetId | null>(() => {
    const match = EVENT_PRESETS.find(
      (preset) =>
        preset.copy.headlineLine1 === formState.headlineLine1 &&
        preset.copy.headlineLine2 === formState.headlineLine2 &&
        preset.copy.headlineLine3 === formState.headlineLine3 &&
        preset.copy.tagline === formState.tagline
    );
    return match ? match.id : null;
  }, [
    formState.headlineLine1,
    formState.headlineLine2,
    formState.headlineLine3,
    formState.tagline,
  ]);

  const paper = PAPER_CONFIGS[paperSize];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === themeId) ?? THEME_OPTIONS[0];
  const effectiveTier: HostTier =
    showDevTierToggle && devTierOverride !== null ? devTierOverride : hostContext.tier;
  const showProLock = activeTheme.isPro && effectiveTier === 'free';

  const handleExport = () => {
    if (isExportingRef.current) {
      return;
    }

    const requestId = createExportRequestId();
    const filename = toSafeFilename([
      formState.headlineLine1,
      formState.headlineLine2,
      formState.headlineLine3,
    ]);
    const activePaper = paper;
    const isProTheme = activeTheme.isPro;

    isExportingRef.current = true;
    setIsExporting(true);
    activeExportRef.current = {
      requestId,
      filename,
      pageCount,
      paperLabel: activePaper.shortLabel,
    };

    exportRafRef.current = window.requestAnimationFrame(() => {
      exportRafRef.current = window.requestAnimationFrame(() => {
        exportRafRef.current = null;
        if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
          return;
        }

        let result;
        try {
          const activeRefs = svgRefs.current.slice(0, pageCount);
          result = exportSvgStream(activeRefs, {
            pageSize: activePaper.id,
            widthPt: activePaper.widthPt,
            heightPt: activePaper.heightPt,
            filename,
            isProTheme,
            requestId,
          });
        } catch {
          finishExport({
            tone: 'error',
            title: 'PDF export failed',
            detail: 'Unable to serialize vector sheets for export. Please try again.',
          });
          return;
        }

        if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
          return;
        }

        if (result.pageCount === 0) {
          finishExport({
            tone: 'error',
            title: 'No printable vector sheets found',
            detail: 'Unable to serialize SVG stream from the preview stage.',
          });
          return;
        }

        const sizeLabel = formatBytes(result.totalBytes);
        const proFlag = isProTheme ? 'Pro theme' : 'Free theme';
        const pageWord = result.pageCount === 1 ? 'page' : 'pages';

        const shouldUseDevPdfDownload =
          import.meta.env.DEV &&
          (result.mode === 'standalone' ||
            (result.mode === 'iframe' && !hasReceivedHostInit()));

        if (import.meta.env.DEV && shouldUseDevPdfDownload) {
          void (async () => {
            try {
              const { exportDevVectorPdf } = await import('./utils/devPdfExport');
              const pdfResult = await exportDevVectorPdf(result.payload);
              if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
                return;
              }
              finishExport({
                tone: 'success',
                title: 'Vector PDF downloaded',
                detail: `${pdfResult.filename} · ${pdfResult.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${formatBytes(pdfResult.pdfBytes)}`,
              });
            } catch {
              if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
                return;
              }
              finishExport({
                tone: 'error',
                title: 'PDF export failed',
                detail: 'Unable to compile your vector PDF in dev mode. Please try again.',
              });
            }
          })();
          return;
        }

        if (result.mode === 'standalone') {
          const completeStandalone = () => {
            finishExport({
              tone: 'success',
              title: 'Vector SVG stream generated',
              detail: `${result.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${proFlag} · ${sizeLabel}`,
            });
          };

          const handleAfterPrint = () => {
            completeStandalone();
          };
          window.addEventListener('afterprint', handleAfterPrint, { once: true });
          afterPrintCleanupRef.current = () => {
            window.removeEventListener('afterprint', handleAfterPrint);
          };

          if (typeof window.print === 'function') {
            window.print();
          }

          exportTimerRef.current = window.setTimeout(() => {
            completeStandalone();
          }, 500);
          return;
        }

        const bridgeTitle =
          result.mode === 'iframe'
            ? 'Sent to PrintReady host'
            : result.mode === 'android'
              ? 'Sent to Android print bridge'
              : 'Sent to iOS print bridge';

        exportTimerRef.current = window.setTimeout(() => {
          finishExport({
            tone: 'info',
            title: bridgeTitle,
            detail: `${result.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${sizeLabel}`,
          });
        }, EXPORT_FALLBACK_TIMEOUT_MS);
      });
    });
  };

  const inputBaseClass =
    'w-full min-h-[40px] px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors';

  const headerActions = (
    <>
      <span className="text-xs font-medium text-slate-500 sm:hidden">Paper Size</span>

      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        {showDevTierToggle ? (
          <div
            role="group"
            aria-label="Simulate host tier"
            className="inline-flex items-center gap-0.5 p-1 bg-slate-200/70 sm:bg-slate-100 border border-slate-200/90 sm:border-slate-200/80 rounded-xl shrink-0"
          >
            {(['free', 'pro'] as const).map((tierValue) => {
              const active = effectiveTier === tierValue;
              return (
                <button
                  key={tierValue}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setDevTierOverride(tierValue)}
                  className={`min-h-[28px] sm:min-h-[30px] px-2.5 py-1 rounded-lg text-xs font-medium capitalize transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    active
                      ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tierValue}
                </button>
              );
            })}
          </div>
        ) : null}

        <div
          role="group"
          aria-label="Paper size"
          className="inline-flex items-center gap-0.5 p-1 bg-slate-200/70 sm:bg-slate-100 border border-slate-200/90 sm:border-slate-200/80 rounded-xl shrink-0"
        >
          {(['letter', 'a4'] as PaperSize[]).map((sizeKey) => {
            const cfg = PAPER_CONFIGS[sizeKey];
            const isSelected = paperSize === sizeKey;
            return (
              <button
                key={sizeKey}
                type="button"
                aria-pressed={isSelected}
                onClick={() => updateFormField('paperSize', sizeKey)}
                className={`min-h-[28px] sm:min-h-[30px] px-2.5 sm:px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cfg.shortLabel}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );

  const primaryAction = (
    <button
      type="button"
      onClick={handleExport}
      disabled={isExporting}
      aria-busy={isExporting}
      className="w-full lg:w-auto lg:min-w-[204px] min-h-[42px] lg:min-h-[40px] px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 active:bg-slate-950 disabled:bg-slate-900/75 disabled:text-white/90 disabled:hover:bg-slate-900/75 disabled:cursor-not-allowed shadow-xs transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap touch-manipulation cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
    >
      {isExporting ? (
        <Loader2 className="w-4 h-4 text-slate-200 shrink-0 animate-spin" aria-hidden="true" />
      ) : showProLock ? (
        <Lock className="w-4 h-4 text-slate-300 shrink-0" aria-hidden="true" />
      ) : (
        <Download className="w-4 h-4 text-slate-200 shrink-0" aria-hidden="true" />
      )}
      <span className="truncate">
        {isExporting ? 'Generating PDF...' : 'Download Vector PDF'}
      </span>
    </button>
  );

  const controls = (
    <>
      {/* 1. Event Presets & Headline */}
      <section aria-labelledby="section-headline" className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-headline" className="text-xs font-semibold text-slate-900">
            1. Event Presets &amp; Headline
          </h2>
          <button
            type="button"
            onClick={handleReset}
            className="text-xs font-medium text-slate-400 hover:text-slate-900 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 rounded px-1 py-0.5"
          >
            Reset
          </button>
        </div>

        {/* One-Click Event Presets */}
        <div className="space-y-1.5">
          <span className="text-xs font-medium text-slate-700 block">Quick Event Preset</span>
          <div
            role="group"
            aria-label="Quick event presets"
            className="grid grid-cols-4 gap-1 p-1 bg-slate-100 border border-slate-200/80 rounded-xl"
          >
            {EVENT_PRESETS.map((preset) => {
              const isActive = activePresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => handleApplyPreset(preset)}
                  className={`min-h-[34px] px-2 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    isActive
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/80'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Club / League Tagline */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="flyer-tagline" className="text-xs font-medium text-slate-700">
              Club or League Tagline
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {formState.tagline.length}/40
            </span>
          </div>
          <input
            id="flyer-tagline"
            type="text"
            value={formState.tagline}
            maxLength={40}
            onChange={(e) => updateFormField('tagline', e.target.value)}
            placeholder="Active Spirit"
            className={inputBaseClass}
          />
        </div>

        {/* 3-Line Stacked Athletic Headline */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-700">
              3-Line Main Headline
            </span>
            <span className="text-[11px] text-slate-400 whitespace-nowrap">
              Auto-fits width
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <input
              id="flyer-hl-1"
              aria-label="Headline line 1"
              type="text"
              value={formState.headlineLine1}
              maxLength={16}
              onChange={(e) => updateFormField('headlineLine1', e.target.value)}
              placeholder="YOUTH"
              className={inputBaseClass}
            />
            <input
              id="flyer-hl-2"
              aria-label="Headline line 2"
              type="text"
              value={formState.headlineLine2}
              maxLength={16}
              onChange={(e) => updateFormField('headlineLine2', e.target.value)}
              placeholder="SOCCER"
              className={inputBaseClass}
            />
            <input
              id="flyer-hl-3"
              aria-label="Headline line 3"
              type="text"
              value={formState.headlineLine3}
              maxLength={16}
              onChange={(e) => updateFormField('headlineLine3', e.target.value)}
              placeholder="CAMP"
              className={inputBaseClass}
            />
          </div>
        </div>

        {/* Age Group / Highlight Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="flyer-age-banner" className="text-xs font-medium text-slate-700">
              Age Group Highlight Bar
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {formState.ageBanner.length}/46
            </span>
          </div>
          <input
            id="flyer-age-banner"
            type="text"
            value={formState.ageBanner}
            maxLength={46}
            onChange={(e) => updateFormField('ageBanner', e.target.value)}
            placeholder="Open to kids ages 8–15"
            className={inputBaseClass}
          />
        </div>

        {/* Promotional Description */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="flyer-description" className="text-xs font-medium text-slate-700">
              Event Description
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {formState.description.length}/110
            </span>
          </div>
          <textarea
            id="flyer-description"
            rows={2}
            value={formState.description}
            maxLength={110}
            onChange={(e) => updateFormField('description', e.target.value)}
            placeholder="Now is the time to sign up for soccer training with top coaches in the league"
            className={`${inputBaseClass} resize-none leading-snug`}
          />
        </div>

        {/* Optional Session Hours & Registration Fee */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="flyer-schedule-fee" className="text-xs font-medium text-slate-700">
              Session Hours &amp; Fee <span className="text-slate-400 font-normal">(Optional)</span>
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {formState.scheduleFee.length}/68
            </span>
          </div>
          <input
            id="flyer-schedule-fee"
            type="text"
            value={formState.scheduleFee}
            maxLength={68}
            onChange={(e) => updateFormField('scheduleFee', e.target.value)}
            placeholder="Leave blank to hide (e.g., 9:00 AM – 12:30 PM · $85)"
            className={inputBaseClass}
          />
        </div>
      </section>

      <div className="border-t border-slate-100" />

      {/* 2. Dates, Venue & Registration */}
      <section aria-labelledby="section-logistics" className="space-y-3.5">
        <h2 id="section-logistics" className="text-xs font-semibold text-slate-900">
          2. Dates, Venue &amp; Registration
        </h2>

        {/* Stacked Dates */}
        <div className="space-y-1.5">
          <span className="text-xs font-medium text-slate-700 block">
            Event Dates (Right Column)
          </span>
          <div className="grid grid-cols-3 gap-2">
            <input
              id="flyer-date-1"
              aria-label="Date line 1"
              type="text"
              value={formState.datePrimary}
              maxLength={16}
              onChange={(e) => updateFormField('datePrimary', e.target.value)}
              placeholder="24–29"
              className={inputBaseClass}
            />
            <input
              id="flyer-date-2"
              aria-label="Date line 2"
              type="text"
              value={formState.dateSecondary}
              maxLength={16}
              onChange={(e) => updateFormField('dateSecondary', e.target.value)}
              placeholder="MARCH,"
              className={inputBaseClass}
            />
            <input
              id="flyer-date-3"
              aria-label="Date year or line 3"
              type="text"
              value={formState.dateYear}
              maxLength={16}
              onChange={(e) => updateFormField('dateYear', e.target.value)}
              placeholder="2029"
              className={inputBaseClass}
            />
          </div>
        </div>

        {/* Venue / Address */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <div className="space-y-1.5">
            <label htmlFor="flyer-venue-primary" className="text-xs font-medium text-slate-700 block">
              Field / No.
            </label>
            <input
              id="flyer-venue-primary"
              type="text"
              value={formState.venuePrimary}
              maxLength={20}
              onChange={(e) => updateFormField('venuePrimary', e.target.value)}
              placeholder="123"
              className={inputBaseClass}
            />
          </div>
          <div className="sm:col-span-2 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="flyer-venue-address" className="text-xs font-medium text-slate-700">
                Park / Street Address
              </label>
              <span className="text-[11px] text-slate-400 font-mono font-tabular">
                {formState.venueAddress.length}/60
              </span>
            </div>
            <input
              id="flyer-venue-address"
              type="text"
              value={formState.venueAddress}
              maxLength={60}
              onChange={(e) => updateFormField('venueAddress', e.target.value)}
              placeholder="Oakridge Park, Austin, TX 78704"
              className={inputBaseClass}
            />
          </div>
        </div>

        {/* Registration Heading */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="flyer-reg-heading" className="text-xs font-medium text-slate-700">
              Registration Heading
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {formState.registrationHeading.length}/24
            </span>
          </div>
          <input
            id="flyer-reg-heading"
            type="text"
            value={formState.registrationHeading}
            maxLength={24}
            onChange={(e) => updateFormField('registrationHeading', e.target.value)}
            placeholder="REGISTRATION"
            className={inputBaseClass}
          />
        </div>

        {/* Website & Phone */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <div className="space-y-1.5">
            <label htmlFor="flyer-website" className="text-xs font-medium text-slate-700 block">
              Website or Email
            </label>
            <input
              id="flyer-website"
              type="text"
              value={formState.website}
              maxLength={40}
              onChange={(e) => updateFormField('website', e.target.value)}
              placeholder="www.oakridgeyouthfc.org"
              className={inputBaseClass}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="flyer-phone" className="text-xs font-medium text-slate-700 block">
              Phone Number
            </label>
            <input
              id="flyer-phone"
              type="text"
              value={formState.phone}
              maxLength={24}
              onChange={(e) => updateFormField('phone', e.target.value)}
              placeholder="(555) 234-8910"
              className={inputBaseClass}
            />
          </div>
        </div>
      </section>

      <div className="border-t border-slate-100" />

      {/* 3. Graphic & Layout Options */}
      <section aria-labelledby="section-options" className="space-y-3">
        <h2 id="section-options" className="text-xs font-semibold text-slate-900">
          3. Graphic &amp; Layout Options
        </h2>

        <div className="space-y-2">
          {[
            {
              field: 'showPitchLines' as const,
              label: 'Pitch Lines & Turf Stripes',
              hint: 'Overhead field markings and mowed bands',
              checked: formState.showPitchLines,
            },
            {
              field: 'showDotAccents' as const,
              label: 'Halftone Dot Chevrons',
              hint: 'Side headline brackets and registration arrows',
              checked: formState.showDotAccents,
            },
            {
              field: 'showTearOffTabs' as const,
              label: 'Tear-Off Contact Tabs',
              hint: 'Six cut-along contact slips at bottom edge',
              checked: formState.showTearOffTabs,
            },
          ].map((item) => (
            <button
              key={item.field}
              type="button"
              role="switch"
              aria-checked={item.checked}
              onClick={() => updateFormField(item.field, !item.checked)}
              className="w-full min-h-[44px] px-3 py-2.5 rounded-xl border border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70 transition-colors flex items-center justify-between gap-3 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900"
            >
              <div className="min-w-0">
                <span className="text-xs font-semibold text-slate-900 block leading-snug">
                  {item.label}
                </span>
                <span className="text-[11px] text-slate-500 block leading-snug mt-0.5">
                  {item.hint}
                </span>
              </div>
              <span
                aria-hidden="true"
                className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                  item.checked ? 'bg-slate-900' : 'bg-slate-200'
                }`}
              >
                <span
                  className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform ${
                    item.checked ? 'translate-x-[18px]' : 'translate-x-[3px]'
                  }`}
                />
              </span>
            </button>
          ))}
        </div>
      </section>

      <div className="border-t border-slate-100" />

      {/* 4. Print Themes */}
      <section aria-labelledby="section-theme" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-theme" className="text-xs font-semibold text-slate-900">
            4. Print Themes
          </h2>
          <span className="text-[11px] text-slate-500 whitespace-nowrap">
            Live preview
          </span>
        </div>

        <div role="radiogroup" aria-label="Print theme" className="space-y-2.5">
          {THEME_OPTIONS.map((option) => {
            const isSelected = themeId === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => updateFormField('themeId', option.id)}
                className={`w-full p-3 rounded-xl border-2 text-left transition-colors flex items-center gap-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'border-slate-900 bg-slate-50/90 shadow-[0_1px_2px_rgba(15,23,42,0.06)]'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                }`}
              >
                <div
                  className="w-10 h-10 rounded-lg border border-slate-200 bg-white flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  <div className="flex items-center gap-1">
                    {option.swatchClasses.map((bgClass, idx) => (
                      <span
                        key={idx}
                        className={`w-2 h-5 rounded-xs border border-slate-900/10 block ${bgClass}`}
                      />
                    ))}
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold text-slate-900 whitespace-nowrap">
                      {option.name}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span
                      className={`text-[11px] font-medium whitespace-nowrap ${
                        option.isPro ? 'text-slate-700' : 'text-slate-500'
                      }`}
                    >
                      {option.isPro ? 'Pro' : 'Free'}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500 leading-snug">
                    {option.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </>
  );

  const proNotice = showProLock ? (
    <div className="bg-amber-50/90 border-b border-amber-200/90 px-4 sm:px-6 py-2 flex items-center gap-2 text-xs text-amber-950">
      <Lock className="w-3.5 h-3.5 text-amber-700 shrink-0" aria-hidden="true" />
      <p className="leading-snug min-w-0">
        <span className="font-semibold">Pro Theme</span>
        <span aria-hidden="true" className="mx-1.5 text-amber-400">
          ·
        </span>
        <span>Free to preview, Pro required to download.</span>
      </p>
    </div>
  ) : undefined;

  const printGuide = (
    <section
      aria-labelledby="print-guide-heading"
      className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 text-xs text-slate-600"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-100">
        <h2 id="print-guide-heading" className="text-sm font-semibold text-slate-900">
          Print &amp; Paper Guide
        </h2>
        <span className="text-[11px] text-slate-500 font-tabular">
          Recommended · 28–65 lb (105–176 gsm) matte or semi-gloss stock
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 leading-relaxed">
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            1. Print at 100% / Actual Size
          </strong>
          Disable &ldquo;Fit to Page&rdquo; in your PDF viewer so the 36 pt safe margins, pitch
          lines, and bottom tear-off cut guides stay exact.
        </div>
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            2. Ink-Friendly &amp; Full-Color Ready
          </strong>
          Use <strong>Ink Saver</strong> for economical black-and-white school handouts, or
          heavier matte cardstock for rich <strong>Pitch Turf Green</strong> wall posters.
        </div>
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            3. Bulletin Board Tear-Off Slips
          </strong>
          Enable <strong>Tear-Off Contact Tabs</strong> and snip along the vertical dashed lines
          so parents can grab your registration info on the go.
        </div>
      </div>
    </section>
  );

  return (
    <WorkspaceLayout
      toolTitle={TOOL_TITLE}
      toolSubtitle={TOOL_SUBTITLE}
      paper={paper}
      pageCount={pageCount}
      controls={controls}
      headerActions={headerActions}
      primaryAction={primaryAction}
      proNotice={proNotice}
      printGuide={printGuide}
      toast={toast}
      onDismissToast={dismissToast}
      renderPreview={(sheetWidthClass) => (
        <SoccerFlyerCanvas
          data={formState}
          paper={paper}
          themeId={themeId}
          hostTier={effectiveTier}
          sheetWidthClass={sheetWidthClass}
          onRegisterSvg={handleRegisterSvg}
        />
      )}
    />
  );
}
