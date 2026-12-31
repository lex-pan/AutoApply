import { Button } from '../Button';
import { FormField } from '../FormField';
import { FormGrid } from '../FormGrid';
import { SectionCard } from '../SectionCard';
import { GroupTitle } from './PageHeader';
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
