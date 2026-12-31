import { Button } from './Button';
import { getDocumentTypeLabel, type DocumentItem } from './documentTypes';
import styles from './DocumentRow.module.css';

interface DocumentRowProps {
  document: DocumentItem;
  onDelete: () => void;
  onDefaultChange: (isDefault: boolean) => void;
}

export function DocumentRow({
  document,
  onDelete,
  onDefaultChange,
}: DocumentRowProps) {
  return (
    <div className={styles.doc}>
      <span className={styles.icon} aria-hidden="true">
        <svg
          viewBox="0 0 16 16"
          width="16"
          height="16"
          fill="none"
          focusable="false"
        >
          <path
            d="M4 1.75h5.25L12.5 5v9.25H4V1.75Z"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          <path
            d="M9 1.75V5.25h3.5"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <div className={styles.info}>
        <span className={styles.name}>{document.name}</span>
        <span className={styles.meta}>
          {getDocumentTypeLabel(document.type)} · PDF
        </span>
      </div>
      {document.type === 'resume' && (
        <label className={styles.defaultCheck}>
          <input
            type="checkbox"
            checked={document.isDefault ?? false}
            onChange={(event) => onDefaultChange(event.target.checked)}
          />
          Default
        </label>
      )}
      <Button variant="danger" size="small" onClick={onDelete}>
        Delete
      </Button>
    </div>
  );
}
