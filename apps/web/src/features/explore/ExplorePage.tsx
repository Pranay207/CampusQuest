import tree from '../../../../../assets/sprites/campus-tree.png';
import book from '../../../../../assets/sprites/library-book.png';
import compass from '../../../../../assets/sprites/quest-compass.png';
import chai from '../../../../../assets/sprites/kulhad-chai.png';
import RetroCard from '../../components/RetroCard';

const cards = [
  {
    title: 'Campus Landmarks',
    desc: 'CC3, Library, SAC, and academic blocks. Get to know the places between your lectures.',
    icon: book,
  },
  {
    title: 'Active Quests',
    desc: 'Weekly scavenger challenges for freshers & seniors. Your next detour could become a discovery.',
    icon: compass,
  },
  {
    title: 'Student Tips',
    desc: 'Shortcut routes, Wi-Fi zones, and hostel essentials. A little local knowledge goes a long way.',
    icon: chai,
  },
];

export default function ExplorePage() {
  return (
    <section className="page-stack" aria-labelledby="explore-heading">
      <RetroCard as="div" variant="primary" className="explore-hero">
        <div className="hero-copy">
          <p className="eyebrow">Your campus. Your adventure.</p>
          <h2 id="explore-heading" className="page-heading">
            Explore Jhalwa &amp; IIITA
          </h2>
          <p className="page-intro">
            Beyond the classroom, a whole world is waiting. Find your next chai stop, campus
            shortcut, or story worth sharing.
          </p>
          <div className="hero-note">
            <span className="pixel-badge badge-xp">NEW GAME</span>
            <span>Every explorer starts somewhere.</span>
          </div>
        </div>
        <div className="field-poster" aria-hidden="true">
          <div className="poster-label">
            <span>THE CAMPUS FIELD GUIDE</span>
            <span>01</span>
          </div>
          <div className="campus-scene">
            <img className="scene-tree" src={tree} alt="" />
            <div className="scene-building">
              <span className="pixel-text">IIITA</span>
            </div>
            <img className="scene-tree" src={tree} alt="" />
          </div>
          <p className="poster-caption">TAKE THE SCENIC ROUTE.</p>
        </div>
      </RetroCard>
      <div>
        <div className="section-heading">
          <h2>Your field notes</h2>
          <p>A preview of adventures to come.</p>
        </div>
        <div className="quest-grid">
          {cards.map((card) => (
            <RetroCard key={card.title} className="quest-card">
              <img className="quest-icon" src={card.icon} alt="" />
              <h3>{card.title}</h3>
              <p>{card.desc}</p>
            </RetroCard>
          ))}
        </div>
      </div>
      <aside className="status-legend" aria-label="Status color legend">
        <p className="eyebrow">Learn the local language</p>
        <div className="legend-items">
          <span className="pixel-badge badge-open">Open</span>
          <span className="pixel-badge badge-closed">Closed</span>
          <span className="pixel-badge badge-xp">XP</span>
        </div>
      </aside>
    </section>
  );
}
