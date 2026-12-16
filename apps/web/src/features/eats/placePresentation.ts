import type { PlaceCategory } from '@campusquest/shared';
import type { Place } from '../../lib/mockPlaces';

export const categoryLabels: Record<PlaceCategory, string> = {
  food: 'Food & chai',
  essentials: 'Essentials',
  study: 'Study spots',
  hangout: 'Hangouts',
  campus: 'Campus',
};

export type OpeningStatus = 'open' | 'closed' | 'unlisted';
const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const istClock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Kolkata',
  weekday: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

// An overnight row belongs to the day it opens, just like PlaceHour in the seed.
export function openingStatus(place: Place, at: Date): OpeningStatus {
  const parts = istClock.formatToParts(at);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((value) => value.type === type)?.value ?? '';
  const day = weekdays.indexOf(part('weekday'));
  const time = `${part('hour')}:${part('minute')}`;
  const previous = place.hours.find((hour) => hour.dayOfWeek === (day + 6) % 7);
  if (previous && !previous.isClosed && previous.crossesMidnight && time < previous.closeTime)
    return 'open';
  const today = place.hours.find((hour) => hour.dayOfWeek === day);
  if (!today) return 'unlisted';
  if (today.isClosed) return 'closed';
  if (time >= today.openTime && (today.crossesMidnight || time < today.closeTime)) return 'open';
  return 'closed';
}

export function priceSummary(place: Place): string {
  const prices = place.items
    .filter((item) => item.isAvailable !== false)
    .map((item) => item.priceInr);
  if (prices.length > 0) {
    const low = Math.min(...prices);
    const high = Math.max(...prices);
    return low === high ? `Rs. ${low}` : `Rs. ${low} – Rs. ${high}`;
  }
  return place.avgCostForTwo ? `Rs. ${place.avgCostForTwo} for two` : 'No prices listed';
}

export function matchesPlace(
  place: Place,
  query: string,
  category: PlaceCategory | 'all',
): boolean {
  if (category !== 'all' && place.category !== category) return false;
  const terms = query.trim().toLocaleLowerCase('en-IN').split(/\s+/).filter(Boolean);
  const text = [
    place.name,
    place.description,
    place.zone,
    place.address,
    ...place.items.map((item) => item.name),
  ]
    .join(' ')
    .toLocaleLowerCase('en-IN');
  return terms.every((term) => text.includes(term));
}
