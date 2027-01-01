import { Button } from '../../../components/form/Button';
import { CheckboxField } from '../../../components/form/CheckboxField';
import { DateField } from '../../../components/form/DateField';
import { FormField } from '../../../components/form/FormField';
import { FormGrid } from '../../../components/form/FormGrid';
import { RecordPanel } from '../../../components/layout/RecordPanel';
import { SectionCard } from '../../../components/layout/SectionCard';
import { GroupTitle } from '../../../components/layout/PageHeader';
import styles from './SectionForms.module.css';

export function EducationSection() {
  return (
    <>
      <GroupTitle
        title="Education"
        actions={
          <Button variant="ghost" size="small">
            Clear section
          </Button>
        }
      />
      <SectionCard>
        <RecordPanel title="Education 1">
          <FormGrid>
            <FormField
              id="edu-institution"
              label="Institution"
              placeholder="University of Washington"
            />
            <FormField id="edu-degree" label="Degree" placeholder="B.S." />
            <FormField
              id="edu-field"
              label="Field of study"
              placeholder="Computer Science"
            />
            <DateField label="Start date" />
            <DateField label="End date" />
            <CheckboxField
              label="Currently here"
              text="I currently study here"
            />
            <FormField id="edu-gpa" label="GPA" placeholder="3.8" />
          </FormGrid>
        </RecordPanel>
        <div className={styles.addRow}>
          <Button size="small">+ Add education</Button>
        </div>
      </SectionCard>
    </>
  );
}
