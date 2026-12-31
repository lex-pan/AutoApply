import { Button } from '../Button';
import { CheckboxField } from '../CheckboxField';
import { DateField } from '../DateField';
import { FormField } from '../FormField';
import { FormGrid } from '../FormGrid';
import { MultiSelectChips } from '../MultiSelectChips';
import { SectionCard } from '../SectionCard';
import { GroupTitle } from './PageHeader';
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
            id="pref-salary-min"
            label="Desired salary — minimum"
            placeholder="120000"
          />
          <FormField
            id="pref-salary-max"
            label="Desired salary — maximum"
            placeholder="160000"
          />
          <FormField
            id="pref-currency"
            label="Currency"
            options={[
              'Not answered',
              'USD',
              'EUR',
              'GBP',
              'CAD',
              'AUD',
              'Other',
            ]}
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
          <FormField
            id="pref-locations"
            label="Preferred locations"
            placeholder="Seattle, WA; Remote"
          />
          <div className={styles.span2}>
            <MultiSelectChips
              id="pref-arrangement"
              label="Work arrangement"
              options={['Remote', 'Hybrid', 'Onsite']}
            />
          </div>
          <CheckboxField label="Relocation" text="Willing to relocate" />
          <FormField id="pref-travel" label="Travel %" placeholder="10" />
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
          />
          <DateField label="Earliest start date" />
          <div className={styles.span3}>
            <FormField
              id="pref-job-titles"
              label="Desired job types / titles"
              placeholder="Software Engineer, Backend Engineer"
            />
          </div>
        </FormGrid>
      </SectionCard>
    </>
  );
}
