import type { ReactNode } from 'react';
import styles from './FormGrid.module.css';

interface FormGridProps {
  children: ReactNode;
}

export function FormGrid({ children }: FormGridProps) {
  return <div className={styles.grid}>{children}</div>;
}
