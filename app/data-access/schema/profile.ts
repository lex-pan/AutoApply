import { z } from 'zod';
import { COUNTRIES } from '../../shared/countries';

export const countrySchema = z.enum(COUNTRIES);

const normalizeText = (value: unknown): unknown => {
  if (value === undefined || value === null) return null;
  if (typeof value !== 'string') return value;
  const trimmed = value.trim();
  return trimmed === '' ? null : trimmed;
};

export const nullableTextSchema = z
  .preprocess(normalizeText, z.string().nullable())
  .default(null);

export const nullableEmailSchema = z
  .preprocess(normalizeText, z.string().email().nullable())
  .default(null);

export const nullableNumberSchema = z
  .preprocess((value) => {
    if (value === undefined || value === null) return null;
    if (typeof value === 'string' && value.trim() === '') return null;
    return value;
  }, z.number().nullable())
  .default(null);

const nullableBooleanSchema = z.boolean().nullable().default(null);

export const recordIdSchema = z.string().min(1);

const structuredDateObjectSchema = z
  .object({
    day: z.number().int().min(1).max(31),
    month: z.number().int().min(1).max(12),
    year: z.number().int().min(1900).max(2100),
  })
  .refine(
    ({ day, month, year }) => {
      const date = new Date(Date.UTC(year, month - 1, day));
      return (
        date.getUTCFullYear() === year &&
        date.getUTCMonth() === month - 1 &&
        date.getUTCDate() === day
      );
    },
    { message: 'Invalid date' },
  );

export const nullableDateSchema = structuredDateObjectSchema
  .nullable()
  .default(null);

export const yesNoSchema = z.enum(['yes', 'no']);

export const selfIdYesNoSchema = z.enum(['yes', 'no', 'prefer_not_to_say']);

export const authorizationStatusSchema = z.enum([
  'citizen',
  'permanent_resident',
  'temporary_resident',
  'other',
  'prefer_not_to_say',
]);

export const languageProficiencySchema = z.enum([
  'basic',
  'conversational',
  'professional',
  'fluent',
  'native',
]);

export const securityClearanceLevelSchema = z.enum([
  'none',
  'public_trust',
  'confidential',
  'secret',
  'top_secret',
  'other',
]);

export const raceEthnicitySchema = z.enum([
  'Black',
  'Chinese',
  'Filipino',
  'Indigenous',
  'Japanese',
  'Korean',
  'Latin American',
  'Mixed',
  'Native Hawaiian or Other Pacific Islander',
  'Other',
  'Prefer not to say',
  'South Asian (e.g., East Indian, Pakistani, Sri Lankan, Indo-Caribbean, etc.)',
  'Southeast Asian (e.g., Vietnamese, Cambodian, Laotian, Thai, etc.)',
  'South West Asia and North Africa (e.g., Morocco, Syria, Iran, etc.)',
  'White',
]);

export const genderSchema = z.enum([
  'woman',
  'man',
  'non_binary',
  'other',
  'prefer_not_to_say',
]);

export const sexSchema = z.enum(['female', 'male', 'prefer_not_to_say']);

export const sexualOrientationSchema = z.enum([
  'heterosexual_straight',
  'gay',
  'lesbian',
  'bisexual',
  'queer',
  'asexual',
  'other',
  'prefer_not_to_say',
]);

export const relationTypeSchema = z.enum([
  'parent',
  'sibling',
  'cousin',
  'spouse_partner',
  'friend',
  'government_public_official',
  'employer_personnel',
  'other',
]);

export const obligationTypeSchema = z.enum([
  'non_compete',
  'non_solicit',
  'confidentiality',
]);

export const workExperienceSchema = z.object({
  id: recordIdSchema,
  company: nullableTextSchema,
  title: nullableTextSchema,
  location: nullableTextSchema,
  startDate: nullableDateSchema,
  endDate: nullableDateSchema,
  current: nullableBooleanSchema,
  description: nullableTextSchema,
});

export const educationSchema = z.object({
  id: recordIdSchema,
  institution: nullableTextSchema,
  degree: nullableTextSchema,
  fieldOfStudy: nullableTextSchema,
  startDate: nullableDateSchema,
  endDate: nullableDateSchema,
  current: nullableBooleanSchema,
  gpa: nullableTextSchema,
});

export const authorizationEntrySchema = z.object({
  id: recordIdSchema,
  country: nullableTextSchema,
  status: authorizationStatusSchema.nullable().default(null),
  authorizedWithoutSponsorship: yesNoSchema.nullable().default(null),
  requiresSponsorshipNow: yesNoSchema.nullable().default(null),
  requiresSponsorshipInFuture: yesNoSchema.nullable().default(null),
});

