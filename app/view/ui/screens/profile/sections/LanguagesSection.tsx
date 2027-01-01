import { Button } from '../../../components/form/Button';
import { FormField } from '../../../components/form/FormField';
import { FormGrid } from '../../../components/form/FormGrid';
import { RecordPanel } from '../../../components/layout/RecordPanel';
import { SectionCard } from '../../../components/layout/SectionCard';
import { GroupTitle } from '../../../components/layout/PageHeader';
import styles from './SectionForms.module.css';

export function LanguagesSection() {
  return (
    <>
      <GroupTitle
        title="Languages"
        actions={
          <Button variant="ghost" size="small">
            Clear section
          </Button>
        }
      />
      <SectionCard>
        <p className={styles.notice}>
          At least one language entry with language and proficiency is required.
        </p>
        <RecordPanel title="Language 1">
          <FormGrid>
            <FormField
              id="lang-name"
              label="Language"
              placeholder="Spanish"
              required
            />
            <FormField
              id="lang-proficiency"
              label="Proficiency level"
              options={[
                'Not answered',
                'Basic',
                'Conversational',
                'Professional',
                'Fluent',
                'Native',
              ]}
              required
            />
          </FormGrid>
        </RecordPanel>
        <div className={styles.addRow}>
          <Button size="small">+ Add language</Button>
        </div>
      </SectionCard>
    </>
  );
}
