import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type MouseEvent,
} from 'react';
import { Button } from './Button';
import { DOCUMENT_TYPES, type DocumentType } from './documentTypes';
import styles from './AddDocumentDialog.module.css';

interface AddDocumentDialogProps {
  onClose: () => void;
  onAdd: (document: {
    type: DocumentType;
    name: string;
    isDefault: boolean;
  }) => void;
}

export function AddDocumentDialog({ onClose, onAdd }: AddDocumentDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [type, setType] = useState<DocumentType>('resume');
  const [name, setName] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [isDefault, setIsDefault] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);

  const handleFileChange = (nextFile: File | null) => {
    setFile(nextFile);
    setError('');
    if (!nextFile) return;
    setName((current) =>
      current.trim() === '' || current === file?.name ? nextFile.name : current,
    );
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!file) {
      setError('Choose a PDF file to upload.');
      return;
    }
    const isPdf =
      file.type === 'application/pdf' ||
      file.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      setError('Only PDF files can be uploaded.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('PDF files must be 10 MB or smaller.');
      return;
    }
    const finalName = name.trim() || file.name;
    onAdd({
      type,
      name: finalName,
      isDefault: type === 'resume' && isDefault,
    });
    onClose();
  };

  const handleDialogClick = (event: MouseEvent<HTMLDialogElement>) => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const rect = dialog.getBoundingClientRect();
    const isInside =
      event.clientX >= rect.left &&
      event.clientX <= rect.right &&
      event.clientY >= rect.top &&
      event.clientY <= rect.bottom;
    if (!isInside) onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby="add-document-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={handleDialogClick}
    >
      <div className={styles.header}>
        <h2 id="add-document-title" className={styles.title}>
          Add document
        </h2>
      </div>
      <form className={styles.form} onSubmit={handleSubmit}>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="doc-type">
            Type
          </label>
          <select
            id="doc-type"
            className={styles.control}
            value={type}
            onChange={(event) => {
              const nextType = event.target.value as DocumentType;
              setType(nextType);
              if (nextType !== 'resume') setIsDefault(false);
            }}
          >
            {DOCUMENT_TYPES.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="doc-file">
            PDF file
          </label>
          <input
            id="doc-file"
            className={styles.fileInput}
            type="file"
            accept="application/pdf,.pdf"
            onChange={(event) =>
              handleFileChange(event.target.files?.[0] ?? null)
            }
          />
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="doc-name">
            Document name
          </label>
          <input
            id="doc-name"
            className={styles.control}
            value={name}
            placeholder="Auto-filled from the file name"
            onChange={(event) => setName(event.target.value)}
          />
        </div>

        {type === 'resume' && (
          <label className={styles.checkbox}>
            <input
              type="checkbox"
              checked={isDefault}
              onChange={(event) => setIsDefault(event.target.checked)}
            />
            Set as default resume
          </label>
        )}

        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}

        <div className={styles.actions}>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary">
            Add document
          </Button>
        </div>
      </form>
    </dialog>
  );
}
