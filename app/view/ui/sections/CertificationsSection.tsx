import { Button } from '../Button';
import { DateField } from '../DateField';
import { FormField } from '../FormField';
import { FormGrid } from '../FormGrid';
import { RecordPanel } from '../RecordPanel';
import { SectionCard } from '../SectionCard';
import { GroupTitle } from './PageHeader';
import styles from './SectionForms.module.css';

export function CertificationsSection() {
  return (
    <>
      <GroupTitle
        title="Certifications & licenses"
        actions={
          <Button variant="ghost" size="small">
            Clear section
          </Button>
        }
      />
      <SectionCard>
        <RecordPanel title="Certification 1">
          <FormGrid>
            <FormField
              id="cert-name"
              label="Name"
              placeholder="AWS Certified Solutions Architect"
            />
            <FormField
              id="cert-issuer"
              label="Issuer"
              placeholder="Amazon Web Services"
            />
            <FormField
              id="cert-id"
              label="Credential ID"
              placeholder="ABC123XYZ"
            />
            <DateField label="Issue date" />
            <DateField label="Expiry date" />
          </FormGrid>
        </RecordPanel>
        <div className={styles.addRow}>
          <Button size="small">+ Add certification</Button>
        </div>
      </SectionCard>
    </>
  );
}
