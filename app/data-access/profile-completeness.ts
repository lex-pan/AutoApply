import type { UserProfile } from './schema/profile';

export interface ProfileDocumentSummary {
  readonly type: string;
}

export interface MissingProfileRequirement {
  readonly key: string;
  readonly label: string;
  readonly recordId?: string;
}

export interface ProfileCompleteness {
  readonly complete: boolean;
  readonly missing: readonly MissingProfileRequirement[];
}

const isAnswered = (value: unknown): boolean =>
  value !== null && value !== undefined;

const REQUIRED_PROFILE_FIELDS: readonly {
  readonly key: string;
  readonly label: string;
  readonly get: (profile: UserProfile) => unknown;
}[] = [
  {
    key: 'name.first',
    label: 'First name',
    get: (profile) => profile.name.first,
  },
  {
    key: 'name.last',
    label: 'Last name',
    get: (profile) => profile.name.last,
  },
  {
    key: 'contact.email',
    label: 'Email',
    get: (profile) => profile.contact.email,
  },
  {
    key: 'contact.phone',
    label: 'Phone',
    get: (profile) => profile.contact.phone,
  },
  {
    key: 'address.line1',
    label: 'Address line 1',
    get: (profile) => profile.address.line1,
  },
  {
    key: 'address.city',
    label: 'City',
    get: (profile) => profile.address.city,
  },
  {
    key: 'address.state',
    label: 'State / province',
    get: (profile) => profile.address.state,
  },
  {
    key: 'address.postalCode',
    label: 'Postal code',
    get: (profile) => profile.address.postalCode,
  },
  {
    key: 'address.country',
    label: 'Country',
    get: (profile) => profile.address.country,
  },
  {
    key: 'preferences.desiredSalary',
    label: 'Desired salary',
    get: (profile) => profile.preferences.desiredSalary,
  },
  {
    key: 'preferences.willingToRelocate',
    label: 'Willing to relocate',
    get: (profile) => profile.preferences.willingToRelocate,
  },
  {
    key: 'preferences.travelPercent',
    label: 'Travel %',
    get: (profile) => profile.preferences.travelPercent,
  },
  {
    key: 'preferences.noticePeriod',
    label: 'Notice period',
    get: (profile) => profile.preferences.noticePeriod,
  },
  {
    key: 'preferences.earliestStartDate',
    label: 'Earliest start date',
    get: (profile) => profile.preferences.earliestStartDate,
  },
  {
    key: 'preferences.desiredJobTypes',
    label: 'Desired job types / titles',
    get: (profile) => profile.preferences.desiredJobTypes,
  },
  {
    key: 'sensitive.criminalHistory.convicted',
    label: 'Criminal history answer',
    get: (profile) => profile.sensitive.criminalHistory.convicted,
  },
];

export function getProfileCompleteness(
  profile: UserProfile,
  documents: readonly ProfileDocumentSummary[] = [],
): ProfileCompleteness {
  const missing: MissingProfileRequirement[] = [];

  for (const field of REQUIRED_PROFILE_FIELDS) {
    if (!isAnswered(field.get(profile))) {
      missing.push({ key: field.key, label: field.label });
    }
  }

  for (const entry of profile.work) {
    if (!isAnswered(entry.startDate)) {
      missing.push({
        key: 'work[].startDate',
        label: 'Start date',
        recordId: entry.id,
      });
    }
    if (entry.current !== true && !isAnswered(entry.endDate)) {
      missing.push({
        key: 'work[].endDate',
        label: 'End date',
        recordId: entry.id,
      });
    }
  }

  for (const entry of profile.education) {
    if (!isAnswered(entry.startDate)) {
      missing.push({
        key: 'education[].startDate',
        label: 'Start date',
        recordId: entry.id,
      });
    }
    if (entry.current !== true && !isAnswered(entry.endDate)) {
      missing.push({
        key: 'education[].endDate',
        label: 'End date',
        recordId: entry.id,
      });
    }
  }

  if (profile.authorization.citizenships.length === 0) {
    missing.push({
      key: 'authorization.citizenships',
      label: 'Citizenship',
    });
  }

  const authorizationEntries = profile.authorization.entries;
  if (authorizationEntries.length === 0) {
    missing.push({
      key: 'authorization.entries',
      label: 'At least one authorization entry',
    });
  }

  for (const entry of authorizationEntries) {
    if (!isAnswered(entry.country)) {
      missing.push({
        key: 'authorization.entries[].country',
        label: 'Authorization country',
        recordId: entry.id,
      });
    }
    if (entry.status === null) {
      missing.push({
        key: 'authorization.entries[].status',
        label: 'Authorization status',
        recordId: entry.id,
      });
    } else if (
      entry.status !== 'citizen' &&
      entry.status !== 'permanent_resident'
    ) {
      if (entry.authorizedWithoutSponsorship === null) {
        missing.push({
          key: 'authorization.entries[].authorizedWithoutSponsorship',
          label: 'Authorized without sponsorship',
          recordId: entry.id,
        });
      }
      if (entry.requiresSponsorshipNow === null) {
        missing.push({
          key: 'authorization.entries[].requiresSponsorshipNow',
          label: 'Requires sponsorship now',
          recordId: entry.id,
        });
      }
      if (entry.requiresSponsorshipInFuture === null) {
        missing.push({
          key: 'authorization.entries[].requiresSponsorshipInFuture',
          label: 'Requires sponsorship in the future',
          recordId: entry.id,
        });
      }
    }
  }

  if (profile.languages.length === 0) {
    missing.push({
      key: 'languages[].language',
      label: 'At least one language entry',
    });
  }

  for (const language of profile.languages) {
    if (!isAnswered(language.language)) {
      missing.push({
        key: 'languages[].language',
        label: 'Language',
        recordId: language.id,
      });
    }
    if (language.proficiency === null) {
      missing.push({
        key: 'languages[].proficiency',
        label: 'Proficiency level',
        recordId: language.id,
      });
    }
  }

  if (!documents.some((document) => document.type === 'resume')) {
    missing.push({
      key: 'documents.resume',
      label: 'At least one resume document',
    });
  }

  return { complete: missing.length === 0, missing };
}
