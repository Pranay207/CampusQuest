import RetroCard from '../../components/RetroCard';
import RetroButton from '../../components/RetroButton';

export default function AdminPage() {
  return (
    <section className="page-stack" aria-labelledby="admin-heading">
      <RetroCard as="div" variant="primary">
        <p className="eyebrow">05 / Keep the quest fair</p>
        <h2 id="admin-heading" className="page-heading">
          Moderator Console
        </h2>
        <p className="page-intro">
          Help keep the campus guide useful, welcoming, and accurate. Moderation tools are coming
          soon.
        </p>
      </RetroCard>
      <div className="panel-grid">
        <RetroCard variant="warning">
          <h3>Pending Spot Approvals</h3>
          <p>Review community discoveries before they join the map.</p>
          <div className="page-actions">
            <RetroButton variant="warning" disabled>
              Queue coming soon
            </RetroButton>
          </div>
        </RetroCard>
        <RetroCard variant="success">
          <h3>Quest Management</h3>
          <p>Bring the next campus challenge to life.</p>
          <div className="page-actions">
            <RetroButton variant="success" disabled>
              Tools coming soon
            </RetroButton>
          </div>
        </RetroCard>
      </div>
    </section>
  );
}
