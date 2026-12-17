// @vitest-environment happy-dom

import { act, StrictMode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import DialogueBox, { type DialogueBoxProps } from './DialogueBox';

let root: Root;
let host: HTMLDivElement;
let onClose: ReturnType<typeof vi.fn>;
let media: MediaQueryList;
let reduceMotion = false;

function mount(props: Partial<DialogueBoxProps> = {}) {
  act(() =>
    root.render(
      <DialogueBox
        speakerName="Chai keeper"
        lines={['Hello!', 'Explore Jhalwa.']}
        onClose={onClose}
        typingDelay={10}
        {...props}
      />,
    ),
  );
}

function panel() {
  const element = document.querySelector<HTMLElement>('[role="dialog"]');
  if (!element) throw new Error('Dialogue did not render');
  return element;
}

function visibleText() {
  return document.querySelector('[data-dialogue-text]')?.textContent;
}

function button(label: string) {
  const element = Array.from(panel().querySelectorAll('button')).find(
    (item) => item.getAttribute('aria-label') === label || item.textContent === label,
  );
  if (!element) throw new Error(`Button not found: ${label}`);
  return element;
}

function click(label: string) {
  act(() => button(label).click());
}

function key(value: string, target: EventTarget = panel(), options: KeyboardEventInit = {}) {
  const event = new KeyboardEvent('keydown', {
    key: value,
    bubbles: true,
    cancelable: true,
    ...options,
  });
  act(() => {
    target.dispatchEvent(event);
  });
  return event;
}

function tick(milliseconds = 10) {
  act(() => {
    vi.advanceTimersByTime(milliseconds);
  });
}

function motion(matches: boolean) {
  reduceMotion = matches;
  act(() => {
    media.dispatchEvent(new Event('change'));
  });
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  reduceMotion = false;
  media = Object.assign(new EventTarget(), {
    matches: false,
    media: '(prefers-reduced-motion: reduce)',
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
  }) as MediaQueryList;
  Object.defineProperty(media, 'matches', { get: () => reduceMotion });
  vi.spyOn(window, 'matchMedia').mockImplementation(() => media);
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  onClose = vi.fn();
});

