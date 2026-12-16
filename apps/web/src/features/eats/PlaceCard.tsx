import type { PlaceCategory } from '@campusquest/shared';
import canteen from '../../../../../assets/sprites/night-canteen.png';
import book from '../../../../../assets/sprites/library-book.png';
import backpack from '../../../../../assets/sprites/fresher-backpack.png';
import bench from '../../../../../assets/sprites/campus-bench.png';
import tower from '../../../../../assets/sprites/admin-clocktower.png';
import PixelIcon from '../../components/PixelIcon';
import type { Place } from '../../lib/mockPlaces';
import { categoryLabels, priceSummary, type OpeningStatus } from './placePresentation';

const categorySprites: Record<PlaceCategory, string> = {
  food: canteen,
  study: book,
  essentials: backpack,
  hangout: bench,
  campus: tower,
};

interface PlaceCardProps {
  place: Place;
  number: number;
  status: OpeningStatus;
  onOpen: () => void;
}

export default function PlaceCard({ place, number, status, onOpen }: PlaceCardProps) {
  const statusText = { open: 'Open', closed: 'Closed', unlisted: 'Hours unlisted' }[status];
  return (
    <article className="place-card" aria-labelledby={`place-${place.id}`}>
      <div className="place-card__top">
        <span className="place-card__number" aria-hidden="true">
          {String(number).padStart(2, '0')}
        </span>
        <span className="place-category">{categoryLabels[place.category]}</span>
        <img src={categorySprites[place.category]} className="sprite place-card__sprite" alt="" />
      </div>
      <h3 id={`place-${place.id}`}>
        <button type="button" onClick={onOpen} aria-haspopup="dialog" className="place-card__open">
          {place.name}
          <span className="sr-only"> — view details</span>
        </button>
      </h3>
      <p className="place-card__description">{place.description}</p>
      <p className="place-card__zone">
        <PixelIcon name="pin" />
        {place.zone}
      </p>
      <div className="place-card__footer">
        <strong>{priceSummary(place)}</strong>
        <span className="place-status" data-status={status}>
          {statusText}
          <span> · sample</span>
        </span>
      </div>
      <span className="place-card__arrow" aria-hidden="true">
        <PixelIcon name="arrow" />
      </span>
    </article>
  );
}
