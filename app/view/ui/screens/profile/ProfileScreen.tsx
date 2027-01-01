import { AppShell } from '../../components/layout/AppShell';
import { SectionNav } from '../../components/layout/SectionNav';
import { AuthorizationSection } from './sections/AuthorizationSection';
import { CertificationsSection } from './sections/CertificationsSection';
import { DocumentsSection } from './sections/DocumentsSection';
import { EducationSection } from './sections/EducationSection';
import { LanguagesSection } from './sections/LanguagesSection';
import { PersonalContactSection } from './sections/PersonalContactSection';
import { PreferencesSection } from './sections/PreferencesSection';
import { ProjectsSection } from './sections/ProjectsSection';
import { SensitiveSection } from './sections/SensitiveSection';
import { SkillsSection } from './sections/SkillsSection';
import { WorkExperienceSection } from './sections/WorkExperienceSection';
import styles from './ProfileScreen.module.css';

interface ProfileScreenProps {
  onNavigate: (page: 'profile' | 'settings') => void;
}

const SECTIONS = [
  {
    id: 'personal',
    label: 'Personal Info',
    Component: PersonalContactSection,
  },
  { id: 'work', label: 'Work experience', Component: WorkExperienceSection },
  {
    id: 'authorization',
    label: 'Authorization',
    Component: AuthorizationSection,
  },
  { id: 'education', label: 'Education', Component: EducationSection },
  { id: 'skills', label: 'Skills', Component: SkillsSection },
  { id: 'languages', label: 'Languages', Component: LanguagesSection },
  { id: 'projects', label: 'Projects', Component: ProjectsSection },
  {
    id: 'certifications',
    label: 'Certifications & licenses',
    Component: CertificationsSection,
  },
  { id: 'preferences', label: 'Preferences', Component: PreferencesSection },
  {
    id: 'sensitive',
    label: 'Sensitive / voluntary',
    Component: SensitiveSection,
  },
  { id: 'documents', label: 'Documents', Component: DocumentsSection },
] as const;

export function ProfileScreen({ onNavigate }: ProfileScreenProps) {
  return (
    <AppShell
      activePage="profile"
      onNavigate={onNavigate}
      sidebar={
        <SectionNav
          sections={SECTIONS.map(({ id, label }) => ({ id, label }))}
        />
      }
    >
      <p className={styles.notice}>
        Fields marked with <span aria-hidden="true">*</span> are required. You
        can save a partial profile, but all required fields must be completed
        before starting an application.
      </p>
      {SECTIONS.map(({ id, Component }) => (
        <section key={id} id={id} className={styles.section}>
          <Component />
        </section>
      ))}
    </AppShell>
  );
}
