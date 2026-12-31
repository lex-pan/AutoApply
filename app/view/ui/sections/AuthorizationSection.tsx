import { useState } from 'react';
import { Button } from '../Button';
import { COUNTRIES } from '../countries';
import { FormField } from '../FormField';
import { FormGrid } from '../FormGrid';
import { RecordPanel } from '../RecordPanel';
import { SectionCard } from '../SectionCard';
import { GroupTitle } from './PageHeader';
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
  const showSponsorship = needsSponsorshipQuestions(status);

  return (
    <>
      <GroupTitle title="Authorization" />
      <SectionCard
        title="Residence"
        actions={
          <Button variant="ghost" size="small">
            Clear section
          </Button>
        }
      >
        <FormGrid>
          <FormField
            id="auth-residence"
            label="Country of residence"
            placeholder="United States"
            suggestions={COUNTRIES}
          />
        </FormGrid>
      </SectionCard>

      <SectionCard
        title="Authorization entries"
        actions={
          <Button variant="ghost" size="small">
            Clear section
          </Button>
        }
      >
        <RecordPanel title="Authorization 1">
          <FormGrid>
            <FormField
              id="auth-country"
              label="Country"
              placeholder="United States"
              suggestions={COUNTRIES}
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
            />
          </FormGrid>
          {showSponsorship && (
            <div className={styles.conditionalBlock}>
              <FormGrid>
                <FormField
                  id="auth-authorized"
                  label="Authorized without sponsorship"
                  options={['Not answered', 'Yes', 'No']}
                />
                <FormField
                  id="auth-sponsor-now"
                  label="Requires sponsorship now"
                  options={['Not answered', 'Yes', 'No']}
                />
                <FormField
                  id="auth-sponsor-future"
                  label="Requires sponsorship in the future"
                  options={['Not answered', 'Yes', 'No']}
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
