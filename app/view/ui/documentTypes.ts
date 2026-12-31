export const DOCUMENT_TYPES = [
  { value: 'resume', label: 'Resume' },
  { value: 'base_cover_letter', label: 'Base cover letter' },
  { value: 'transcript', label: 'Transcript' },
  { value: 'certificate_license', label: 'Certificate / license' },
  { value: 'portfolio', label: 'Portfolio' },
  { value: 'writing_sample', label: 'Writing sample' },
  { value: 'visa_work_auth', label: 'Visa / work authorization' },
  { value: 'recommendation_letter', label: 'Recommendation letter' },
  { value: 'degree_verification', label: 'Degree verification' },
  { value: 'other', label: 'Other' },
] as const;

export type DocumentType = (typeof DOCUMENT_TYPES)[number]['value'];

export interface DocumentItem {
  id: string;
  type: DocumentType;
  name: string;
  isDefault?: boolean;
}

export function getDocumentTypeLabel(type: DocumentType): string {
  return DOCUMENT_TYPES.find((option) => option.value === type)?.label ?? type;
}
