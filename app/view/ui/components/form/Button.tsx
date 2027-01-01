import type { ButtonHTMLAttributes } from 'react';
import styles from './Button.module.css';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'primary' | 'ghost' | 'danger';
  size?: 'default' | 'small';
}

export function Button({
  variant = 'default',
  size = 'default',
  className,
  type = 'button',
  ...rest
}: ButtonProps) {
  const classes = [
    styles.button,
    styles[variant],
    size === 'small' && styles.small,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type={type}
      className={`${classes}${className ? ` ${className}` : ''}`}
      {...rest}
    />
  );
}
