'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Icon } from './Icons';

/**
 * Small screens: the round button that opens the menu as a drawer (styles/shell.css, `.menu-open` on
 * <body>). Everything behind the drawer is inert while it is open; Escape, a click beside it, a link
 * in it and a wider window close it.
 */
export default function MenuButton({ label, menuId }) {
  const [open, setOpen] = useState(false);
  const button = useRef(null);
  const pathname = usePathname();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.classList.toggle('menu-open', open);
    document.querySelectorAll('[data-behind-menu]').forEach((el) => { el.inert = open; });
    if (!open) return undefined;
    document.getElementById(menuId)?.querySelector('a')?.focus();
    const wide = window.matchMedia('(min-width: 1101px)');
    const onKey = (event) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      button.current?.focus();
    };
    const onWide = () => setOpen(false);
    document.addEventListener('keydown', onKey);
    wide.addEventListener('change', onWide);
    return () => {
      document.removeEventListener('keydown', onKey);
      wide.removeEventListener('change', onWide);
    };
  }, [open, menuId]);

  return (
    <div className="menu-anchor">
      <button ref={button} type="button" className="menu-button" aria-label={label} aria-expanded={open} aria-controls={menuId} onClick={() => setOpen(!open)}>
        <Icon name="menu" />
      </button>
      <div className="menu-scrim" onClick={() => setOpen(false)} />
    </div>
  );
}
