import { PLACE_CATEGORIES, type PlaceCategory } from '@campusquest/shared';
import { useEffect, useState } from 'react';
import chai from '../../../../../assets/sprites/kulhad-chai.png';
import samosa from '../../../../../assets/sprites/jhalwa-samosa.png';
import { mockPlaces, type Place } from '../../lib/mockPlaces';
import PlaceCard from './PlaceCard';
import PlaceDetailSheet from './PlaceDetailSheet';
import { categoryLabels, matchesPlace, openingStatus } from './placePresentation';

export default function EatsPage() {
  const [selected, setSelected] = useState<Place | null>(null);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<PlaceCategory | 'all'>('all');
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(timer);
  }, []);
  const places = mockPlaces.filter((place) => matchesPlace(place, query, category));
  return (
    <section className="eats-page" aria-labelledby="eats-title">
      <header className="eats-intro">
        <div>
          <p className="eats-eyebrow">
            JHALWA FIELD GUIDE / {String(mockPlaces.length).padStart(2, '0')} STOPS
          </p>
          <h2 id="eats-title">Campus & Jhalwa Eats</h2>
          <p>
            A quick bite. A quiet corner.
            <br />A little closer to feeling at home.
          </p>
        </div>
        <div className="eats-intro__art" aria-hidden="true">
          <img className="sprite" src={chai} alt="" />
          <img className="sprite" src={samosa} alt="" />
          <span>
            GOOD FINDS,
            <br />
            CLOSE BY.
          </span>
        </div>
      </header>
      <div className="eats-tools">
        <label className="eats-search">
          <span>Find your next stop</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search a place, a snack, a landmark…"
          />
        </label>
        <div className="eats-filters" role="group" aria-label="Place category">
          {(['all', ...PLACE_CATEGORIES] as const).map((value) => (
            <button
              type="button"
              key={value}
              aria-pressed={category === value}
              onClick={() => setCategory(value)}
            >
              {value === 'all' ? 'All stops' : categoryLabels[value]}
              <span>
                {value === 'all'
                  ? mockPlaces.length
                  : mockPlaces.filter((place) => place.category === value).length}
              </span>
            </button>
          ))}
        </div>
      </div>
      <div className="eats-list-heading">
        <p role="status">
          {places.length} {places.length === 1 ? 'spot' : 'spots'} to explore
        </p>
        <p>Sample listings · hours in IST</p>
      </div>
      {places.length ? (
        <div className="eats-grid">
          {places.map((place) => (
            <PlaceCard
              key={place.id}
              place={place}
              number={mockPlaces.indexOf(place) + 1}
              status={openingStatus(place, now)}
              onOpen={() => setSelected(place)}
            />
          ))}
        </div>
      ) : (
        <div className="eats-empty">
          <h3>No stops found</h3>
          <p>Try another name or category. There are still places to discover.</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategory('all');
            }}
          >
            Clear filters
          </button>
        </div>
      )}
      <p className="eats-footnote">
        A starting point for exploring, not a live directory. Confirm details before you head out.
      </p>
      {selected && <PlaceDetailSheet place={selected} onClose={() => setSelected(null)} />}
    </section>
  );
}
