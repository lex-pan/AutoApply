import { useState } from 'react';
import { ProfileScreen } from './screens/profile/ProfileScreen';
import { SettingsScreen } from './screens/settings/SettingsScreen';

type Page = 'profile' | 'settings';

export function App() {
  const [page, setPage] = useState<Page>('profile');

  return page === 'profile' ? (
    <ProfileScreen onNavigate={setPage} />
  ) : (
    <SettingsScreen onNavigate={setPage} />
  );
}
