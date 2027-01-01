import { useState } from 'react';
import { Button } from '../../../components/form/Button';
import { CountryMultiSelect } from '../../../components/form/CountryMultiSelect';
import { COUNTRIES, type Country } from '../../../../../shared/countries';
import { FormField } from '../../../components/form/FormField';
import { FormGrid } from '../../../components/form/FormGrid';
import { RecordPanel } from '../../../components/layout/RecordPanel';
import { SectionCard } from '../../../components/layout/SectionCard';
import { GroupTitle } from '../../../components/layout/PageHeader';
import styles from './SectionForms.module.css';

const STATUS_NOT_AUTHORIZED = [
  'Not answered',
  'Temporary resident',
  'Other',
  'Prefer not to say',
];

function needsSponsorshipQuestions(status: string): boolean {
  return STATUS_NOT_AUTHORIZED.includes(status);
}

export function AuthorizationSection() {
  const [status, setStatus] = useState('Temporary resident');
  const [citizenships, setCitizenships] = useState<Country[]>([]);
  const showSponsorship = needsSponsorshipQuestions(status);

  return (
    <>
      <GroupTitle title="Authorization" />
      <SectionCard
        title="Citizenship"
        actions={
          <Button
            variant="ghost"
            size="small"
            onClick={() => setCitizenships([])}
          >
            Clear section
          </Button>
        }
      >
        <p className={styles.notice}>
          Required. Select all countries of citizenship; type to search and
          click or press Enter to add.
        </p>
        <CountryMultiSelect
          id="auth-citizenships"
          label="Citizenship"
          value={citizenships}
          onChange={setCitizenships}
          required
        />
      </SectionCard>

      <SectionCard
        title="Authorization entries"
        actions={
          <Button variant="ghost" size="small">
            Clear section
          </Button>
        }
      >
        <p className={styles.notice}>
          At least one authorization entry is required.
        </p>
        <RecordPanel title="Authorization 1">
          <FormGrid>
            <FormField
              id="auth-country"
              label="Country"
              placeholder="United States"
              suggestions={COUNTRIES}
              required
            />
            <FormField
              id="auth-status"
              label="Status in that country"
              options={[
                'Not answered',
                'Citizen',
                'Permanent resident',
                'Temporary resident',
                'Other',
                'Prefer not to say',
              ]}
              value={status}
              onChange={setStatus}
              required
            />
          </FormGrid>
          {showSponsorship && (
            <div className={styles.conditionalBlock}>
              <FormGrid>
                <FormField
                  id="auth-authorized"
                  label="Authorized without sponsorship"
                  options={['Not answered', 'Yes', 'No']}
                  required
                />
                <FormField
                  id="auth-sponsor-now"
                  label="Requires sponsorship now"
                  options={['Not answered', 'Yes', 'No']}
                  required
                />
                <FormField
                  id="auth-sponsor-future"
                  label="Requires sponsorship in the future"
                  options={['Not answered', 'Yes', 'No']}
                  required
                />
              </FormGrid>
            </div>
          )}
        </RecordPanel>
        <div className={styles.addRow}>
          <Button size="small">+ Add authorization</Button>
        </div>
      </SectionCard>

      <SectionCard
        title="Security clearances"
        actions={
          <Button variant="ghost" size="small">
            Clear section
          </Button>
        }
      >
        <RecordPanel title="Security clearance 1">
          <FormGrid>
            <FormField
              id="auth-clearance-country"
              label="Country"
              placeholder="United States"
              suggestions={COUNTRIES}
            />
            <FormField
              id="auth-clearance"
              label="Active security clearance"
              options={[
                'Not answered',
                'None',
                'Public trust',
                'Confidential',
                'Secret',
                'Top Secret',
                'Other',
              ]}
            />
          </FormGrid>
        </RecordPanel>
        <div className={styles.addRow}>
          <Button size="small">+ Add security clearance</Button>
        </div>
      </SectionCard>
    </>
  );
}