afterEach(() => {
  act(() => root.unmount());
  document.body.replaceChildren();
  document.body.style.overflow = '';
  vi.clearAllTimers();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('DialogueBox', () => {
  it('opens a named modal, focuses it and exposes the full current line to assistive technology', () => {
    mount();
    expect(panel().getAttribute('aria-modal')).toBe('true');
    expect(
      document.getElementById(panel().getAttribute('aria-labelledby') ?? '')?.textContent,
    ).toBe('Chai keeper');
    const spoken = document.getElementById(panel().getAttribute('aria-describedby') ?? '');
    expect(spoken?.textContent).toBe('Hello!');
    expect(spoken?.getAttribute('aria-live')).toBe('polite');
    expect(document.activeElement).toBe(panel());
    tick();
    expect(visibleText()).toBe('H');
    expect(spoken?.textContent).toBe('Hello!');
  });

  it('types over time and a text click reveals the line without advancing it', () => {
    mount();
    expect(visibleText()).toBe('');
    tick();
    expect(visibleText()).toBe('H');
    click('Reveal dialogue text');
    expect(visibleText()).toBe('Hello!');
    expect(panel().textContent).toContain('LINE 1 / 2');
    click('Next line');
    expect(visibleText()).toBe('');
    expect(panel().textContent).toContain('LINE 2 / 2');
    tick();
    expect(visibleText()).toBe('E');
  });

  it('Space and Enter reveal or advance one line at a time', () => {
    mount();
    expect(key(' ').defaultPrevented).toBe(true);
    expect(visibleText()).toBe('Hello!');
    key('Enter');
    expect(panel().textContent).toContain('LINE 2 / 2');
    expect(visibleText()).toBe('');
    key('Enter');
    expect(visibleText()).toBe('Explore Jhalwa.');
    expect(onClose).not.toHaveBeenCalled();
    key('Enter');
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('does not run through dialogue when a key is held, composed or modified', () => {
    mount();
    key('Enter', panel(), { repeat: true });
    key('Enter', panel(), { isComposing: true });
    key(' ', panel(), { ctrlKey: true });
    expect(visibleText()).toBe('');
    expect(onClose).not.toHaveBeenCalled();
  });

  it('shows replies only after the final line is complete', () => {
    const reply = vi.fn();
    mount({ choices: [{ label: 'Tell me more', onSelect: reply }] });
    expect(panel().textContent).not.toContain('Tell me more');
    key('Enter');
    expect(panel().textContent).not.toContain('Tell me more');
    key('Enter');
    expect(panel().textContent).not.toContain('Tell me more');
    key('Enter');
    expect(button('Tell me more')).toBeDefined();
    click('Tell me more');
    expect(reply).toHaveBeenCalledOnce();
    expect(onClose).not.toHaveBeenCalled();
  });

  it('keeps native reply activation separate from skip/advance shortcuts', () => {
    const reply = vi.fn();
    mount({
      lines: ['Ready.'],
      typingDelay: 0,
      choices: [{ label: 'Find food', onSelect: reply }],
    });
    key('Enter');
    expect(document.activeElement).toBe(button('Find food'));
    expect(key('Enter', button('Find food')).defaultPrevented).toBe(false);
    expect(key(' ', button('Find food')).defaultPrevented).toBe(false);
    expect(reply).not.toHaveBeenCalled();
    click('Find food');
    expect(reply).toHaveBeenCalledOnce();
  });

  it('provides quick actions as real links without swallowing their keyboard activation', () => {
    mount({
      lines: ['Ready.'],
      typingDelay: 0,
      quickActions: [
        { label: 'Show on Map', href: '/map' },
        { label: 'Rate this Place', href: '/eats#reviews' },
      ],
    });
    const links = panel().querySelectorAll('a');
    expect(Array.from(links).map((link) => [link.textContent, link.getAttribute('href')])).toEqual([
      ['Show on Map', '/map'],
      ['Rate this Place', '/eats#reviews'],
    ]);
    expect(key('Enter', links[0]).defaultPrevented).toBe(false);
    expect(onClose).not.toHaveBeenCalled();
  });

  it('Escape and the explicit close button invoke onClose', () => {
    mount();
    expect(key('Escape').defaultPrevented).toBe(true);
    expect(onClose).toHaveBeenCalledOnce();
    click('Close dialogue');
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('wraps Tab and Shift+Tab inside the modal', () => {
    mount({
      lines: ['Ready.'],
      typingDelay: 0,
      choices: [{ label: 'Explore', onSelect: vi.fn() }],
      quickActions: [{ label: 'Show on Map', href: '/map' }],
    });
    const first = button('Close dialogue');
    const last = panel().querySelector('a');
    if (!last) throw new Error('Expected quick action');
    last.focus();
    expect(key('Tab', last).defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(first);
    key('Tab', first, { shiftKey: true });
    expect(document.activeElement).toBe(last);
  });

  it('restores the opener and previous scroll setting and removes its handlers on unmount', () => {
    const opener = document.createElement('button');
    document.body.prepend(opener);
    opener.focus();
    document.body.style.overflow = 'clip';
    mount();
    expect(document.body.style.overflow).toBe('hidden');
    act(() => root.render(null));
    expect(document.activeElement).toBe(opener);
    expect(document.body.style.overflow).toBe('clip');
    key('Escape', document);
    expect(onClose).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('does not restart a line when a parent recreates an identical lines array', () => {
    mount({ lines: ['Hello!'] });
    tick();
    expect(visibleText()).toBe('H');
    mount({ lines: ['Hello!'] });
    expect(visibleText()).toBe('H');
    tick();
    expect(visibleText()).toBe('He');
  });

  it('resets cleanly when a branching reply supplies a different script', () => {
    mount({ lines: ['Old script'] });
    key('Enter');
    expect(visibleText()).toBe('Old script');
    mount({ lines: ['New script'] });
    expect(visibleText()).toBe('');
    tick();
    expect(visibleText()).toBe('N');
    expect(panel().textContent).toContain('LINE 1 / 1');
  });

  it('types joined emoji as complete graphemes rather than broken character fragments', () => {
    mount({ lines: ['👩🏽‍💻!'] });
    tick();
    expect(visibleText()).toBe('👩🏽‍💻');
    tick();
    expect(visibleText()).toBe('👩🏽‍💻!');
  });

  it('reveals text immediately for a reduced-motion preference without starting a timer', () => {
    motion(true);
    mount({
      lines: ['Read at your own pace.'],
      choices: [{ label: 'Explore', onSelect: vi.fn() }],
    });
    expect(visibleText()).toBe('Read at your own pace.');
    expect(button('Explore')).toBeDefined();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('responds to a motion-preference change without hiding text again when motion returns', () => {
    mount({ lines: ['Hello!'] });
    tick();
    expect(visibleText()).toBe('H');
    motion(true);
    expect(visibleText()).toBe('Hello!');
    expect(vi.getTimerCount()).toBe(0);
    motion(false);
    expect(visibleText()).toBe('Hello!');
  });

  it('replaces a failed portrait with a decorative speaker monogram', () => {
    mount({ portraitUrl: '/missing-npc.png' });
    const image = panel().querySelector('img');
    if (!image) throw new Error('Expected supplied portrait');
    expect(image.alt).toBe('');
    act(() => image.dispatchEvent(new Event('error')));
    expect(panel().querySelector('img')).toBeNull();
    expect(panel().textContent).toContain('Ck');
  });

  it('keeps the next line revealed when motion returns after reading two equal-length lines', () => {
    motion(true);
    mount({ lines: ['Chai!', 'Food!'] });
    expect(visibleText()).toBe('Chai!');
    click('Next line');
    expect(visibleText()).toBe('Food!');
    motion(false);
    expect(visibleText()).toBe('Food!');
    expect(vi.getTimerCount()).toBe(0);
  });

  it('keeps focus in the dialogue when the last character removes a focused Reveal button', () => {
    mount({ lines: ['A'], choices: [{ label: 'Explore', onSelect: vi.fn() }] });
    button('Reveal text').focus();
    tick();
    expect(button('Explore')).toBeDefined();
    expect(document.activeElement).toBe(panel());
  });

  it('handles an empty script with a close action instead of an out-of-bounds line', () => {
    mount({ lines: [] });
    expect(visibleText()).toBe('Nothing to say right now.');
    click('Close conversation');
    expect(onClose).toHaveBeenCalledOnce();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('does not double-schedule typing in React StrictMode', () => {
    act(() =>
      root.render(
        <StrictMode>
          <DialogueBox speakerName="Keeper" lines={['Hello!']} onClose={onClose} typingDelay={10} />
        </StrictMode>,
      ),
    );
    tick();
    expect(visibleText()).toBe('H');
    tick();
    expect(visibleText()).toBe('He');
    act(() => root.render(null));
    expect(vi.getTimerCount()).toBe(0);
  });
});
