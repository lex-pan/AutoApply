import { AppShell } from './AppShell';
import { SectionCard } from './SectionCard';
import { ThemeSwitcher } from './ThemeSwitcher';
import { PageHeader } from './sections/PageHeader';
import styles from './SettingsScreen.module.css';
import sectionStyles from './sections/SectionForms.module.css';

interface SettingsScreenProps {
  onNavigate: (page: 'profile' | 'settings') => void;
}

export function SettingsScreen({ onNavigate }: SettingsScreenProps) {
  return (
    <AppShell activePage="settings" onNavigate={onNavigate}>
      <div className={styles.inner}>
        <PageHeader title="Settings" />
        <SectionCard title="Appearance">
          <ThemeSwitcher />
        </SectionCard>
        <SectionCard title="Placeholder">
          <p className={sectionStyles.notice}>
            Full user settings (approval defaults, automation, error reporting)
            arrive later. Style and heading font choices here are not persisted
            yet.
          </p>
        </SectionCard>
      </div>
    </AppShell>
  );
}
