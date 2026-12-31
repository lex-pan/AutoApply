import styles from './CheckboxField.module.css';

interface CheckboxFieldProps {
  label: string;
  text: string;
}

export function CheckboxField({ label, text }: CheckboxFieldProps) {
  return (
    <div className={styles.field}>
      <span className={styles.label}>{label}</span>
      <label className={styles.check}>
        <input type="checkbox" /> {text}
      </label>
    </div>
  );
}
