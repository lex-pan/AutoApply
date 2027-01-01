import { describe, expect, it } from 'vitest';
import { getProfileCompleteness } from './profile-completeness';
import { userProfileSchema } from './schema/profile';

const resume = [{ type: 'resume' }];

function makeCompleteProfile() {
  return userProfileSchema.parse({
    name: { first: 'Alex', last: 'Morgan' },
    contact: { email: 'alex@example.com', phone: '+1 555 010 1234' },
    address: {
      line1: '123 Example Street',
      city: 'Seattle',
      state: 'WA',
      postalCode: '98101',
      country: 'United States',
    },
    authorization: {
      citizenships: ['United States'],
      entries: [
        {
          id: 'auth-1',
          country: 'United States',
          status: 'citizen',
        },
      ],
    },
    languages: [{ id: 'lang-1', language: 'English', proficiency: 'native' }],
    preferences: {
      desiredSalary: 120000,
      willingToRelocate: false,
      travelPercent: 0,
      noticePeriod: '2 weeks',
      earliestStartDate: { day: 1, month: 6, year: 2027 },
      desiredJobTypes: 'Software Engineer',
    },
    sensitive: {
      criminalHistory: { convicted: 'no' },
    },
  });
}

describe('getProfileCompleteness', () => {
  it('reports missing requirements for an empty profile', () => {
    const result = getProfileCompleteness(userProfileSchema.parse({}));

    expect(result.complete).toBe(false);
    expect(result.missing.map((item) => item.key)).toEqual(
      expect.arrayContaining([
        'name.first',
        'name.last',
        'contact.email',
        'contact.phone',
        'address.line1',
        'address.city',
        'address.state',
        'address.postalCode',
        'address.country',
        'preferences.desiredSalary',
        'preferences.willingToRelocate',
        'preferences.travelPercent',
        'preferences.noticePeriod',
        'preferences.earliestStartDate',
        'preferences.desiredJobTypes',
        'sensitive.criminalHistory.convicted',
        'authorization.citizenships',
        'authorization.entries',
        'languages[].language',
        'documents.resume',
      ]),
    );
  });

  it('requires at least one citizenship', () => {
    const profile = makeCompleteProfile();
    profile.authorization.citizenships = [];

    expect(getProfileCompleteness(profile, resume).missing).toContainEqual({
      key: 'authorization.citizenships',
      label: 'Citizenship',
    });
  });

  it('passes with all required fields, false/zero answers, and a resume', () => {
    const result = getProfileCompleteness(makeCompleteProfile(), resume);

    expect(result).toEqual({ complete: true, missing: [] });
  });

  it('requires a resume document', () => {
    const noDocuments = getProfileCompleteness(makeCompleteProfile(), []);
    expect(noDocuments.missing.map((item) => item.key)).toContain(
      'documents.resume',
    );

    const nonResume = getProfileCompleteness(makeCompleteProfile(), [
      { type: 'base_cover_letter' },
    ]);
    expect(nonResume.missing.map((item) => item.key)).toContain(
      'documents.resume',
    );
  });

  it('requires all follow-ups when an authorization status is not immediate', () => {
    const profile = makeCompleteProfile();
    profile.authorization.entries = [
      {
        id: 'auth-1',
        country: 'Canada',
        status: 'temporary_resident',
        authorizedWithoutSponsorship: null,
        requiresSponsorshipNow: null,
        requiresSponsorshipInFuture: null,
      },
    ];

    const missingBefore = getProfileCompleteness(profile, resume);
    expect(missingBefore.complete).toBe(false);
    expect(missingBefore.missing.map((item) => item.key)).toEqual(
      expect.arrayContaining([
        'authorization.entries[].authorizedWithoutSponsorship',
        'authorization.entries[].requiresSponsorshipNow',
        'authorization.entries[].requiresSponsorshipInFuture',
      ]),
    );

    profile.authorization.entries = [
      {
        id: 'auth-1',
        country: 'Canada',
        status: 'temporary_resident',
        authorizedWithoutSponsorship: 'no',
        requiresSponsorshipNow: 'yes',
        requiresSponsorshipInFuture: 'yes',
      },
    ];
    expect(getProfileCompleteness(profile, resume).complete).toBe(true);
  });

  it('requires language and proficiency on every language entry', () => {
    const profile = makeCompleteProfile();
    profile.languages = [
      { id: 'lang-1', language: 'English', proficiency: null },
      { id: 'lang-2', language: null, proficiency: 'fluent' },
    ];

    const result = getProfileCompleteness(profile, resume);
    expect(result.missing).toEqual(
      expect.arrayContaining([
        {
          key: 'languages[].proficiency',
          label: 'Proficiency level',
          recordId: 'lang-1',
        },
        {
          key: 'languages[].language',
          label: 'Language',
          recordId: 'lang-2',
        },
      ]),
    );
  });

  it('requires an explicit criminal history answer', () => {
    const profile = makeCompleteProfile();
    profile.sensitive.criminalHistory.convicted = null;

    expect(getProfileCompleteness(profile, resume).missing).toContainEqual({
      key: 'sensitive.criminalHistory.convicted',
      label: 'Criminal history answer',
    });
  });

  it('requires start dates on work and education entries', () => {
    const profile = makeCompleteProfile();
    profile.work = userProfileSchema.parse({
      work: [{ id: 'work-1', current: true }],
    }).work;
    profile.education = userProfileSchema.parse({
      education: [{ id: 'edu-1', current: true }],
    }).education;

    const result = getProfileCompleteness(profile, resume);
    expect(result.complete).toBe(false);
    expect(result.missing).toEqual(
      expect.arrayContaining([
        {
          key: 'work[].startDate',
          label: 'Start date',
          recordId: 'work-1',
        },
        {
          key: 'education[].startDate',
          label: 'Start date',
          recordId: 'edu-1',
        },
      ]),
    );
    expect(result.missing.map((item) => item.key)).not.toContain(
      'work[].endDate',
    );
    expect(result.missing.map((item) => item.key)).not.toContain(
      'education[].endDate',
    );
  });

  it('requires end dates unless the entry is current', () => {
    const startDate = { day: 1, month: 1, year: 2024 };
    const profile = makeCompleteProfile();
    profile.work = [
      {
        id: 'work-1',
        company: null,
        title: null,
        location: null,
        startDate,
        endDate: null,
        current: false,
        description: null,
      },
      {
        id: 'work-2',
        company: null,
        title: null,
        location: null,
        startDate,
        endDate: null,
        current: true,
        description: null,
      },
    ];
    profile.education = [
      {
        id: 'edu-1',
        institution: null,
        degree: null,
        fieldOfStudy: null,
        startDate,
        endDate: null,
        current: null,
        gpa: null,
      },
    ];

    const result = getProfileCompleteness(profile, resume);
    expect(result.missing).toEqual(
      expect.arrayContaining([
        {
          key: 'work[].endDate',
          label: 'End date',
          recordId: 'work-1',
        },
        {
          key: 'education[].endDate',
          label: 'End date',
          recordId: 'edu-1',
        },
      ]),
    );
    expect(result.missing).not.toContainEqual({
      key: 'work[].endDate',
      label: 'End date',
      recordId: 'work-2',
    });
  });
});
