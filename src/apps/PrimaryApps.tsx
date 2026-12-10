import type { AppId } from '../content';
import Messages from './messages/Messages';
import { Photos } from './photos/Photos';
import { Notes } from './notes/Notes';
import { Files } from './files/Files';
import { Calculator } from './calculator/Calculator';

/** Stable lazy-entry adapter retained while apps own their views and state. */
export function PrimaryApp({ id }: { id: AppId }) {
  if (id === 'messages') return <Messages />;
  if (id === 'photos') return <Photos />;
  if (id === 'notes') return <Notes />;
  if (id === 'files') return <Files />;
  if (id === 'calculator') return <Calculator />;
  return null;
}
