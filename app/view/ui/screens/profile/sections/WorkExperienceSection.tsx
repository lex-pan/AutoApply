import { Button } from '../../../components/form/Button';
import { CheckboxField } from '../../../components/form/CheckboxField';
import { DateField } from '../../../components/form/DateField';
import { FormField } from '../../../components/form/FormField';
import { FormGrid } from '../../../components/form/FormGrid';
import { RecordPanel } from '../../../components/layout/RecordPanel';
import { SectionCard } from '../../../components/layout/SectionCard';
import { GroupTitle } from '../../../components/layout/PageHeader';
import styles from './SectionForms.module.css';

export function WorkExperienceSection() {
  return (
    <>
      <GroupTitle
        title="Work experience"
        actions={
          <Button variant="ghost" size="small">
            Clear section
          </Button>
        }
      />
      <SectionCard>
        <RecordPanel title="Experience 1">
          <FormGrid>
            <FormField
              id="work-company"
              label="Company"
              placeholder="Acme Corp"
            />
            <FormField
              id="work-title"
              label="Title"
              placeholder="Software Engineer"
            />
            <FormField
              id="work-location"
              label="Location"
              placeholder="Seattle, WA"
            />
            <DateField label="Start date" />
            <DateField label="End date" />
            <CheckboxField
              label="Currently here"
              text="I currently work here"
            />
            <div className={styles.span3}>
              <FormField
                id="work-description"
                label="Description / highlights"
                placeholder="What you worked on and accomplished"
                multiline
              />
            </div>
          </FormGrid>
        </RecordPanel>
        <div className={styles.addRow}>
          <Button size="small">+ Add experience</Button>
        </div>
      </SectionCard>
    </>
  );
}
