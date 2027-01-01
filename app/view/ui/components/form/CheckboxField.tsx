import styles from './CheckboxField.module.css';

interface CheckboxFieldProps {
  label: string;
  text: string;
  required?: boolean;
}

export function CheckboxField({
  label,
  text,
  required = false,
}: CheckboxFieldProps) {
  return (
    <div className={styles.field}>
      <span className={styles.label}>{label}</span>
      <label className={styles.check}>
        <input type="checkbox" aria-required={required || undefined} /> {text}
        {required && (
          <span className={styles.required} aria-hidden="true">
            *
          </span>
        )}
      </label>
    </div>
  );
}
