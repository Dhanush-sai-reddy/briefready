import { useEffect, useRef, useState } from "react";
import { TOUR_STEPS } from "../tour";

interface Rect {
  top: number;
  left: number;
  width: number;
  height: number;
}

const SCREEN_GAP = 12;
// Card sits 16px from the viewport bottom (bottom-4) and the spotlight draws
// 4px of padding around its measured rect, so keep enough clearance above it.
const CARD_GAP = 24;

/** Visible part of the target not covered by the tour card, clamped to the viewport. */
function measureSpotlight(selector: string, cardHeight: number, cardAtTop: boolean): Rect | null {
  const el = document.querySelector(selector);
  if (!(el instanceof HTMLElement)) return null;
  const r = el.getBoundingClientRect();
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const topLimit = cardAtTop ? 16 + cardHeight + CARD_GAP : SCREEN_GAP;
  const bottomLimit = cardAtTop
    ? vh - SCREEN_GAP
    : Math.max(SCREEN_GAP + 24, vh - cardHeight - CARD_GAP);
  const top = Math.max(topLimit, r.top);
  const bottom = Math.min(r.bottom, bottomLimit);
  const left = Math.max(SCREEN_GAP, r.left);
  const right = Math.min(vw - SCREEN_GAP, r.right);
  if (right <= left || bottom <= top) return null;
  return { top, left, width: right - left, height: bottom - top };
}

/**
 * P1-A3: a lightweight 60-second guided tour over the real UI. `?tour=1`
 * opens it automatically; the spotlight and card move with the target on
 * resize/scroll, and Esc / Skip closes it.
 */
export function Tour({
  onClose,
  onTab,
  layoutKey,
}: {
  onClose: () => void;
  onTab: (tab: "tree" | "list" | "spec") => void;
  /** Changes when the underlying layout changes (brief loaded, tab switched). */
  layoutKey: string;
}) {
  const [index, setIndex] = useState(0);
  const [rect, setRect] = useState<Rect | null>(null);
  const [cardAtTop, setCardAtTop] = useState(false);
  const cardAtTopRef = useRef(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const step = TOUR_STEPS[index];
  const last = index === TOUR_STEPS.length - 1;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    if (step.tab) onTab(step.tab);
    // Only react to step changes; layoutKey handles the post-tab render measure.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  useEffect(() => {
    cardRef.current?.focus({ preventScroll: true });
  }, [index]);

  useEffect(() => {
    const cardHeight = cardRef.current?.offsetHeight ?? 0;
    const vh = window.innerHeight;
    const target = document.querySelector(step.selector);
    if (target instanceof HTMLElement) {
      const place = (topCard: boolean, scroll: boolean) => {
        cardAtTopRef.current = topCard;
        setCardAtTop(topCard);
        if (!scroll) return;
        const r = target.getBoundingClientRect();
        const topLimit = topCard ? 16 + cardHeight + CARD_GAP : SCREEN_GAP;
        const bottomLimit = topCard
          ? vh - SCREEN_GAP
          : Math.max(SCREEN_GAP + 24, vh - cardHeight - CARD_GAP);
        const available = Math.max(24, bottomLimit - topLimit);
        const desiredTop =
          r.height <= available
            ? topLimit + Math.max(0, Math.round((available - r.height) / 2))
            : topLimit;
        const delta = r.top - desiredTop;
        if (Math.abs(delta) > 1) {
          window.scrollTo({ top: Math.max(0, window.scrollY + delta), behavior: "auto" });
        }
      };
      // Prefer the card at the bottom; if the target still starts inside or
      // below the card area (typically near the end of the page, where the
      // page cannot scroll further), move the card to the top instead.
      place(false, true);
      const bottomLimit = Math.max(SCREEN_GAP + 24, vh - cardHeight - CARD_GAP);
      if (target.getBoundingClientRect().top >= bottomLimit) {
        place(true, true);
        if (target.getBoundingClientRect().bottom > vh - SCREEN_GAP) {
          place(false, false);
        }
      }
    } else {
      cardAtTopRef.current = false;
      setCardAtTop(false);
    }
    const measure = () => {
      setRect(
        measureSpotlight(step.selector, cardRef.current?.offsetHeight ?? 0, cardAtTopRef.current),
      );
    };
    const raf = requestAnimationFrame(measure);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
    };
  }, [index, layoutKey, step.selector]);

  const next = () => {
    if (last) onClose();
    else setIndex((i) => Math.min(TOUR_STEPS.length - 1, i + 1));
  };

  return (
    <div
      data-tour-overlay="true"
      role="dialog"
      aria-label="Guided tour"
      aria-modal="false"
      className="pointer-events-none fixed inset-0 z-50"
    >
      {rect ? (
        <div
          data-tour-spotlight={step.id}
          className="pointer-events-none fixed rounded-[3px] border-2 border-sky-500 transition-all duration-150"
          style={{
            top: Math.max(0, rect.top - 4),
            left: Math.max(0, rect.left - 4),
            width: rect.width + 8,
            height: rect.height + 8,
            boxShadow: "0 0 0 9999px rgba(28,25,23,0.55)",
          }}
        />
      ) : (
        <div className="pointer-events-none fixed inset-0 bg-stone-900/55" />
      )}
      <div
        ref={cardRef}
        tabIndex={-1}
        className={`pointer-events-auto fixed ${cardAtTop ? "top-4" : "bottom-4"} left-1/2 z-50 w-[calc(100%-1.5rem)] max-w-xl -translate-x-1/2 rounded-[3px] border-2 border-stone-900 bg-[#FAF6EF] p-4 shadow-xl focus:outline-none`}
      >
        <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-stone-600">
          Step {index + 1} of {TOUR_STEPS.length} · guided tour
        </p>
        <h2 className="mt-1 font-serif text-xl text-stone-900">{step.title}</h2>
        <p className="mt-1 text-sm leading-relaxed text-stone-700">{step.body}</p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {index > 0 && (
            <button
              type="button"
              onClick={() => setIndex((i) => Math.max(0, i - 1))}
              className="rounded-[3px] border border-stone-400 px-3 py-1 text-sm text-stone-700 hover:bg-white"
            >
              Back
            </button>
          )}
          <button
            type="button"
            onClick={next}
            className="rounded-[3px] bg-stone-900 px-4 py-1 text-sm font-medium text-white hover:bg-stone-800"
          >
            {last ? "Done" : "Next"}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="ml-auto rounded-[3px] border border-transparent px-2 py-1 text-xs text-stone-600 underline hover:text-stone-800"
          >
            Skip tour (Esc)
          </button>
        </div>
      </div>
    </div>
  );
}
