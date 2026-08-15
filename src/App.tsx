import { useEffect, useState } from 'react';
import { getAlgorithm } from './data/algorithms';
import { Home } from './components/Home';
import { AlgorithmPage } from './components/AlgorithmPage';

function parseHash(): string | null {
  const h = window.location.hash.replace(/^#\/?/, '');
  return h || null;
}

export default function App() {
  const [id, setId] = useState<string | null>(() => parseHash());

  useEffect(() => {
    const onHash = () => setId(parseHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  const meta = id ? getAlgorithm(id) : null;
  if (meta) {
    return <AlgorithmPage meta={meta} onBack={() => (window.location.hash = '#/')} />;
  }
  return <Home onOpen={(aid) => (window.location.hash = '#/' + aid)} />;
}
