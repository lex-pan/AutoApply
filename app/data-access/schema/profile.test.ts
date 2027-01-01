import { describe, expect, it } from 'vitest';
import { createEmptyUserProfile, userProfileSchema } from './profile';

describe('userProfileSchema', () => {
  it('accepts an empty draft profile and returns the full null skeleton', () => {
    const profile = userProfileSchema.parse({});

    expect(profile.name).toEqual({
      first: null,
      preferred: null,
      middle: null,
      last: null,
    });
    expect(profile.contact).toEqual({ email: null, phone: null });
    expect(profile.address).toEqual({
      line1: null,
      line2: null,
      city: null,
      state: null,
      postalCode: null,
      country: null,
    });
    expect(profile.links).toEqual({
      linkedin: null,
      github: null,
      website: null,
    });
    expect(profile.work).toEqual([]);
    expect(profile.authorization).toEqual({
      citizenships: [],
      entries: [],
      securityClearances: [],
    });
    expect(profile.education).toEqual([]);
    expect(profile.skills).toBeNull();
    expect(profile.languages).toEqual([]);
    expect(profile.projects).toEqual([]);
    expect(profile.certifications).toEqual([]);
    expect(profile.preferences).toEqual({
      desiredSalary: null,
      preferredLocations: null,
      willingToRelocate: null,
      travelPercent: null,
      noticePeriod: null,
      earliestStartDate: null,
      desiredJobTypes: null,
    });
    expect(profile.sensitive.voluntarySelfId.raceEthnicity).toBeNull();
    expect(profile.sensitive.voluntarySelfId.gender).toBeNull();
    expect(profile.sensitive.pronouns).toBeNull();
    expect(profile.sensitive.relations).toEqual([]);
    expect(profile.sensitive.obligations).toEqual([]);
    expect(profile.sensitive.criminalHistory).toEqual({
      convicted: null,
      details: null,
    });
    expect(createEmptyUserProfile()).toEqual(profile);
  });

  it('trims text and normalizes empty strings to null', () => {
    const profile = userProfileSchema.parse({
      name: { first: '  Alex  ', middle: '   ' },
      skills: '   ',
      contact: { email: '  ' },
    });

    expect(profile.name.first).toBe('Alex');
    expect(profile.name.middle).toBeNull();
    expect(profile.skills).toBeNull();
    expect(profile.contact.email).toBeNull();
  });

  it('rejects an invalid email but allows it to be unanswered', () => {
    expect(
      userProfileSchema.safeParse({ contact: { email: 'not-an-email' } })
        .success,
    ).toBe(false);
    expect(
      userProfileSchema.safeParse({ contact: { email: null } }).success,
    ).toBe(true);
  });

  it('keeps explicit no, false, and zero distinct from null', () => {
    const profile = userProfileSchema.parse({
      preferences: { willingToRelocate: false, travelPercent: 0 },
      sensitive: { criminalHistory: { convicted: 'no' } },
    });

    expect(profile.preferences.willingToRelocate).toBe(false);
    expect(profile.preferences.travelPercent).toBe(0);
    expect(profile.sensitive.criminalHistory.convicted).toBe('no');

    const empty = userProfileSchema.parse({});
    expect(empty.preferences.willingToRelocate).toBeNull();
    expect(empty.sensitive.criminalHistory.convicted).toBeNull();
  });

  it('validates structured dates and allows null', () => {
    const valid = userProfileSchema.safeParse({
      work: [
        {
          id: 'work-1',
          startDate: { day: 15, month: 3, year: 2022 },
        },
      ],
    });
    expect(valid.success).toBe(true);

    const invalid = userProfileSchema.safeParse({
      work: [
        {
          id: 'work-1',
          startDate: { day: 30, month: 2, year: 2026 },
        },
      ],
    });
    expect(invalid.success).toBe(false);

    const emptyDate = userProfileSchema.parse({
      work: [{ id: 'work-1', startDate: null }],
    });
    expect(emptyDate.work[0]?.startDate).toBeNull();
  });

  it('requires stable ids on repeated records', () => {
    expect(
      userProfileSchema.safeParse({ work: [{ company: 'Acme' }] }).success,
    ).toBe(false);
    expect(
      userProfileSchema.safeParse({ work: [{ id: 'work-1' }] }).success,
    ).toBe(true);
  });

  it('accepts the fixed race/ethnicity option list', () => {
    const profile = userProfileSchema.parse({
      sensitive: {
        voluntarySelfId: {
          raceEthnicity: 'Chinese',
        },
      },
    });

    expect(profile.sensitive.voluntarySelfId.raceEthnicity).toBe('Chinese');

    expect(
      userProfileSchema.safeParse({
        sensitive: { voluntarySelfId: { raceEthnicity: 'Mixed' } },
      }).success,
    ).toBe(true);

    expect(
      userProfileSchema.safeParse({
        sensitive: {
          voluntarySelfId: {
            raceEthnicity: 'Native Hawaiian or Other Pacific Islander',
          },
        },
      }).success,
    ).toBe(true);

    expect(
      userProfileSchema.safeParse({
        sensitive: {
          voluntarySelfId: {
            raceEthnicity: 'Han',
          },
        },
      }).success,
    ).toBe(false);
  });

  it('accepts multiple citizenships from the country list and rejects unknown countries', () => {
    const profile = userProfileSchema.parse({
      authorization: { citizenships: ['Canada', 'Iran'] },
    });

    expect(profile.authorization.citizenships).toEqual(['Canada', 'Iran']);
    expect(
      userProfileSchema.safeParse({
        authorization: { citizenships: ['Atlantis'] },
      }).success,
    ).toBe(false);
  });

  it('accepts conditional authorization follow-ups', () => {
    const profile = userProfileSchema.parse({
      authorization: {
        citizenships: ['Canada'],
        entries: [
          {
            id: 'auth-1',
            country: 'Canada',
            status: 'temporary_resident',
            authorizedWithoutSponsorship: 'no',
            requiresSponsorshipNow: 'yes',
            requiresSponsorshipInFuture: 'yes',
          },
        ],
      },
    });

    expect(profile.authorization.entries[0]?.requiresSponsorshipNow).toBe(
      'yes',
    );
  });
});
