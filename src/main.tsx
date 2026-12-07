import { createRoot } from 'react-dom/client';
import { App, type HotState } from './App';
import './styles/app.css';

function start(data: HotState | undefined) {
  const el = document.getElementById('root')!;
  createRoot(el).render(<App hot={data ?? {}} />);
}

const hot = (window as any).claude?.hot;
if (hot?.ready) hot.ready(start);
else start(hot?.data ?? {});
