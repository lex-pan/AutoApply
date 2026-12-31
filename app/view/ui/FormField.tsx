import styles from './FormField.module.css';

interface FormFieldProps {
  id: string;
  label: string;
  placeholder?: string;
  help?: string;
  error?: string;
  wide?: boolean;
  options?: readonly string[];
  suggestions?: readonly string[];
  multiline?: boolean;
  value?: string;
  onChange?: (value: string) => void;
}

export function FormField({
  id,
  label,
  placeholder,
  help,
  error,
  wide = false,
  options,
  suggestions,
  multiline = false,
  value,
  onChange,
}: FormFieldProps) {
  return (
    <div
      className={`${styles.field}${wide ? ` ${styles.wide}` : ''}${error ? ` ${styles.invalid}` : ''}`}
    >
      <label className={styles.label} htmlFor={id}>
        {label}
      </label>
      {options ? (
        <select
          className={styles.control}
          id={id}
          value={value}
          onChange={
            onChange ? (event) => onChange(event.target.value) : undefined
          }
        >
          {options.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      ) : multiline ? (
        <textarea
          className={`${styles.control} ${styles.textarea}`}
          id={id}
          placeholder={placeholder}
          rows={3}
        />
      ) : suggestions ? (
        <>
          <input
            className={styles.control}
            id={id}
            placeholder={placeholder}
            list={`${id}-suggestions`}
          />
          <datalist id={`${id}-suggestions`}>
            {suggestions.map((suggestion) => (
              <option key={suggestion} value={suggestion} />
            ))}
          </datalist>
        </>
      ) : (
        <input className={styles.control} id={id} placeholder={placeholder} />
      )}
      {error ? (
        <span className={styles.error}>{error}</span>
      ) : help ? (
        <span className={styles.help}>{help}</span>
      ) : null}
    </div>
  );
}
