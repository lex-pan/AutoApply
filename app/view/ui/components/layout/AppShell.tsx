import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Button } from '../form/Button';
import styles from './AppShell.module.css';

type Page = 'profile' | 'settings';

interface AppShellProps {
  activePage: Page;
  onNavigate: (page: Page) => void;
  sidebar?: ReactNode;
  children: ReactNode;
}

const PAGES: readonly { id: Page; label: string }[] = [
  { id: 'profile', label: 'Personal Info' },
  { id: 'settings', label: 'Settings' },
];

export function AppShell({
  activePage,
  onNavigate,
  sidebar,
  children,
}: AppShellProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const sidebarRef = useRef<HTMLElement>(null);
  const hasSidebar = Boolean(sidebar);
  const toggleLabel = sidebarCollapsed
    ? 'Show section navigation'
    : 'Hide section navigation';

  useEffect(() => {
    if (!hasSidebar || sidebarCollapsed) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (
        sidebarRef.current?.contains(target) ||
        toggleRef.current?.contains(target)
      ) {
        return;
      }
      setSidebarCollapsed(true);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setSidebarCollapsed(true);
      toggleRef.current?.focus();
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [hasSidebar, sidebarCollapsed]);

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <div className={styles.brand}>
          <span className={styles.brandMark} aria-hidden="true" />
          AutoApply
        </div>
        <nav className={styles.tabs} aria-label="Primary">
          {PAGES.map((page) => (
            <button
              key={page.id}
              type="button"
              className={`${styles.tab}${page.id === activePage ? ` ${styles.activeTab}` : ''}`}
              aria-current={page.id === activePage ? 'page' : undefined}
              onClick={() => onNavigate(page.id)}
            >
              {page.label}
            </button>
          ))}
        </nav>
        {hasSidebar && (
          <button
            ref={toggleRef}
            type="button"
            className={`${styles.menuToggle}${sidebarCollapsed ? '' : ` ${styles.menuToggleActive}`}`}
            onClick={() => setSidebarCollapsed((collapsed) => !collapsed)}
            aria-expanded={!sidebarCollapsed}
            aria-controls="section-navigation"
            aria-label={toggleLabel}
            title={toggleLabel}
          >
            <svg
              viewBox="0 0 16 16"
              width="18"
              height="18"
              fill="none"
              aria-hidden="true"
              focusable="false"
            >
              <path
                d="M2.5 4.25h11M2.5 8h11M2.5 11.75h11"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </button>
        )}
      </header>
      <div className={styles.body}>
        <main className={styles.content}>{children}</main>
        {hasSidebar && (
          <aside
            ref={sidebarRef}
            id="section-navigation"
            className={styles.sidebar}
            hidden={sidebarCollapsed}
          >
            {sidebar}
          </aside>
        )}
      </div>
      {activePage === 'profile' && (
        <div className={styles.saveBar}>
          <div className={styles.saveBarInner}>
            <span className={styles.status}>● Unsaved changes</span>
            <Button variant="primary">Save</Button>
          </div>
        </div>
      )}
    </div>
  );
}
