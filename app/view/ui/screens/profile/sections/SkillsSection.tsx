import { Button } from '../../../components/form/Button';
import { FormField } from '../../../components/form/FormField';
import { FormGrid } from '../../../components/form/FormGrid';
import { SectionCard } from '../../../components/layout/SectionCard';
import { GroupTitle } from '../../../components/layout/PageHeader';
import styles from './SectionForms.module.css';

export function SkillsSection() {
  return (
    <>
      <GroupTitle
        title="Skills"
        actions={
          <Button variant="ghost" size="small">
            Clear section
          </Button>
        }
      />
      <SectionCard>
        <FormGrid>
          <div className={styles.span3}>
            <FormField
              id="skills"
              label="Skills (comma-separated)"
              placeholder="TypeScript, React, Node.js, PostgreSQL"
              multiline
            />
          </div>
        </FormGrid>
      </SectionCard>
    </>
  );
}
