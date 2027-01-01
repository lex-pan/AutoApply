import styles from './DateField.module.css';

interface DateFieldProps {
  label: string;
  required?: boolean;
}

export function DateField({ label, required = false }: DateFieldProps) {
  return (
    <div className={styles.field}>
      <label className={styles.label}>
        <span>
          {label}
          {required && (
            <span className={styles.required} aria-hidden="true">
              {' '}
              *
            </span>
          )}
        </span>
        <input
          className={styles.control}
          type="date"
          aria-required={required || undefined}
        />
      </label>
    </div>
  );
}
