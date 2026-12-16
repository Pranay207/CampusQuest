import { useEffect, useId, useRef, type KeyboardEvent, type MouseEvent } from 'react';
import { createPortal } from 'react-dom';
import PixelIcon from '../../components/PixelIcon';
import type { Place } from '../../lib/mockPlaces';
import { categoryLabels } from './placePresentation';

const days = [
  { id: 1, name: 'Monday' },
  { id: 2, name: 'Tuesday' },
  { id: 3, name: 'Wednesday' },
  { id: 4, name: 'Thursday' },
  { id: 5, name: 'Friday' },
  { id: 6, name: 'Saturday' },
  { id: 0, name: 'Sunday' },
];
interface PlaceDetailSheetProps {
  place: Place;
  onClose: () => void;
}

export default function PlaceDetailSheet({ place, onClose }: PlaceDetailSheetProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const sampleId = useId();
  const travelId = useId();
  const loreId = useId();

  useEffect(() => {
    const sheet = dialog.current;
    if (!sheet) return;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    sheet.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      sheet.close();
      document.body.style.overflow = previousOverflow;
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus();
    };
  }, []);

  function dismissBackdrop(event: MouseEvent<HTMLDialogElement>) {
    if (event.target !== event.currentTarget) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    )
      onClose();
  }

  function containTab(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key !== 'Tab') return;
    const controls = Array.from(
      event.currentTarget.querySelectorAll<HTMLElement>(
        'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ),
    ).filter((control) => control.getClientRects().length > 0);
    const first = controls[0];
    const last = controls.at(-1);
    if (!first || !last) return;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  if (typeof document === 'undefined') return null;
  return createPortal(
    <dialog
      ref={dialog}
      className="place-sheet"
      aria-labelledby={titleId}
      aria-describedby={sampleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={dismissBackdrop}
      onKeyDown={containTab}
    >
      <div className="place-sheet__header">
        <span className="place-category">{categoryLabels[place.category]}</span>
        <button
          type="button"
          autoFocus
          onClick={onClose}
          className="place-sheet__close"
          aria-label="Close place details"
        >
          <span aria-hidden="true">×</span>
        </button>
      </div>
      <div className="place-sheet__body">
        <p className="eats-eyebrow">YOUR NEXT STOP / {place.zone}</p>
        <h2 id={titleId}>{place.name}</h2>
        <p className="place-sheet__description">{place.description}</p>
        <p className="place-sheet__sample" id={sampleId}>
          Sample listing. Confirm hours and prices before visiting.
        </p>
        <section className="place-sheet__section" aria-label="Location">
          <h3>
            <PixelIcon name="pin" />
            Find this spot
          </h3>
          <p>{place.address || 'Address not listed'}</p>
          <p className="place-sheet__coordinates">
            {place.latitude.toFixed(4)}° N, {place.longitude.toFixed(4)}° E
          </p>
          <div className="place-sheet__actions">
            <button type="button" disabled aria-describedby={travelId}>
              Show on Map
            </button>
            <button type="button" disabled aria-describedby={travelId}>
              Visit in Game
            </button>
          </div>
          <p className="place-sheet__hint" id={travelId}>
            Map directions and game visits are coming later.
          </p>
        </section>
        <section className="place-sheet__section" aria-label="Opening hours">
          <div className="place-sheet__section-title">
            <h3>Weekly hours</h3>
            <span>IST · UTC+05:30</span>
          </div>
          <dl className="place-hours">
            {days.map((day) => {
              const hours = place.hours.find((hour) => hour.dayOfWeek === day.id);
              return (
                <div key={day.id}>
                  <dt>{day.name}</dt>
                  <dd>
                    {!hours ? (
                      <span className="text-muted">Not listed</span>
                    ) : hours.isClosed ? (
                      'Closed'
                    ) : (
                      <>
                        {hours.openTime} – {hours.closeTime}
                        {hours.crossesMidnight && <small>next day</small>}
                      </>
                    )}
                  </dd>
                </div>
              );
            })}
          </dl>
        </section>
        <section className="place-sheet__section" aria-label="Items and prices">
          <div className="place-sheet__section-title">
            <h3>Items & prices</h3>
            <span>INR</span>
          </div>
          {place.items.length ? (
            <ul className="place-menu">
              {place.items.map((item) => (
                <li key={item.id}>
                  <div>
                    <strong>{item.name}</strong>
                    <span className="place-menu__tags">
                      {item.isVeg !== undefined && <span>{item.isVeg ? 'Veg' : 'Non-veg'}</span>}
                      {item.isPopular && <span>Popular</span>}
                      {item.isAvailable === false && <span>Unavailable</span>}
                    </span>
                  </div>
                  <span className="place-menu__price">Rs. {item.priceInr}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted">No items or prices have been listed for this spot yet.</p>
          )}
          {place.avgCostForTwo !== undefined && place.avgCostForTwo > 0 && (
            <p className="place-sheet__hint">
              Average spend for two: Rs. {place.avgCostForTwo} · sample estimate
            </p>
          )}
        </section>
        <section className="place-sheet__section" aria-label="Campus Lore">
          <p className="eats-eyebrow">THE STORIES BETWEEN STOPS</p>
          <h3>Campus Lore</h3>
          <p className="text-muted">Every spot has a story. This one is waiting to be told.</p>
          <div className="place-sheet__actions">
            <button type="button" disabled aria-describedby={loreId}>
              Add Lore
            </button>
            <button type="button" disabled aria-describedby={loreId}>
              Add Photo
            </button>
          </div>
          <p className="place-sheet__hint" id={loreId}>
            Photo and lore submissions are coming later.
          </p>
        </section>
      </div>
    </dialog>,
    document.body,
  );
}
