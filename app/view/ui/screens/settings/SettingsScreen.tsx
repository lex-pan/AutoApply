import { AppShell } from '../../components/layout/AppShell';
import { PageHeader } from '../../components/layout/PageHeader';
import { SectionCard } from '../../components/layout/SectionCard';
import { ThemeSwitcher } from './ThemeSwitcher';
import styles from './SettingsScreen.module.css';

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
          <p className={styles.notice}>
            Full user settings (approval defaults, automation, error reporting)
            arrive later. Style and heading font choices here are not persisted
            yet.
          </p>
        </SectionCard>
      </div>
    </AppShell>
  );
}
