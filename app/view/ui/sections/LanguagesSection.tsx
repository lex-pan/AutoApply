import { Button } from '../Button';
import { FormField } from '../FormField';
import { FormGrid } from '../FormGrid';
import { RecordPanel } from '../RecordPanel';
import { SectionCard } from '../SectionCard';
import { GroupTitle } from './PageHeader';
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
        <RecordPanel title="Language 1">
          <FormGrid>
            <FormField id="lang-name" label="Language" placeholder="Spanish" />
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
