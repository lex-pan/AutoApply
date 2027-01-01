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
  required?: boolean;
  prefix?: string;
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
  required = false,
  prefix,
}: FormFieldProps) {
  return (
    <div
      className={`${styles.field}${wide ? ` ${styles.wide}` : ''}${error ? ` ${styles.invalid}` : ''}`}
    >
      <label className={styles.label} htmlFor={id}>
        {label}
        {required && (
          <span className={styles.required} aria-hidden="true">
            {' '}
            *
          </span>
        )}
      </label>
      {options ? (
        <select
          className={styles.control}
          id={id}
          value={value}
          aria-required={required || undefined}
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
          aria-required={required || undefined}
        />
      ) : suggestions ? (
        <>
          <input
            className={styles.control}
            id={id}
            placeholder={placeholder}
            list={`${id}-suggestions`}
            aria-required={required || undefined}
          />
          <datalist id={`${id}-suggestions`}>
            {suggestions.map((suggestion) => (
              <option key={suggestion} value={suggestion} />
            ))}
          </datalist>
        </>
      ) : prefix ? (
        <div className={styles.inputWrap}>
          <span className={styles.prefix} aria-hidden="true">
            {prefix}
          </span>
          <input
            className={`${styles.control} ${styles.hasPrefix}`}
            id={id}
            placeholder={placeholder}
            aria-required={required || undefined}
          />
        </div>
      ) : (
        <input
          className={styles.control}
          id={id}
          placeholder={placeholder}
          aria-required={required || undefined}
        />
      )}
      {error ? (
        <span className={styles.error}>{error}</span>
      ) : help ? (
        <span className={styles.help}>{help}</span>
      ) : null}
    </div>
  );
}
