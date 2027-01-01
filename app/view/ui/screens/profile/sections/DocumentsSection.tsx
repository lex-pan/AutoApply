import { useState } from 'react';
import { AddDocumentDialog } from '../../../components/documents/AddDocumentDialog';
import { Button } from '../../../components/form/Button';
import { DocumentRow } from '../../../components/documents/DocumentRow';
import type { DocumentItem, DocumentType } from '../../../data/documentTypes';
import { SectionCard } from '../../../components/layout/SectionCard';
import { GroupTitle } from '../../../components/layout/PageHeader';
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
  }) => {
    const isResume = document.type === 'resume';
    setDocuments((current) => [
      ...current.map((item) =>
        isResume && item.type === 'resume'
          ? { ...item, isDefault: false }
          : item,
      ),
      {
        id: crypto.randomUUID(),
        type: document.type,
        name: document.name,
        isDefault: isResume,
      },
    ]);
  };

  const handleDelete = (id: string) => {
    setDocuments((current) => {
      const deleted = current.find((document) => document.id === id);
      const remaining = current.filter((document) => document.id !== id);
      if (deleted?.type !== 'resume' || !deleted.isDefault) {
        return remaining;
      }
      const nextDefaultIndex = remaining.findIndex(
        (document) => document.type === 'resume',
      );
      if (nextDefaultIndex === -1) return remaining;
      return remaining.map((document, index) =>
        index === nextDefaultIndex
          ? { ...document, isDefault: true }
          : document,
      );
    });
  };

  const handleDefaultChange = (id: string) => {
    setDocuments((current) =>
      current.map((document) => {
        if (document.id === id) return { ...document, isDefault: true };
        if (document.type === 'resume') {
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
          PDF files up to 10 MB. At least one resume is required; uploading a
          resume makes it the default (a newer upload replaces the default).
        </p>
        {documents.map((document) => (
          <DocumentRow
            key={document.id}
            document={document}
            onDelete={() => handleDelete(document.id)}
            onDefaultChange={() => handleDefaultChange(document.id)}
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
