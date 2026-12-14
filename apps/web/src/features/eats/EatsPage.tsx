import RetroCard from '../../components/RetroCard';

export default function EatsPage() {
  return (
    <section className="page-stack" aria-labelledby="eats-heading">
      <RetroCard as="div" variant="warning">
        <p className="eyebrow">03 / Refuel for the next quest</p>
        <h2 id="eats-heading" className="page-heading">
          Campus &amp; Jhalwa Eats
        </h2>
        <p className="page-intro">
          Good food, student budgets, and stories around a cup of chai. The student-powered
          directory is coming soon.
        </p>
      </RetroCard>
      <div className="panel-grid">
        <RetroCard>
          <h3>On-campus favorites</h3>
          <p>
            Canteens and familiar hangouts, all in one place. Menus, timings, and student reviews
            will appear when the directory opens.
          </p>
        </RetroCard>
        <RetroCard>
          <h3>Beyond the main gate</h3>
          <p>
            Explore Jhalwa's food lanes and budget-friendly stops. Real listings and opening hours
            are still being gathered.
          </p>
        </RetroCard>
      </div>
    </section>
  );
}
