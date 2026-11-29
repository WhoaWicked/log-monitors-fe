import { useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';

const noSubscription = () => () => {};
const findSlot = () => document.getElementById('header-status');

// Renders a page's content inside the app header. React re-reads the snapshot
// after mounting, so this also works when the header mounts in the same commit.
function HeaderSlot({ children }) {
  const slot = useSyncExternalStore(noSubscription, findSlot);
  return slot && createPortal(children, slot);
}

export default HeaderSlot;
