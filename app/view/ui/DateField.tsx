import styles from './DateField.module.css';

interface DateFieldProps {
  label: string;
}

export function DateField({ label }: DateFieldProps) {
  return (
    <div className={styles.field}>
      <label className={styles.label}>
        {label}
        <input className={styles.control} type="date" />
      </label>
    </div>
  );
}
