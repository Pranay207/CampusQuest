import type { UserRole } from '../../components/Navbar';
import RetroCard from '../../components/RetroCard';

interface ProfilePageProps {
  role: UserRole;
}

export default function ProfilePage({ role }: ProfilePageProps) {
  return (
    <section className="page-stack" aria-labelledby="profile-heading">
      <RetroCard as="div" variant="primary">
        <p className="eyebrow">04 / Your explorer's journal</p>
        <h2 id="profile-heading" className="page-heading">
          Explorer Profile
        </h2>
        <p className="page-intro">
          A place for the stories you collect along the way. Your XP, discoveries, and saved spots
          will appear here when profiles launch.
        </p>
        <p className="role-badge">
          Active Role: <strong>{role}</strong>
        </p>
      </RetroCard>
    </section>
  );
}
