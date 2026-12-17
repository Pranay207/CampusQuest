import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { createPortal } from 'react-dom';
import RetroButton from './RetroButton';
import RetroCard from './RetroCard';

export interface DialogueChoice {
  label: string;
  onSelect: () => void;
}

export interface DialogueQuickAction {
  label: string;
  href: string;
}

export interface DialogueBoxProps {
  speakerName: string;
  portraitUrl?: string;
  lines: readonly string[];
  choices?: readonly DialogueChoice[];
  quickActions?: readonly DialogueQuickAction[];
  onClose: () => void;
  /** Milliseconds per grapheme. Zero reveals text immediately. */
  typingDelay?: number;
}

const MOTION_QUERY = '(prefers-reduced-motion: reduce)';
const FOCUSABLE = 'button:not(:disabled), a[href], [tabindex="0"]';

function subscribeToMotion(change: () => void) {
  const query = window.matchMedia?.(MOTION_QUERY);
  query?.addEventListener('change', change);
  return () => query?.removeEventListener('change', change);
}

function getReducedMotion() {
  return typeof window !== 'undefined' && Boolean(window.matchMedia?.(MOTION_QUERY).matches);
}

function getGraphemes(text: string) {
  if (typeof Intl.Segmenter === 'function') {
    return Array.from(
      new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text),
      (part) => part.segment,
    );
  }
  return Array.from(text);
}

/** A new speaker or script starts a new conversation; ordinary parent renders do not. */
export default function DialogueBox(props: DialogueBoxProps) {
  const conversation = JSON.stringify([props.speakerName, props.portraitUrl, props.lines]);
  return <DialogueSession key={conversation} {...props} />;
}

