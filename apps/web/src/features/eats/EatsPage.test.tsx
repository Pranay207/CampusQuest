import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { mockPlaces } from '../../lib/mockPlaces';
import EatsPage from './EatsPage';

describe('Eats directory integration', () => {
  it('renders every seed place as a keyboard-operable details trigger', () => {
    const html = renderToStaticMarkup(<EatsPage />);
    expect(html.match(/aria-haspopup="dialog"/g)).toHaveLength(mockPlaces.length);
    for (const place of mockPlaces) expect(html).toContain(`id="place-${place.id}"`);
    expect(html).toContain('Sample listings');
    expect(html).toContain('type="search"');
    expect(html).toContain('aria-label="Place category"');
  });
});
