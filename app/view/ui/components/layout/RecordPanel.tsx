import type { ReactNode } from 'react';
import { Button } from '../form/Button';
import styles from './RecordPanel.module.css';

interface RecordPanelProps {
  title: string;
  children: ReactNode;
}

export function RecordPanel({ title, children }: RecordPanelProps) {
  return (
    <div className={styles.record}>
      <div className={styles.recordHead}>
        <h3 className={styles.recordTitle}>{title}</h3>
        <Button variant="danger" size="small">
          Delete record
        </Button>
      </div>
      {children}
    </div>
  );
}
