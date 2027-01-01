import { Button } from '../../../components/form/Button';
import { FormField } from '../../../components/form/FormField';
import { FormGrid } from '../../../components/form/FormGrid';
import { RecordPanel } from '../../../components/layout/RecordPanel';
import { SectionCard } from '../../../components/layout/SectionCard';
import { GroupTitle } from '../../../components/layout/PageHeader';
import styles from './SectionForms.module.css';

export function ProjectsSection() {
  return (
    <>
      <GroupTitle
        title="Projects"
        actions={
          <Button variant="ghost" size="small">
            Clear section
          </Button>
        }
      />
      <SectionCard>
        <RecordPanel title="Project 1">
          <FormGrid>
            <FormField
              id="proj-name"
              label="Name"
              placeholder="Open-source scheduling tool"
            />
            <div className={styles.span2}>
              <FormField
                id="proj-urls"
                label="Link(s) / work samples"
                placeholder="https://github.com/…"
              />
            </div>
            <div className={styles.span3}>
              <FormField
                id="proj-description"
                label="Description"
                placeholder="What the project is and your contribution"
                multiline
              />
            </div>
          </FormGrid>
        </RecordPanel>
        <div className={styles.addRow}>
          <Button size="small">+ Add project</Button>
        </div>
      </SectionCard>
    </>
  );
}
