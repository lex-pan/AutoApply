import { useState } from 'react';
import { AddDocumentDialog } from '../AddDocumentDialog';
import { Button } from '../Button';
import { DocumentRow } from '../DocumentRow';
import type { DocumentItem, DocumentType } from '../documentTypes';
import { SectionCard } from '../SectionCard';
import { GroupTitle } from './PageHeader';
import styles from './SectionForms.module.css';

const INITIAL_DOCUMENTS: DocumentItem[] = [
  {
    id: 'resume-sample',
    type: 'resume',
    name: 'Alex_Morgan_Resume_2026.pdf',
    isDefault: true,
  },
  {
    id: 'cover-letter-sample',
    type: 'base_cover_letter',
    name: 'Alex_Morgan_Cover_Letter.pdf',
  },
];

export function DocumentsSection() {
  const [documents, setDocuments] = useState<DocumentItem[]>(INITIAL_DOCUMENTS);
  const [isAddOpen, setIsAddOpen] = useState(false);

  const handleAddDocument = (document: {
    type: DocumentType;
    name: string;
    isDefault: boolean;
  }) => {
    setDocuments((current) => [
      ...current.map((item) =>
        document.isDefault && item.type === 'resume'
          ? { ...item, isDefault: false }
          : item,
      ),
      {
        id: crypto.randomUUID(),
        type: document.type,
        name: document.name,
        isDefault: document.isDefault,
      },
    ]);
  };

  const handleDelete = (id: string) => {
    setDocuments((current) => current.filter((document) => document.id !== id));
  };

  const handleDefaultChange = (id: string, isDefault: boolean) => {
    setDocuments((current) =>
      current.map((document) => {
        if (document.id === id) return { ...document, isDefault };
        if (isDefault && document.type === 'resume') {
          return { ...document, isDefault: false };
        }
        return document;
      }),
    );
  };

  return (
    <>
      <GroupTitle
        title="Documents"
        actions={
          <Button variant="ghost" size="small">
            Clear section
          </Button>
        }
      />
      <SectionCard>
        <p className={styles.notice}>
          PDF files up to 10 MB. Upload a file and choose its type; resumes can
          be marked as the default.
        </p>
        {documents.map((document) => (
          <DocumentRow
            key={document.id}
            document={document}
            onDelete={() => handleDelete(document.id)}
            onDefaultChange={(isDefault) =>
              handleDefaultChange(document.id, isDefault)
            }
          />
        ))}
        <div className={styles.addRow}>
          <Button size="small" onClick={() => setIsAddOpen(true)}>
            + Add document
          </Button>
        </div>
      </SectionCard>
      {isAddOpen && (
        <AddDocumentDialog
          onClose={() => setIsAddOpen(false)}
          onAdd={handleAddDocument}
        />
      )}
    </>
  );
}
