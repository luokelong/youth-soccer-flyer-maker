import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Info,
  AlertCircle,
  X,
  ArrowDown,
  ArrowUp,
  FileText,
  Layers,
} from 'lucide-react';
import type { PaperConfig, ToastNotice } from '../types/print';

const ZOOM_OPTIONS = ['fit', 75, 100, 125] as const;
type ZoomOption = (typeof ZOOM_OPTIONS)[number];
type NumericZoom = Exclude<ZoomOption, 'fit'>;

const ZOOM_WIDTH_CLASS: Record<NumericZoom, string> = {
  75: 'w-[612px] max-w-none',
  100: 'w-[816px] max-w-none',
  125: 'w-[1020px] max-w-none',
};

interface WorkspaceLayoutProps {
  toolTitle: string;
  toolSubtitle: string;
  paper: PaperConfig;
  pageCount: number;
  controls: React.ReactNode;
  headerActions: React.ReactNode;
  primaryAction: React.ReactNode;
  proNotice?: React.ReactNode;
  printGuide?: React.ReactNode;
  renderPreview: (sheetWidthClass: string) => React.ReactNode;
  toast: ToastNotice | null;
  onDismissToast: () => void;
}

export function WorkspaceLayout({
  toolTitle,
  toolSubtitle,
  paper,
  pageCount,
  controls,
  headerActions,
  primaryAction,
  proNotice,
  printGuide,
  renderPreview,
  toast,
  onDismissToast,
}: WorkspaceLayoutProps) {
  const [zoomMode, setZoomMode] = useState<ZoomOption>('fit');
  const [mobileNavMode, setMobileNavMode] = useState<'to-preview' | 'return'>('to-preview');
  const headerRef = useRef<HTMLElement | null>(null);
  const previewRef = useRef<HTMLElement | null>(null);
  const lastScrollYRef = useRef<number>(0);
  const scrollAnimRafRef = useRef<number | null>(null);
  const cancelScrollAnimRef = useRef<(() => void) | null>(null);

  const getScrollMetrics = useCallback(() => {
    const viewportH = Math.max(
      window.innerHeight,
      document.documentElement.clientHeight
    );
    const docH = Math.max(
      document.documentElement.scrollHeight,
      document.body?.scrollHeight ?? 0
    );
    const maxScrollY = Math.max(0, Math.floor(docH - viewportH));
    return { viewportH, docH, maxScrollY };
  }, []);

  const cancelActiveScroll = useCallback(() => {
    if (cancelScrollAnimRef.current) {
      cancelScrollAnimRef.current();
      cancelScrollAnimRef.current = null;
    }
    if (scrollAnimRafRef.current !== null) {
      window.cancelAnimationFrame(scrollAnimRafRef.current);
      scrollAnimRafRef.current = null;
    }
  }, []);

  const computeMobileNavMode = useCallback((): 'to-preview' | 'return' => {
    if (typeof window === 'undefined') {
      return 'to-preview';
    }
    const previewEl = previewRef.current;
    if (!previewEl) {
      return 'to-preview';
    }

    const rect = previewEl.getBoundingClientRect();
    const { viewportH, docH } = getScrollMetrics();
    const currentScrollY = window.scrollY;
    const bufferPx = 120;

    const isAtBottom = currentScrollY + viewportH >= docH - 48;
    const isPreviewVisible =
      rect.top < viewportH - bufferPx && rect.bottom > bufferPx;

    if (!isPreviewVisible) {
      return 'to-preview';
    }

    if (isAtBottom) {
      return 'return';
    }

    // If still at the very top of the page (e.g., tall phone where preview barely peeks in),
    // scroll cleanly to the preview area rather than returning to 0.
    return currentScrollY <= 24 ? 'to-preview' : 'return';
  }, [getScrollMetrics]);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    const syncNavMode = () => {
      setMobileNavMode(computeMobileNavMode());
    };

    syncNavMode();
    window.addEventListener('scroll', syncNavMode, { passive: true });
    window.addEventListener('resize', syncNavMode, { passive: true });
    const vv = window.visualViewport;
    vv?.addEventListener('resize', syncNavMode);
    vv?.addEventListener('scroll', syncNavMode);
    return () => {
      window.removeEventListener('scroll', syncNavMode);
      window.removeEventListener('resize', syncNavMode);
      vv?.removeEventListener('resize', syncNavMode);
      vv?.removeEventListener('scroll', syncNavMode);
    };
  }, [computeMobileNavMode, paper.id, pageCount]);

  useEffect(() => {
    return () => {
      cancelActiveScroll();
    };
  }, [cancelActiveScroll]);

  const animateScrollTo = useCallback(
    (getTargetY: () => number) => {
      cancelActiveScroll();

      const prefersReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;

      const resolveClampedTarget = () => {
        const { maxScrollY } = getScrollMetrics();
        return Math.min(maxScrollY, Math.max(0, Math.round(getTargetY())));
      };

      const initialTarget = resolveClampedTarget();
      const startY = window.scrollY;

      if (prefersReducedMotion || Math.abs(initialTarget - startY) < 2) {
        window.scrollTo(0, initialTarget);
        setMobileNavMode(computeMobileNavMode());
        return;
      }

      const durationMs = 280;
      const startTime = performance.now();

      const cleanupListeners = () => {
        window.removeEventListener('touchstart', handleUserInterrupt);
        window.removeEventListener('wheel', handleUserInterrupt);
      };

      const handleUserInterrupt = () => {
        cleanupListeners();
        if (scrollAnimRafRef.current !== null) {
          window.cancelAnimationFrame(scrollAnimRafRef.current);
          scrollAnimRafRef.current = null;
        }
        cancelScrollAnimRef.current = null;
      };

      window.addEventListener('touchstart', handleUserInterrupt, { passive: true });
      window.addEventListener('wheel', handleUserInterrupt, { passive: true });
      cancelScrollAnimRef.current = cleanupListeners;

      const step = (now: number) => {
        const elapsed = now - startTime;
        const t = Math.min(1, elapsed / durationMs);
        // Cubic ease-out
        const eased = 1 - Math.pow(1 - t, 3);
        const liveTarget = resolveClampedTarget();
        const nextY = Math.round(startY + (liveTarget - startY) * eased);

        // Use instant per-frame scrollTo(0, y) + live maxScrollY clamping to avoid
        // iOS Safari's native smooth-scroll overscroll gap and fixed-layer hit-test desync.
        window.scrollTo(0, nextY);

        if (t < 1) {
          scrollAnimRafRef.current = window.requestAnimationFrame(step);
        } else {
          scrollAnimRafRef.current = null;
          cleanupListeners();
          cancelScrollAnimRef.current = null;
          setMobileNavMode(computeMobileNavMode());
        }
      };

      scrollAnimRafRef.current = window.requestAnimationFrame(step);
    },
    [cancelActiveScroll, computeMobileNavMode, getScrollMetrics]
  );

  const handleMobileQuickNav = () => {
    if (typeof window === 'undefined') {
      return;
    }
    const previewEl = previewRef.current;
    if (!previewEl) {
      return;
    }

    const mode = computeMobileNavMode();
    const currentScrollY = window.scrollY;

    if (mode === 'to-preview') {
      const activeEl = document.activeElement;
      if (
        activeEl instanceof HTMLElement &&
        (activeEl.tagName === 'INPUT' ||
          activeEl.tagName === 'TEXTAREA' ||
          activeEl.tagName === 'SELECT')
      ) {
        activeEl.blur();
      }
      lastScrollYRef.current = currentScrollY;
      animateScrollTo(() => {
        const headerEl = headerRef.current;
        const isHeaderSticky =
          headerEl !== null && window.getComputedStyle(headerEl).position === 'sticky';
        const headerOffset = isHeaderSticky ? headerEl.getBoundingClientRect().height : 0;
        return window.scrollY + previewEl.getBoundingClientRect().top - headerOffset;
      });
    } else {
      const savedY = lastScrollYRef.current;
      const targetTop = Math.abs(savedY - currentScrollY) < 40 ? 0 : savedY;
      animateScrollTo(() => targetTop);
    }
  };

  const fitClass = paper.id === 'a4' ? 'sheet-fit-a4' : 'sheet-fit-letter';
  const sheetWidthClass = zoomMode === 'fit' ? fitClass : ZOOM_WIDTH_CLASS[zoomMode];
  const physicalDimensionLabel =
    paper.id === 'a4' ? '210 × 297 mm' : '8.5 × 11 in';

  return (
    <div className="min-h-dvh lg:h-screen lg:overflow-hidden flex flex-col bg-[#EEF2F6] text-slate-900 max-w-full">
      {/* Top Tool Bar (natural flow on mobile/tablet; sticky single row on desktop) */}
      <header
        ref={headerRef}
        className="print-hidden lg:sticky lg:top-0 z-30 bg-white border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-6 sm:py-2.5 shrink-0"
      >
        <div className="flex items-center gap-3 min-w-0 px-4 pt-3.5 pb-3 border-b border-slate-100 sm:p-0 sm:border-b-0">
          <div
            className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <Layers className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h1 className="text-sm sm:text-base font-bold tracking-tight text-slate-900 leading-tight truncate">
              {toolTitle}
            </h1>
            <p className="text-xs text-slate-500 leading-tight mt-0.5 truncate">
              {toolSubtitle}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center justify-between sm:justify-end gap-2 sm:gap-2.5 px-4 py-2 bg-slate-50/75 sm:bg-transparent sm:p-0 w-full sm:w-auto sm:ml-auto shrink-0">
          {headerActions}
          <div className="hidden lg:flex shrink-0">{primaryAction}</div>
        </div>
      </header>

      {/* Main Dual-Zone Workspace */}
      <div className="flex-1 flex flex-col lg:flex-row lg:min-h-0 lg:overflow-hidden">
        {/* Left Controls Sidebar */}
        <aside
          aria-label="Sheet controls"
          className="print-hidden w-full lg:w-[400px] xl:w-[420px] lg:shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-slate-200 lg:h-full lg:overflow-y-auto"
        >
          <div className="p-4 sm:p-5 pb-7 lg:pb-8 space-y-6">{controls}</div>
        </aside>

        {/* Right Preview Stage */}
        <main
          ref={previewRef}
          aria-label="Live vector sheet preview"
          className="flex-1 min-w-0 flex flex-col lg:h-full bg-[#EEF2F6] relative print-stage lg:overflow-hidden"
        >
          {/* Preview Utility Toolbar */}
          <div className="print-hidden bg-white/95 border-b border-slate-200 px-4 sm:px-6 py-2.5 flex items-center justify-between gap-2.5 shrink-0">
            <div className="flex items-center gap-1.5 sm:gap-2 text-xs leading-none text-slate-600 font-tabular min-w-0">
              <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
              <span className="font-semibold text-slate-900 whitespace-nowrap leading-none">
                {paper.shortLabel}
              </span>
              <span aria-hidden="true" className="text-slate-300 hidden sm:inline leading-none">
                ·
              </span>
              <span className="text-slate-500 whitespace-nowrap hidden sm:inline leading-none">
                {physicalDimensionLabel}
              </span>
              <span aria-hidden="true" className="text-slate-300 hidden min-[380px]:inline leading-none">
                ·
              </span>
              <span className="font-mono text-[11px] text-slate-500 whitespace-nowrap hidden min-[380px]:inline leading-none">
                {paper.widthPt} × {paper.heightPt} pt
              </span>
              <span aria-hidden="true" className="text-slate-300 hidden xl:inline leading-none">
                ·
              </span>
              <span className="text-slate-500 whitespace-nowrap hidden xl:inline leading-none">
                {paper.marginPt} pt safe margin
              </span>
            </div>

            {/* Segmented Zoom Controls */}
            <div
              role="group"
              aria-label="Preview zoom controls"
              className="inline-flex items-center gap-0.5 bg-slate-100 p-1 rounded-lg border border-slate-200/80 shrink-0"
            >
              {ZOOM_OPTIONS.map((option) => {
                const isSelected = zoomMode === option;
                return (
                  <button
                    key={String(option)}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setZoomMode(option)}
                    className={`px-2 sm:px-2.5 py-1 rounded-md text-xs font-medium font-tabular whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                      isSelected
                        ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {option === 'fit' ? 'Fit' : `${option}%`}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Conditional Free-Tier Pro Theme Preview Notice */}
          {proNotice ? <div className="print-hidden shrink-0">{proNotice}</div> : null}

          {/* Scrollable Paper Sheet Viewport */}
          <div className="flex-1 min-w-0 overflow-x-auto lg:overflow-auto px-3 pt-5 pb-[calc(5.5rem+env(safe-area-inset-bottom))] sm:px-8 sm:pt-7 lg:px-10 lg:py-8 print-stage">
            <div className="w-full min-w-0 flex flex-col items-center gap-6 print-sheet-stack">
              {renderPreview(sheetWidthClass)}
            </div>

            {printGuide ? (
              <div className="print-hidden mt-8 w-full max-w-3xl mx-auto">
                {printGuide}
              </div>
            ) : null}
          </div>
        </main>
      </div>

      {/* Non-blocking Inline Toast */}
      {toast ? (
        <div
          role="status"
          aria-live="polite"
          className="print-hidden fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] lg:bottom-5 right-4 z-50 w-[calc(100%-2rem)] max-w-sm bg-white border border-slate-200 rounded-xl shadow-[0_10px_28px_rgba(15,23,42,0.14)] px-4 py-3 flex items-start gap-3"
        >
          <div className="mt-0.5 shrink-0">
            {toast.tone === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600" aria-hidden="true" />
            ) : toast.tone === 'error' ? (
              <AlertCircle className="w-4 h-4 text-red-600" aria-hidden="true" />
            ) : (
              <Info className="w-4 h-4 text-slate-700" aria-hidden="true" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-slate-900 leading-snug">{toast.title}</p>
            <p className="mt-0.5 text-xs text-slate-600 leading-relaxed font-tabular">
              {toast.detail}
            </p>
          </div>
          <button
            type="button"
            onClick={onDismissToast}
            aria-label="Dismiss notification"
            className="shrink-0 p-1 -mr-1 -mt-0.5 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      ) : null}

      {/* Mobile Fixed Bottom Action Bar (Quick Preview/Edit + Primary Export CTA) */}
      <div
        role="region"
        aria-label="Mobile quick actions"
        className="lg:hidden print-hidden fixed inset-x-0 bottom-0 z-40 bg-white/95 backdrop-blur-xs border-t border-slate-200 shadow-[0_-4px_16px_rgba(15,23,42,0.08)] px-4 pt-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))]"
      >
        <div className="flex items-center gap-2.5 max-w-2xl mx-auto">
          <div className="flex-1 min-w-0">{primaryAction}</div>

          <button
            type="button"
            onClick={handleMobileQuickNav}
            aria-label={
              mobileNavMode === 'to-preview'
                ? 'Scroll to preview area'
                : 'Return to previous scroll position'
            }
            className="w-[100px] min-h-[42px] px-2.5 rounded-xl bg-white text-slate-900 border-[1.5px] border-slate-900 shadow-xs inline-flex items-center justify-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0 hover:bg-slate-50 active:bg-slate-100 transition-colors touch-manipulation cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
          >
            {mobileNavMode === 'to-preview' ? (
              <>
                <ArrowDown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Preview</span>
              </>
            ) : (
              <>
                <ArrowUp className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Edit</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
