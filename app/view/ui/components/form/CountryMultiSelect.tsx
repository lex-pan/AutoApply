import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { COUNTRIES, type Country } from '../../../../shared/countries';
import styles from './CountryMultiSelect.module.css';

interface CountryMultiSelectProps {
  id: string;
  label: string;
  value: readonly Country[];
  onChange: (value: Country[]) => void;
  required?: boolean;
  placeholder?: string;
}

export function CountryMultiSelect({
  id,
  label,
  value,
  onChange,
  required = false,
  placeholder = 'Start typing a country',
}: CountryMultiSelectProps) {
  const listboxId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const trimmedQuery = query.trim().toLowerCase();
  const matches =
    trimmedQuery === ''
      ? []
      : COUNTRIES.filter(
          (country) =>
            country.toLowerCase().includes(trimmedQuery) &&
            !value.includes(country),
        ).slice(0, 50);
  const showList = open && trimmedQuery !== '' && matches.length > 0;
  const activeCountry = activeIndex >= 0 ? matches[activeIndex] : undefined;
  const activeOptionId = activeCountry
    ? `${listboxId}-option-${activeIndex}`
    : undefined;

  const selectCountry = (country: Country) => {
    if (!value.includes(country)) {
      onChange([...value, country]);
    }
    setQuery('');
    setOpen(false);
    setActiveIndex(-1);
    inputRef.current?.focus();
  };

  const removeCountry = (country: Country) => {
    onChange(value.filter((item) => item !== country));
    inputRef.current?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (!open) setOpen(true);
      if (matches.length > 0) {
        setActiveIndex((current) => Math.min(current + 1, matches.length - 1));
      }
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (!open) setOpen(true);
      setActiveIndex((current) => Math.max(current - 1, 0));
    } else if (event.key === 'Enter' && activeCountry) {
      event.preventDefault();
      selectCountry(activeCountry);
    } else if (event.key === 'Escape') {
      setOpen(false);
      setActiveIndex(-1);
    } else if (event.key === 'Backspace' && query === '' && value.length > 0) {
      const last = value[value.length - 1];
      if (last) removeCountry(last);
    }
  };

  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={id}>
        {label}
        {required && (
          <span className={styles.required} aria-hidden="true">
            {' '}
            *
          </span>
        )}
      </label>
      <div className={styles.combobox}>
        <input
          ref={inputRef}
          id={id}
          className={styles.control}
          value={query}
          placeholder={placeholder}
          role="combobox"
          aria-expanded={showList}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-activedescendant={activeOptionId}
          aria-required={required || undefined}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
            setActiveIndex(-1);
          }}
          onFocus={() => {
            if (query.trim() !== '') setOpen(true);
          }}
          onBlur={() => {
            setOpen(false);
            setActiveIndex(-1);
          }}
          onKeyDown={handleKeyDown}
        />
        {showList && (
          <ul id={listboxId} role="listbox" className={styles.options}>
            {matches.map((country, index) => (
              <li
                key={country}
                id={`${listboxId}-option-${index}`}
                role="option"
                aria-selected={index === activeIndex}
                className={`${styles.option}${index === activeIndex ? ` ${styles.activeOption}` : ''}`}
                onMouseDown={(event) => event.preventDefault()}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => selectCountry(country)}
              >
                {country}
              </li>
            ))}
          </ul>
        )}
      </div>
      {open && trimmedQuery !== '' && matches.length === 0 && (
        <p className={styles.empty}>No matching countries</p>
      )}
      {value.length > 0 && (
        <ul className={styles.selected} aria-label="Selected citizenships">
          {value.map((country) => (
            <li key={country} className={styles.chip}>
              <span>{country}</span>
              <button
                type="button"
                className={styles.remove}
                aria-label={`Remove ${country}`}
                onClick={() => removeCountry(country)}
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