function DialogueSession({
  speakerName,
  portraitUrl,
  lines,
  choices = [],
  quickActions = [],
  onClose,
  typingDelay = 28,
}: DialogueBoxProps) {
  const dialog = useRef<HTMLElement>(null);
  const titleId = useId();
  const spokenLineId = useId();
  const [lineIndex, setLineIndex] = useState(0);
  const [visibleCount, setVisibleCount] = useState(0);
  const [portraitFailed, setPortraitFailed] = useState(false);
  const reducedMotion = useSyncExternalStore(subscribeToMotion, getReducedMotion, () => false);
  const text = lines[lineIndex] ?? 'Nothing to say right now.';
  const graphemes = useMemo(() => getGraphemes(text), [text]);
  const delay = Number.isFinite(typingDelay) ? Math.min(1_000, Math.max(0, typingDelay)) : 28;
  const isTyping =
    lines.length > 0 && !reducedMotion && delay > 0 && visibleCount < graphemes.length;
  const lastLine = lineIndex >= lines.length - 1;
  const readyForReply = lastLine && !isTyping;
  const displayed = isTyping ? graphemes.slice(0, visibleCount).join('') : text;

  useEffect(() => {
    if (reducedMotion || delay === 0) setVisibleCount(graphemes.length);
  }, [reducedMotion, delay, graphemes.length, lineIndex]);

  useEffect(() => {
    if (!isTyping) return;
    const timer = setTimeout(
      () => setVisibleCount((count) => Math.min(count + 1, graphemes.length)),
      delay,
    );
    return () => clearTimeout(timer);
  }, [isTyping, visibleCount, graphemes.length, delay, lineIndex]);

  useEffect(() => {
    const opener = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.current?.focus({ preventScroll: true });
    return () => {
      document.body.style.overflow = overflow;
      if (opener instanceof HTMLElement && opener.isConnected)
        opener.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    // A focused Reveal button can disappear when the final character arrives.
    if (readyForReply && !dialog.current?.contains(document.activeElement)) {
      dialog.current?.focus({ preventScroll: true });
    }
  }, [readyForReply]);

  const advance = useCallback(() => {
    if (isTyping) {
      setVisibleCount(graphemes.length);
    } else if (!lastLine) {
      setLineIndex((index) => index + 1);
      setVisibleCount(0);
      if (dialog.current) dialog.current.scrollTop = 0;
    } else if (choices.length || quickActions.length) {
      dialog.current?.querySelector<HTMLElement>('[data-dialogue-action]')?.focus();
    } else {
      onClose();
    }
  }, [isTyping, graphemes.length, lastLine, choices.length, quickActions.length, onClose]);

  useEffect(() => {
    const keyDown = (event: KeyboardEvent) => {
      const panel = dialog.current;
      if (!panel) return;
      if (event.key === 'Tab') {
        const targets = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE));
        const first = targets[0];
        const last = targets.at(-1);
        const active = document.activeElement;
        if (!first || !last) {
          event.preventDefault();
          panel.focus();
        } else if (
          event.shiftKey &&
          (active === first || active === panel || !panel.contains(active))
        ) {
          event.preventDefault();
          last.focus();
        } else if (
          !event.shiftKey &&
          (active === last || active === panel || !panel.contains(active))
        ) {
          event.preventDefault();
          first.focus();
        }
        return;
      }
      if (event.isComposing || event.repeat || event.ctrlKey || event.metaKey || event.altKey)
        return;
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        onClose();
      } else if (
        (event.key === ' ' || event.key === 'Enter') &&
        panel.contains(event.target as Node)
      ) {
        // Native buttons and links keep their own Enter/Space activation.
        if (
          event.target instanceof Element &&
          event.target.closest('button, a, input, textarea, select, [contenteditable="true"]')
        )
          return;
        event.preventDefault();
        event.stopPropagation();
        advance();
      }
    };
    document.addEventListener('keydown', keyDown, true);
    return () => document.removeEventListener('keydown', keyDown, true);
  }, [advance, onClose]);

  if (typeof document === 'undefined') return null;

  const initials =
    speakerName
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => Array.from(part)[0])
      .join('') || '?';

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-black/60 p-2 sm:p-5"
      style={{ paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom))' }}
    >
      <RetroCard
        as="section"
        ref={dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={spokenLineId}
        tabIndex={-1}
        className="relative w-full max-w-4xl overflow-x-hidden overflow-y-auto outline-none"
        style={{ maxHeight: 'calc(100dvh - 2rem)', overscrollBehavior: 'contain' }}
        onKeyDown={(event) => event.stopPropagation()}
      >
        <header className="flex min-w-0 items-center gap-3 sm:gap-5">
          <div
            aria-hidden="true"
            className="flex size-14 shrink-0 items-center justify-center border-[3px] border-pixel bg-surface font-pixel text-lg shadow-[3px_3px_var(--shadow)] sm:size-20"
          >
            {portraitUrl && !portraitFailed ? (
              <img
                src={portraitUrl}
                alt=""
                className="sprite size-full object-contain p-1"
                onError={() => setPortraitFailed(true)}
              />
            ) : (
              <span>{initials}</span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="mb-2 font-pixel text-[8px] tracking-wider text-muted sm:text-[10px]">
              CONVERSATION
            </p>
            <h2
              id={titleId}
              className="break-words text-xs sm:text-sm"
              style={{ overflowWrap: 'anywhere' }}
            >
              {speakerName}
            </h2>
          </div>
          <RetroButton
            aria-label="Close dialogue"
            onClick={onClose}
            className="shrink-0"
            style={{ minWidth: 44, minHeight: 44, padding: '0.5rem' }}
          >
            <span aria-hidden="true">×</span>
          </RetroButton>
        </header>

        <p id={spokenLineId} aria-live="polite" aria-atomic="true" className="sr-only">
          {text}
        </p>
        <button
          type="button"
          onClick={advance}
          disabled={readyForReply}
          aria-label={isTyping ? 'Reveal dialogue text' : 'Next dialogue line'}
          className="my-4 grid min-h-24 w-full min-w-0 grid-cols-1 text-left text-base leading-8 sm:my-5 sm:text-lg"
          style={{
            overflowWrap: 'anywhere',
            whiteSpace: 'pre-wrap',
            cursor: readyForReply ? 'text' : 'pointer',
          }}
        >
          {/* Reserve the full line's space so typing does not move the controls. */}
          <span aria-hidden="true" className="invisible col-start-1 row-start-1">
            {text}
          </span>
          <span aria-hidden="true" className="col-start-1 row-start-1" data-dialogue-text>
            {displayed}
            {isTyping && (
              <span className="ml-1 inline-block h-4 w-2 bg-gold-xp motion-safe:animate-pulse" />
            )}
          </span>
        </button>

        <footer className="border-t-2 border-dashed border-pixel pt-3">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
            <span className="font-pixel text-[9px]">
              LINE {lineIndex + 1} / {Math.max(1, lines.length)}
            </span>
            <span>
              {readyForReply
                ? choices.length
                  ? 'Choose your reply.'
                  : 'Ready when you are.'
                : 'Tap the text, or press Enter / Space.'}
            </span>
          </div>
          {!readyForReply ? (
            <div className="flex justify-end">
              <RetroButton variant="primary" onClick={advance}>
                {isTyping ? 'Reveal text' : 'Next line'}
              </RetroButton>
            </div>
          ) : (
            <>
              {choices.length > 0 && (
                <div
                  className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2"
                  aria-label="Dialogue replies"
                >
                  {choices.map((choice, index) => (
                    <RetroButton
                      key={`${index}-${choice.label}`}
                      data-dialogue-action
                      variant={index === 0 ? 'primary' : 'default'}
                      onClick={choice.onSelect}
                      className="min-w-0"
                      style={{ minHeight: 44 }}
                    >
                      {choice.label}
                    </RetroButton>
                  ))}
                </div>
              )}
              <div className="mt-2 flex min-w-0 flex-wrap items-center justify-end gap-2">
                {quickActions.map((action, index) => (
                  <a
                    key={`${index}-${action.label}`}
                    data-dialogue-action
                    className="nes-btn retro-button min-w-0"
                    href={action.href}
                    style={{ minHeight: 44 }}
                  >
                    {action.label}
                  </a>
                ))}
                {choices.length === 0 && quickActions.length === 0 && (
                  <RetroButton onClick={onClose}>Close conversation</RetroButton>
                )}
              </div>
            </>
          )}
        </footer>
      </RetroCard>
    </div>,
    document.body,
  );
}
