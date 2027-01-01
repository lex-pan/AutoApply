import { Button } from '../../../components/form/Button';
import { DateField } from '../../../components/form/DateField';
import { FormField } from '../../../components/form/FormField';
import { FormGrid } from '../../../components/form/FormGrid';
import { RecordPanel } from '../../../components/layout/RecordPanel';
import { SectionCard } from '../../../components/layout/SectionCard';
import { GroupTitle } from '../../../components/layout/PageHeader';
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
