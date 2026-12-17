import type { InquiryPlan, MaritalStatus, Gender } from '../types';

export const BLUEPRINT_LIMITS = {
  idPattern: /^[a-zA-Z0-9_-]+$/,
  idMax: 128,
  fullNameMin: 2,
  fullNameMax: 80,
  heightMin: 2,
  heightMax: 20,
  religionMin: 2,
  religionMax: 40,
  communityMax: 60,
  motherTongueMin: 2,
  motherTongueMax: 40,
  educationMin: 2,
  educationMax: 80,
  occupationMin: 2,
  occupationMax: 80,
  cityMin: 2,
  cityMax: 60,
  stateMin: 2,
  stateMax: 60,
  aboutMax: 800,
  familyDetailsMax: 600,
  partnerExpectationsMax: 600,
  phoneMin: 7,
  phoneMax: 20,
  emailMin: 3,
  emailMax: 120,
  guardianMax: 80,
  addressMax: 200,
  messageMax: 400,
  inquiryMessageMin: 2,
  inquiryMessageMax: 800,
  ageMin: 18,
  ageMax: 75,
} as const;

export const MARITAL_STATUSES: MaritalStatus[] = [
  'Never Married',
  'Divorced',
  'Widowed',
  'Awaiting Divorce',
];

export const RELIGIONS = ['Hindu', 'Muslim', 'Christian', 'Sikh', 'Jain', 'Buddhist', 'Other'];

export const INQUIRY_PLANS: InquiryPlan[] = [
  'General Inquiry',
  'Free Registration',
  'Silver Family Plan',
  'Gold Assisted Plan',
  'Platinum Priority Plan',
];

export function sanitizeText(value: string, maxLength: number): string {
  return value.trim().replace(/\s+/g, ' ').slice(0, maxLength);
}

export function sanitizeMultiline(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

export function validateProfilePayload(input: {
  fullName: string;
  gender: Gender;
  age: number;
  height: string;
  religion: string;
  community: string;
  maritalStatus: MaritalStatus;
  motherTongue: string;
  education: string;
  occupation: string;
  city: string;
  state: string;
  about: string;
  familyDetails: string;
  partnerExpectations: string;
  phone: string;
  email: string;
  guardianName: string;
  address: string;
}): string | null {
  const fullName = sanitizeText(input.fullName, BLUEPRINT_LIMITS.fullNameMax);
  if (fullName.length < BLUEPRINT_LIMITS.fullNameMin) return 'Full name must be at least 2 characters.';
  if (!Number.isInteger(input.age) || input.age < BLUEPRINT_LIMITS.ageMin || input.age > BLUEPRINT_LIMITS.ageMax) {
    return 'Age must be between 18 and 75 years.';
  }
  if (sanitizeText(input.height, BLUEPRINT_LIMITS.heightMax).length < BLUEPRINT_LIMITS.heightMin) {
    return 'Please enter height (for example, 5\'5").';
  }
  if (sanitizeText(input.religion, BLUEPRINT_LIMITS.religionMax).length < BLUEPRINT_LIMITS.religionMin) {
    return 'Please select a religion.';
  }
  if (sanitizeText(input.motherTongue, BLUEPRINT_LIMITS.motherTongueMax).length < BLUEPRINT_LIMITS.motherTongueMin) {
    return 'Please enter mother tongue.';
  }
  if (sanitizeText(input.education, BLUEPRINT_LIMITS.educationMax).length < BLUEPRINT_LIMITS.educationMin) {
    return 'Please enter highest education.';
  }
  if (sanitizeText(input.occupation, BLUEPRINT_LIMITS.occupationMax).length < BLUEPRINT_LIMITS.occupationMin) {
    return 'Please enter occupation or profession.';
  }
  if (sanitizeText(input.city, BLUEPRINT_LIMITS.cityMax).length < BLUEPRINT_LIMITS.cityMin) {
    return 'Please enter city or town.';
  }
  if (sanitizeText(input.state, BLUEPRINT_LIMITS.stateMax).length < BLUEPRINT_LIMITS.stateMin) {
    return 'Please enter state.';
  }
  if (sanitizeText(input.phone, BLUEPRINT_LIMITS.phoneMax).length < BLUEPRINT_LIMITS.phoneMin) {
    return 'Please provide a valid contact phone number (stored privately).';
  }
  if (sanitizeText(input.email, BLUEPRINT_LIMITS.emailMax).length < BLUEPRINT_LIMITS.emailMin) {
    return 'Please provide a valid contact email (stored privately).';
  }
  return null;
}
