import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import RetroButton from './RetroButton';
import RetroCard from './RetroCard';

describe('retro component native semantics', () => {
  it('does not accidentally submit a form and retains disabled and accessible-name props', () => {
    const html = renderToStaticMarkup(
      <form>
        <RetroButton disabled aria-label="Save explorer" name="action" value="save">
          Save
        </RetroButton>
      </form>,
    );
    expect(html).toContain('type="button"');
    expect(html).toContain('disabled=""');
    expect(html).toContain('aria-label="Save explorer"');
    expect(html).toContain('name="action"');
    expect(html).toContain('value="save"');
  });

  it('lets a caller opt into native form submission', () => {
    expect(
      renderToStaticMarkup(
        <RetroButton type="submit" form="profile">
          Save
        </RetroButton>,
      ),
    ).toContain('type="submit"');
  });

  it('lets a card be a labelled section without imposing a heading level', () => {
    const html = renderToStaticMarkup(
      <RetroCard as="section" aria-labelledby="quest-name">
        <h2 id="quest-name">Campus quest</h2>
      </RetroCard>,
    );
    expect(html).toMatch(/^<section /);
    expect(html).toContain('aria-labelledby="quest-name"');
    expect(html).toContain('<h2 id="quest-name">Campus quest</h2>');
  });
});
