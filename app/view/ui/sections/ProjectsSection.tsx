import { Button } from '../Button';
import { FormField } from '../FormField';
import { FormGrid } from '../FormGrid';
import { RecordPanel } from '../RecordPanel';
import { SectionCard } from '../SectionCard';
import { GroupTitle } from './PageHeader';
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
