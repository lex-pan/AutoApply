import styles from './SectionNav.module.css';

interface SectionNavProps {
  sections: readonly { id: string; label: string }[];
}

export function SectionNav({ sections }: SectionNavProps) {
  return (
    <nav className={styles.nav} aria-label="Jump to section">
      <p className={styles.title}>Jump to</p>
      <div className={styles.links}>
        {sections.map((section) => (
          <a key={section.id} className={styles.item} href={`#${section.id}`}>
            {section.label}
          </a>
        ))}
      </div>
    </nav>
  );
}
