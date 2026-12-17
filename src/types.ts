export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export type Gender = 'Female' | 'Male';
export type MaritalStatus = 'Never Married' | 'Divorced' | 'Widowed' | 'Awaiting Divorce';
export type ProfileStatus = 'pending_review' | 'active' | 'paused';
export type InterestStatus = 'pending' | 'accepted' | 'declined';
export type InquiryPlan =
  | 'General Inquiry'
  | 'Free Registration'
  | 'Silver Family Plan'
  | 'Gold Assisted Plan'
  | 'Platinum Priority Plan';
export type InquiryStatus = 'new' | 'contacted' | 'resolved';

export interface MatrimonialProfile {
  id: string;
  ownerId: string;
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
  verified: boolean;
  featured: boolean;
  status: ProfileStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
  isFallbackSample?: boolean;
}

export interface PrivateContact {
  ownerId: string;
  phone: string;
  email: string;
  guardianName: string;
  address: string;
  updatedAt?: unknown;
}

export interface MatchInterest {
  id: string;
  senderUid: string;
  receiverUid: string;
  senderProfileId: string;
  receiverProfileId: string;
  senderName: string;
  receiverName: string;
  message: string;
  status: InterestStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ShortlistItem {
  id: string;
  userId: string;
  profileId: string;
  profileName: string;
  profileCity: string;
  profileOccupation: string;
  createdAt?: unknown;
}

export interface SuccessStory {
  id: string;
  coupleNames: string;
  story: string;
  location: string;
  weddingDate: string;
  createdAt?: unknown;
}

export interface BureauInquiry {
  id: string;
  name: string;
  phone: string;
  email: string;
  city: string;
  plan: InquiryPlan;
  message: string;
  status: InquiryStatus;
  createdAt?: unknown;
}

export interface SearchFilters {
  lookingFor: 'Any' | 'Bride' | 'Groom';
  minAge: number;
  maxAge: number;
  religion: string;
  cityOrState: string;
  verifiedOnly: boolean;
}

export type ActiveView = 'home' | 'profiles' | 'about' | 'membership' | 'contact' | 'portal' | 'admin';