export const securityClearanceSchema = z.object({
  id: recordIdSchema,
  country: nullableTextSchema,
  level: securityClearanceLevelSchema.nullable().default(null),
});

export const languageSchema = z.object({
  id: recordIdSchema,
  language: nullableTextSchema,
  proficiency: languageProficiencySchema.nullable().default(null),
});

export const projectSchema = z.object({
  id: recordIdSchema,
  name: nullableTextSchema,
  description: nullableTextSchema,
  links: nullableTextSchema,
});

export const certificationSchema = z.object({
  id: recordIdSchema,
  name: nullableTextSchema,
  issuer: nullableTextSchema,
  issueDate: nullableDateSchema,
  expiryDate: nullableDateSchema,
  credentialId: nullableTextSchema,
});

export const relationSchema = z.object({
  id: recordIdSchema,
  relationType: relationTypeSchema.nullable().default(null),
  name: nullableTextSchema,
  organization: nullableTextSchema,
  capacity: nullableTextSchema,
});

export const obligationSchema = z.object({
  id: recordIdSchema,
  type: obligationTypeSchema.nullable().default(null),
  company: nullableTextSchema,
  details: nullableTextSchema,
});

export const nameSchema = z.object({
  first: nullableTextSchema,
  preferred: nullableTextSchema,
  middle: nullableTextSchema,
  last: nullableTextSchema,
});

export const contactSchema = z.object({
  email: nullableEmailSchema,
  phone: nullableTextSchema,
});

export const addressSchema = z.object({
  line1: nullableTextSchema,
  line2: nullableTextSchema,
  city: nullableTextSchema,
  state: nullableTextSchema,
  postalCode: nullableTextSchema,
  country: nullableTextSchema,
});

export const linksSchema = z.object({
  linkedin: nullableTextSchema,
  github: nullableTextSchema,
  website: nullableTextSchema,
});

export const authorizationSchema = z.object({
  citizenships: z.array(countrySchema).default([]),
  entries: z.array(authorizationEntrySchema).default([]),
  securityClearances: z.array(securityClearanceSchema).default([]),
});

export const preferencesSchema = z.object({
  desiredSalary: nullableNumberSchema,
  preferredLocations: nullableTextSchema,
  willingToRelocate: nullableBooleanSchema,
  travelPercent: nullableNumberSchema,
  noticePeriod: nullableTextSchema,
  earliestStartDate: nullableDateSchema,
  desiredJobTypes: nullableTextSchema,
});

export const voluntarySelfIdSchema = z.object({
  raceEthnicity: raceEthnicitySchema.nullable().default(null),
  minorityStatus: selfIdYesNoSchema.nullable().default(null),
  gender: genderSchema.nullable().default(null),
  sex: sexSchema.nullable().default(null),
  disability: selfIdYesNoSchema.nullable().default(null),
  veteranStatus: selfIdYesNoSchema.nullable().default(null),
  sexualOrientation: sexualOrientationSchema.nullable().default(null),
});

export const criminalHistorySchema = z.object({
  convicted: yesNoSchema.nullable().default(null),
  details: nullableTextSchema,
});

export const sensitiveSchema = z.object({
  voluntarySelfId: voluntarySelfIdSchema.prefault({}),
  pronouns: nullableTextSchema,
  relations: z.array(relationSchema).default([]),
  obligations: z.array(obligationSchema).default([]),
  criminalHistory: criminalHistorySchema.prefault({}),
});

export const userProfileSchema = z.object({
  name: nameSchema.prefault({}),
  contact: contactSchema.prefault({}),
  address: addressSchema.prefault({}),
  links: linksSchema.prefault({}),
  work: z.array(workExperienceSchema).default([]),
  authorization: authorizationSchema.prefault({}),
  education: z.array(educationSchema).default([]),
  skills: nullableTextSchema,
  languages: z.array(languageSchema).default([]),
  projects: z.array(projectSchema).default([]),
  certifications: z.array(certificationSchema).default([]),
  preferences: preferencesSchema.prefault({}),
  sensitive: sensitiveSchema.prefault({}),
});

export type UserProfile = z.infer<typeof userProfileSchema>;
export type UserProfileInput = z.input<typeof userProfileSchema>;

export function createEmptyUserProfile(): UserProfile {
  return userProfileSchema.parse({});
}
