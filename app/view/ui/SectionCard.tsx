import type { ReactNode } from 'react';
import styles from './SectionCard.module.css';

interface SectionCardProps {
  title?: string;
  actions?: ReactNode;
  children: ReactNode;
}

export function SectionCard({ title, actions, children }: SectionCardProps) {
  const hasHeader = Boolean(title || actions);

  return (
    <section className={styles.card}>
      {hasHeader && (
        <div className={styles.head}>
          {title && <h2 className={styles.title}>{title}</h2>}
          {actions && <div className={styles.actions}>{actions}</div>}
        </div>
      )}
      {children}
    </section>
  );
}
