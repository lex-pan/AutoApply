import { Button } from '../../../components/form/Button';
import { FormField } from '../../../components/form/FormField';
import { FormGrid } from '../../../components/form/FormGrid';
import { RecordPanel } from '../../../components/layout/RecordPanel';
import { SectionCard } from '../../../components/layout/SectionCard';
import { GroupTitle } from '../../../components/layout/PageHeader';
import styles from './SectionForms.module.css';

export function SensitiveSection() {
  return (
    <>
      <GroupTitle title="Sensitive / voluntary" />
      <SectionCard
        title="Voluntary self-ID"
        actions={
          <Button variant="ghost" size="small">
            Clear section
          </Button>
        }
      >
        <p className={styles.notice}>
          Optional. Unanswered self-ID fields default to "Prefer not to say"
          when filling applications.
        </p>
        <FormGrid>
          <FormField
            id="sens-race"
            label="Race / ethnicity"
            options={[
              'Not answered',
              'American Indian or Alaska Native',
              'Asian',
              'Black or African American',
              'Hispanic or Latino',
              'Native Hawaiian or Other Pacific Islander',
              'White',
              'Two or more races',
              'Other',
              'Prefer not to say',
            ]}
          />
          <FormField
            id="sens-minority"
            label="Minority status"
            options={['Not answered', 'Yes', 'No', 'Prefer not to say']}
          />
          <FormField
            id="sens-gender"
            label="Gender"
            options={[
              'Not answered',
              'Woman',
              'Man',
              'Non-binary',
              'Other',
              'Prefer not to say',
            ]}
          />
          <FormField
            id="sens-sex"
            label="Sex"
            options={['Not answered', 'Female', 'Male', 'Prefer not to say']}
          />
          <FormField
            id="sens-pronouns"
            label="Pronouns"
            options={[
              'Not answered',
              'She / her',
              'He / him',
              'They / them',
              'She / they',
              'He / they',
              'Other',
              'Prefer not to say',
            ]}
          />
          <FormField
            id="sens-disability"
            label="Disability"
            options={['Not answered', 'Yes', 'No', 'Prefer not to say']}
          />
          <FormField
            id="sens-veteran"
            label="Veteran status"
            options={['Not answered', 'Yes', 'No', 'Prefer not to say']}
          />
          <FormField
            id="sens-orientation"
            label="Sexual orientation"
            options={[
              'Not answered',
              'Heterosexual / straight',
              'Gay',
              'Lesbian',
              'Bisexual',
              'Queer',
              'Asexual',
              'Other',
              'Prefer not to say',
            ]}
          />
        </FormGrid>
      </SectionCard>

      <SectionCard
        title="Relations"
        actions={
          <Button variant="ghost" size="small">
            Clear section
          </Button>
        }
      >
        <RecordPanel title="Relation 1">
          <FormGrid>
            <FormField
              id="sens-relation-type"
              label="Relation"
              options={[
                'Not answered',
                'Parent',
                'Sibling',
                'Cousin',
                'Spouse / partner',
                'Other relative',
                'Friend',
                'Government / public official',
                'Employer personnel',
                'Other',
              ]}
            />
            <FormField
              id="sens-relation-name"
              label="Name"
              placeholder="Person's name"
            />
            <FormField
              id="sens-relation-org"
              label="Organization"
              placeholder="Company A"
            />
            <FormField
              id="sens-relation-capacity"
              label="Capacity / role"
              placeholder="Employee, personnel, owner, official…"
            />
          </FormGrid>
        </RecordPanel>
        <div className={styles.addRow}>
          <Button size="small">+ Add relation</Button>
        </div>
      </SectionCard>

      <SectionCard
        title="Non-compete / non-solicit / confidentiality"
        actions={
          <Button variant="ghost" size="small">
            Clear section
          </Button>
        }
      >
        <RecordPanel title="Obligation 1">
          <FormGrid>
            <FormField
              id="sens-obligation-type"
              label="Obligation type"
              options={[
                'Not answered',
                'Non-compete',
                'Non-solicit',
                'Confidentiality',
              ]}
            />
            <FormField
              id="sens-obligation-company"
              label="Company"
              placeholder="Employer name"
            />
            <div className={styles.span3}>
              <FormField
                id="sens-obligation-details"
                label="Details"
                placeholder="Describe the obligation"
                multiline
              />
            </div>
          </FormGrid>
        </RecordPanel>
        <div className={styles.addRow}>
          <Button size="small">+ Add obligation</Button>
        </div>
      </SectionCard>

      <SectionCard
        title="Criminal history"
        actions={
          <Button variant="ghost" size="small">
            Clear section
          </Button>
        }
      >
        <p className={styles.question}>
          * Have you ever been convicted of a criminal offence for which a
          pardon has not been granted?
        </p>
        <FormGrid>
          <div className={styles.span3}>
            <FormField
              id="sens-criminal"
              label="Criminal history answer"
              options={['Not answered', 'Yes', 'No']}
              required
            />
          </div>
          <div className={styles.span3}>
            <FormField
              id="sens-criminal-details"
              label="Details (required if yes)"
              placeholder="Provide details if applicable"
              multiline
            />
          </div>
        </FormGrid>
      </SectionCard>
    </>
  );
}
