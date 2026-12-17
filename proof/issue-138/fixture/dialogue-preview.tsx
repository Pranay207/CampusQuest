import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import DialogueBox from './components/DialogueBox';
import RetroButton from './components/RetroButton';
import './index.css';
import campus from './assets/iiita-day.png';
import portrait from '../../../assets/sprites/vendor-npc.png';

const opening = ['New to Jhalwa? A good campus quest starts with a cup of chai.', 'Want a campus tip, or would you rather explore on your own?'];
const long = ['Bring your curiosity. The campus map helps you explore food spots, student favourites and useful places. ' + 'Supercalifragilisticexpialidocious'.repeat(9) + '\n\nThis deliberately long sample checks wrapping, scrolling and the reply controls on a small phone.'];

function Preview() {
  const [open, setOpen] = useState(false);
  const [lines, setLines] = useState<readonly string[]>(opening);
  const [night, setNight] = useState(false);
  const start = (script: readonly string[]) => { setLines(script); setOpen(true); };
  return <main className="shell py-8">
    <p className="mb-4 font-pixel text-xs text-muted">CAMPUSQUEST / CONVERSATIONS</p>
    <h1 className="mb-4 text-xl">One more stop before class.</h1>
    <p className="mb-6 max-w-xl text-lg">Meet a campus guide, ask a question, then pick your next quest.</p>
    <section className="retro-card overflow-hidden p-0" aria-label="Campus scene">
      <img src={campus} alt="Pixel-art campus courtyard" className="sprite max-h-80 w-full object-cover" />
    </section>
    <div className="mt-6 flex flex-wrap gap-3">
      <RetroButton variant="primary" onClick={() => start(opening)}>Start conversation</RetroButton>
      <RetroButton onClick={() => start(long)}>Long dialogue</RetroButton>
      <RetroButton onClick={() => { document.documentElement.dataset.theme = night ? 'day' : 'night'; setNight(!night); }}>{night ? 'Day theme' : 'Night theme'}</RetroButton>
    </div>
    <p className="mt-5 text-sm text-muted">Example dialogue for reviewing the reusable component.</p>
    {open && <DialogueBox speakerName="Campus guide" portraitUrl={portrait} lines={lines} typingDelay={95} onClose={() => setOpen(false)} choices={[
      { label: 'Give me a campus tip', onSelect: () => setLines(['Let your curiosity lead. Use the map to choose a spot, and check its details before heading out.']) },
      { label: 'I’m ready to explore', onSelect: () => setOpen(false) },
    ]} quickActions={[{ label: 'Show on Map', href: '/map' }, { label: 'Rate this Place', href: '/eats#reviews' }]} />}
  </main>;
}
const root = document.getElementById('root');
if (!root) throw new Error('Preview root missing');
createRoot(root).render(<Preview />);
