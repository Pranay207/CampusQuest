import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { createPlaceSchema } from '@campusquest/shared';
import { describe, expect, it } from 'vitest';
import { mockPlaces } from '../../lib/mockPlaces';
import { matchesPlace, openingStatus, priceSummary } from './placePresentation';

const canteen = mockPlaces.find((place) => place.slug === 'bh1-nescafe-night-canteen')!;
const chai = mockPlaces.find((place) => place.slug === 'jhalwa-chauraha-chai-corner')!;
const library = mockPlaces.find((place) => place.category === 'study')!;

describe('local directory data contract', () => {
  it('keeps the places, hours and menu values aligned with the actual Prisma seed', () => {
    const seed = readFileSync(new URL('../../../../api/prisma/seed.ts', import.meta.url), 'utf8');
    const array = seed.match(/const placesData = (\[[\s\S]*?\n {2}\]);/)?.[1];
    expect(array, 'The seed array must be reviewed when its format changes').toBeDefined();
    // Evaluate only the checked-in literal array, not the seed's database writes.
    const records = JSON.parse(
      JSON.stringify(runInNewContext(`(${array})`, Object.create(null), { timeout: 1000 })),
    );
    const local = mockPlaces.map(({ id: _id, hours, items, ...place }) => ({
      ...place,
      hours: hours.map(({ isClosed: _closed, ...hour }) => hour),
      items: items.map(({ isAvailable: _available, ...item }) => item),
    }));
    expect(local).toEqual(records);
    expect(new Set(mockPlaces.map((place) => place.id)).size).toBe(mockPlaces.length);
  });

  it.each(mockPlaces)('validates $slug against the existing shared schema', (place) => {
    expect(createPlaceSchema.safeParse(place).success).toBe(true);
  });
});

describe('IST sample opening badges', () => {
  it('uses the previous day for an overnight opening, independent of machine timezone', () => {
    expect(openingStatus(canteen, new Date('2026-12-15T21:59:00Z'))).toBe('open'); // Wed 03:29 IST
    expect(openingStatus(canteen, new Date('2026-12-15T22:00:00Z'))).toBe('closed');
  });

  it('opens inclusively and closes exclusively', () => {
    expect(openingStatus(chai, new Date('2026-12-14T01:00:00Z'))).toBe('open'); // Mon 06:30
    expect(openingStatus(chai, new Date('2026-12-14T16:30:00Z'))).toBe('closed');
  });

  it('does not infer a missing day is closed or open', () => {
    expect(openingStatus(chai, new Date('2026-12-16T08:00:00Z'))).toBe('unlisted');
  });

  it('carries Saturday-night hours into Sunday when there is no Sunday row', () => {
    const saturdayOnly = {
      ...canteen,
      hours: canteen.hours.filter((hour) => hour.dayOfWeek === 6),
    };
    expect(openingStatus(saturdayOnly, new Date('2026-12-19T20:30:00Z'))).toBe('open'); // Sun 02:00
    expect(openingStatus(saturdayOnly, new Date('2026-12-19T22:30:00Z'))).toBe('unlisted');
  });

  it('respects explicit closed days', () => {
    const closed = { ...chai, hours: chai.hours.map((hour) => ({ ...hour, isClosed: true })) };
    expect(openingStatus(closed, new Date('2026-12-14T08:00:00Z'))).toBe('closed');
  });
});

describe('directory search and prices', () => {
  it('searches menu names with normalized whitespace and case', () => {
    expect(matchesPlace(canteen, '  CHEESE   MAGGI  ', 'food')).toBe(true);
    expect(matchesPlace(canteen, 'cheese maggi', 'study')).toBe(false);
    expect(matchesPlace(library, 'power outlets', 'all')).toBe(true);
  });

  it('shows the actual item range instead of an invented minimum price', () => {
    expect(priceSummary(canteen)).toBe('Rs. 30 – Rs. 50');
    expect(priceSummary(chai)).toBe('Rs. 15 – Rs. 24');
    expect(priceSummary(library)).toBe('No prices listed');
  });

  it('excludes unavailable items and handles a single-price list', () => {
    const oneItem = {
      ...canteen,
      items: [canteen.items[0]!, { ...canteen.items[1]!, isAvailable: false }],
    };
    expect(priceSummary(oneItem)).toBe('Rs. 45');
  });
});
