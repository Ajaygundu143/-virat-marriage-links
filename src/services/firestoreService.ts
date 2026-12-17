import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  limit,
  serverTimestamp,
  writeBatch,
  onSnapshot,
  type Unsubscribe,
} from 'firebase/firestore';
import { signInWithPopup, signOut } from 'firebase/auth';
import { auth, db, googleProvider } from '../firebase';
import {
  OperationType,
  type FirestoreErrorInfo,
  type MatrimonialProfile,
  type PrivateContact,
  type MatchInterest,
  type ShortlistItem,
  type SuccessStory,
  type BureauInquiry,
  type Gender,
  type MaritalStatus,
  type ProfileStatus,
  type InquiryStatus,
} from '../types';
import { BLUEPRINT_LIMITS, sanitizeMultiline, sanitizeText } from '../utils/validation';

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid ?? null,
      email: auth.currentUser?.email ?? null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
      tenantId: auth.currentUser?.tenantId ?? null,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function signInWithGoogle() {
  return signInWithPopup(auth, googleProvider);
}

export async function logOutUser() {
  return signOut(auth);
}

export async function fetchActiveProfiles(): Promise<MatrimonialProfile[]> {
  const path = 'profiles';
  try {
    const q = query(collection(db, path), where('status', '==', 'active'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<MatrimonialProfile, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllProfilesForAdmin(): Promise<MatrimonialProfile[]> {
  const path = 'profiles';
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<MatrimonialProfile, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchMyProfile(uid: string): Promise<MatrimonialProfile | null> {
  const path = 'profiles';
  try {
    const q = query(collection(db, path), where('ownerId', '==', uid), limit(5));
    const snap = await getDocs(q);
    if (snap.empty) return null;
    const first = snap.docs[0];
    return {
      id: first.id,
      ...(first.data() as Omit<MatrimonialProfile, 'id'>),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchPrivateContact(profileId: string): Promise<PrivateContact | null> {
  const path = `profiles/${profileId}/private/contact`;
  try {
    const snap = await getDoc(doc(db, 'profiles', profileId, 'private', 'contact'));
    if (!snap.exists()) return null;
    return snap.data() as PrivateContact;
  } catch {
    // Expected when viewer does not yet have an accepted contactShare grant
    return null;
  }
}

export async function saveMyProfileAndContact(params: {
  existingProfileId?: string;
  isAdminUser?: boolean;
  existingVerified?: boolean;
  existingFeatured?: boolean;
  existingStatus?: ProfileStatus;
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
}): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error('Authentication required');

  const profileId = params.existingProfileId || `prof_${user.uid}`;
  const profilePath = `profiles/${profileId}`;
  const contactPath = `profiles/${profileId}/private/contact`;

  const cleanProfile = {
    fullName: sanitizeText(params.fullName, BLUEPRINT_LIMITS.fullNameMax),
    gender: params.gender,
    age: Math.max(BLUEPRINT_LIMITS.ageMin, Math.min(BLUEPRINT_LIMITS.ageMax, Math.round(params.age))),
    height: sanitizeText(params.height, BLUEPRINT_LIMITS.heightMax),
    religion: sanitizeText(params.religion, BLUEPRINT_LIMITS.religionMax),
    community: sanitizeText(params.community, BLUEPRINT_LIMITS.communityMax),
    maritalStatus: params.maritalStatus,
    motherTongue: sanitizeText(params.motherTongue, BLUEPRINT_LIMITS.motherTongueMax),
    education: sanitizeText(params.education, BLUEPRINT_LIMITS.educationMax),
    occupation: sanitizeText(params.occupation, BLUEPRINT_LIMITS.occupationMax),
    city: sanitizeText(params.city, BLUEPRINT_LIMITS.cityMax),
    state: sanitizeText(params.state, BLUEPRINT_LIMITS.stateMax),
    about: sanitizeMultiline(params.about, BLUEPRINT_LIMITS.aboutMax),
    familyDetails: sanitizeMultiline(params.familyDetails, BLUEPRINT_LIMITS.familyDetailsMax),
    partnerExpectations: sanitizeMultiline(params.partnerExpectations, BLUEPRINT_LIMITS.partnerExpectationsMax),
  };

  const cleanContact = {
    ownerId: user.uid,
    phone: sanitizeText(params.phone, BLUEPRINT_LIMITS.phoneMax),
    email: sanitizeText(params.email, BLUEPRINT_LIMITS.emailMax),
    guardianName: sanitizeText(params.guardianName, BLUEPRINT_LIMITS.guardianMax),
    address: sanitizeText(params.address, BLUEPRINT_LIMITS.addressMax),
    updatedAt: serverTimestamp(),
  };

  try {
    if (!params.existingProfileId) {
      const batch = writeBatch(db);
      batch.set(doc(db, 'profiles', profileId), {
        ownerId: user.uid,
        ...cleanProfile,
        verified: params.isAdminUser ? true : false,
        featured: false,
        status: params.isAdminUser ? 'active' : 'pending_review',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      batch.set(doc(db, 'profiles', profileId, 'private', 'contact'), cleanContact);
      await batch.commit();
    } else {
      await updateDoc(doc(db, 'profiles', profileId), {
        ...cleanProfile,
        updatedAt: serverTimestamp(),
      });
      const existingContact = await getDoc(doc(db, 'profiles', profileId, 'private', 'contact'));
      if (existingContact.exists()) {
        await updateDoc(doc(db, 'profiles', profileId, 'private', 'contact'), {
          phone: cleanContact.phone,
          email: cleanContact.email,
          guardianName: cleanContact.guardianName,
          address: cleanContact.address,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(doc(db, 'profiles', profileId, 'private', 'contact'), cleanContact);
      }
    }
    return profileId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${profilePath} | ${contactPath}`);
  }
}

export async function toggleOwnProfileVisibility(profileId: string, nextStatus: 'active' | 'paused') {
  const path = `profiles/${profileId}`;
  try {
    await updateDoc(doc(db, 'profiles', profileId), {
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminUpdateProfileFlags(
  profileId: string,
  updates: { verified?: boolean; featured?: boolean; status?: ProfileStatus },
) {
  const path = `profiles/${profileId}`;
  try {
    await updateDoc(doc(db, 'profiles', profileId), {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchStories(): Promise<SuccessStory[]> {
  const path = 'stories';
  try {
    const q = query(collection(db, path), limit(12));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<SuccessStory, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchShortlist(uid: string): Promise<ShortlistItem[]> {
  const path = 'shortlists';
  try {
    const q = query(collection(db, path), where('userId', '==', uid), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<ShortlistItem, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function toggleShortlist(profile: MatrimonialProfile, currentlyShortlisted: boolean): Promise<boolean> {
  const user = auth.currentUser;
  if (!user) throw new Error('Please sign in to shortlist profiles.');
  const shortlistId = `${user.uid}_${profile.id}`;
  const path = `shortlists/${shortlistId}`;
  try {
    if (currentlyShortlisted) {
      await deleteDoc(doc(db, 'shortlists', shortlistId));
      return false;
    }
    await setDoc(doc(db, 'shortlists', shortlistId), {
      userId: user.uid,
      profileId: profile.id,
      profileName: sanitizeText(profile.fullName, BLUEPRINT_LIMITS.fullNameMax),
      profileCity: sanitizeText(`${profile.city}, ${profile.state}`, BLUEPRINT_LIMITS.cityMax),
      profileOccupation: sanitizeText(`${profile.education}, ${profile.occupation}`, BLUEPRINT_LIMITS.occupationMax),
      createdAt: serverTimestamp(),
    });
    return true;
  } catch (error) {
    handleFirestoreError(error, currentlyShortlisted ? OperationType.DELETE : OperationType.CREATE, path);
  }
}

export function subscribeMyInterests(
  uid: string,
  onData: (sent: MatchInterest[], received: MatchInterest[]) => void,
): Unsubscribe {
  const path = 'interests';
  let sentDocs: MatchInterest[] = [];
  let receivedDocs: MatchInterest[] = [];

  const qSent = query(collection(db, path), where('senderUid', '==', uid), limit(50));
  const qReceived = query(collection(db, path), where('receiverUid', '==', uid), limit(50));

  const unsubSent = onSnapshot(
    qSent,
    (snap) => {
      sentDocs = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<MatchInterest, 'id'>) }));
      onData(sentDocs, receivedDocs);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, path),
  );

  const unsubReceived = onSnapshot(
    qReceived,
    (snap) => {
      receivedDocs = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<MatchInterest, 'id'>) }));
      onData(sentDocs, receivedDocs);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, path),
  );

  return () => {
    unsubSent();
    unsubReceived();
  };
}

export async function sendInterestRequest(params: {
  senderProfile: MatrimonialProfile;
  receiverProfile: MatrimonialProfile;
  message: string;
}): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error('Please sign in to send an interest.');
  const interestId = `int_${params.senderProfile.id}_${params.receiverProfile.id}`.slice(0, 120);
  const path = `interests/${interestId}`;
  try {
    await setDoc(doc(db, 'interests', interestId), {
      senderUid: user.uid,
      receiverUid: params.receiverProfile.ownerId,
      senderProfileId: params.senderProfile.id,
      receiverProfileId: params.receiverProfile.id,
      senderName: sanitizeText(params.senderProfile.fullName, BLUEPRINT_LIMITS.fullNameMax),
      receiverName: sanitizeText(params.receiverProfile.fullName, BLUEPRINT_LIMITS.fullNameMax),
      message: sanitizeMultiline(params.message, BLUEPRINT_LIMITS.messageMax),
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return interestId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function respondToInterest(
  interest: MatchInterest,
  decision: 'accepted' | 'declined',
): Promise<void> {
  const user = auth.currentUser;
  if (!user) throw new Error('Authentication required');
  const path = `interests/${interest.id}`;
  try {
    if (decision === 'declined') {
      await updateDoc(doc(db, 'interests', interest.id), {
        status: 'declined',
        updatedAt: serverTimestamp(),
      });
      return;
    }

    const batch = writeBatch(db);
    batch.update(doc(db, 'interests', interest.id), {
      status: 'accepted',
      updatedAt: serverTimestamp(),
    });
    // Mutually unlock contact details upon acceptance
    batch.set(doc(db, 'contactShares', `${interest.receiverProfileId}_${interest.senderUid}`), {
      profileId: interest.receiverProfileId,
      ownerId: interest.receiverUid,
      viewerUid: interest.senderUid,
      interestId: interest.id,
      createdAt: serverTimestamp(),
    });
    batch.set(doc(db, 'contactShares', `${interest.senderProfileId}_${interest.receiverUid}`), {
      profileId: interest.senderProfileId,
      ownerId: interest.senderUid,
      viewerUid: interest.receiverUid,
      interestId: interest.id,
      createdAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchInquiriesForAdmin(): Promise<BureauInquiry[]> {
  const path = 'inquiries';
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<BureauInquiry, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateInquiryStatus(inquiryId: string, status: InquiryStatus) {
  const path = `inquiries/${inquiryId}`;
  try {
    await updateDoc(doc(db, 'inquiries', inquiryId), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function seedInitialBureauCatalog(
  profiles: Array<Omit<MatrimonialProfile, 'createdAt' | 'updatedAt' | 'isFallbackSample'> & { contact: Omit<PrivateContact, 'ownerId' | 'updatedAt'> }>,
  stories: Array<Omit<SuccessStory, 'createdAt'>>,
): Promise<void> {
  const path = 'profiles & stories';
  try {
    const batch = writeBatch(db);
    for (const item of profiles) {
      const { id, contact, ...profileFields } = item;
      batch.set(doc(db, 'profiles', id), {
        ...profileFields,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      batch.set(doc(db, 'profiles', id, 'private', 'contact'), {
        ownerId: item.ownerId,
        ...contact,
        updatedAt: serverTimestamp(),
      });
    }
    for (const story of stories) {
      const { id, ...storyFields } = story;
      batch.set(doc(db, 'stories', id), {
        ...storyFields,
        createdAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
