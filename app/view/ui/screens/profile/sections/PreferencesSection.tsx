import { Button } from '../../../components/form/Button';
import { CheckboxField } from '../../../components/form/CheckboxField';
import { DateField } from '../../../components/form/DateField';
import { FormField } from '../../../components/form/FormField';
import { FormGrid } from '../../../components/form/FormGrid';
import { SectionCard } from '../../../components/layout/SectionCard';
import { GroupTitle } from '../../../components/layout/PageHeader';
import styles from './SectionForms.module.css';

export function PreferencesSection() {
  return (
    <>
      <GroupTitle title="Preferences" />
      <SectionCard
        title="Compensation"
        actions={
          <Button variant="ghost" size="small">
            Clear section
          </Button>
        }
      >
        <FormGrid>
          <FormField
            id="pref-salary"
            label="Desired salary"
            placeholder="120000"
            prefix="$"
            required
          />
        </FormGrid>
      </SectionCard>

      <SectionCard
        title="Location & arrangement"
        actions={
          <Button variant="ghost" size="small">
            Clear section
          </Button>
        }
      >
        <FormGrid>
          <div className={styles.span3}>
            <FormField
              id="pref-locations"
              label="Preferred locations"
              placeholder="Seattle WA (Hybrid), New York NY (Remote)"
              help="Optional — comma-separated Location (Arrangement) entries. Leave blank to be open to any location/arrangement."
              multiline
            />
          </div>
          <CheckboxField
            label="Relocation"
            text="Willing to relocate"
            required
          />
          <FormField
            id="pref-travel"
            label="Travel %"
            placeholder="10"
            required
          />
        </FormGrid>
      </SectionCard>

      <SectionCard
        title="Availability & role"
        actions={
          <Button variant="ghost" size="small">
            Clear section
          </Button>
        }
      >
        <FormGrid>
          <FormField
            id="pref-notice"
            label="Notice period"
            placeholder="2 weeks"
            required
          />
          <DateField label="Earliest start date" required />
          <div className={styles.span3}>
            <FormField
              id="pref-job-titles"
              label="Desired job types / titles"
              placeholder="Software Engineer, Backend Engineer"
              required
            />
          </div>
        </FormGrid>
      </SectionCard>
    </>
  );
}
