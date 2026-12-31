import styles from './MultiSelectChips.module.css';

interface MultiSelectChipsProps {
  id: string;
  label: string;
  options: readonly string[];
}

export function MultiSelectChips({
  id,
  label,
  options,
}: MultiSelectChipsProps) {
  return (
    <fieldset className={styles.field}>
      <legend className={styles.label}>{label}</legend>
      <div className={styles.options}>
        {options.map((option) => (
          <label key={option} className={styles.option}>
            <input type="checkbox" name={id} value={option} />
            <span className={styles.chip}>{option}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
