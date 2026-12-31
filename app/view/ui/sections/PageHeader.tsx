import type { ReactNode } from 'react';
import styles from './SectionForms.module.css';

interface PageHeaderProps {
  title: string;
}

export function PageHeader({ title }: PageHeaderProps) {
  return (
    <div className={styles.pageHead}>
      <h1 className={styles.pageTitle}>{title}</h1>
    </div>
  );
}

interface GroupTitleProps {
  title: string;
  actions?: ReactNode;
}

export function GroupTitle({ title, actions }: GroupTitleProps) {
  return (
    <div className={styles.groupHead}>
      <h2 className={styles.groupTitle}>{title}</h2>
      {actions && <div className={styles.groupActions}>{actions}</div>}
    </div>
  );
}
