import RetroCard from '../../components/RetroCard';

export default function MapPage() {
  return (
    <section className="page-stack" aria-labelledby="map-heading">
      <RetroCard as="div" variant="success">
        <p className="eyebrow">02 / Find your bearings</p>
        <h2 id="map-heading" className="page-heading">
          Interactive Campus Map
        </h2>
        <p className="page-intro">
          From hostel gates to your next chai break. Discover IIIT Allahabad and the lanes of
          Jhalwa, one pin at a time.
        </p>
      </RetroCard>
      <RetroCard as="div" className="map-placeholder">
        <h3 className="page-heading">Charting the campus</h3>
        <p>
          The interactive map is coming soon. Campus pins, walking routes, and filters will live
          here.
        </p>
      </RetroCard>
    </section>
  );
}
