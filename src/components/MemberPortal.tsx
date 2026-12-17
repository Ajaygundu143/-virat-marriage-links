import { useEffect, useState } from 'react';
import { Check, Eye, EyeOff, Heart, LogOut, ShieldCheck, Trash2, UserCheck } from 'lucide-react';
import type { User } from 'firebase/auth';
import type {
  Gender,
  MaritalStatus,
  MatchInterest,
  MatrimonialProfile,
  PrivateContact,
  ShortlistItem,
} from '../types';
import {
  fetchPrivateContact,
  respondToInterest,
  saveMyProfileAndContact,
  toggleOwnProfileVisibility,
} from '../services/firestoreService';
import { MARITAL_STATUSES, RELIGIONS, validateProfilePayload } from '../utils/validation';

interface MemberPortalProps {
  user: User;
  isAdmin: boolean;
  myProfile: MatrimonialProfile | null;
  sentInterests: MatchInterest[];
  receivedInterests: MatchInterest[];
  shortlist: ShortlistItem[];
  onRefreshMyProfile: () => Promise<void>;
  onRemoveShortlist: (profileId: string) => Promise<void>;
  onOpenProfileById: (profileId: string) => void;
  onSignOut: () => void;
}

export function MemberPortal({
  user,
  isAdmin,
  myProfile,
  sentInterests,
  receivedInterests,
  shortlist,
  onRefreshMyProfile,
  onRemoveShortlist,
  onOpenProfileById,
  onSignOut,
}: MemberPortalProps) {
  const [tab, setTab] = useState<'biodata' | 'interests' | 'shortlist'>('biodata');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [busyInterestId, setBusyInterestId] = useState<string | null>(null);

  // Form fields
  const [fullName, setFullName] = useState(user.displayName || '');
  const [gender, setGender] = useState<Gender>('Female');
  const [age, setAge] = useState(25);
  const [height, setHeight] = useState("5'5\"");
  const [religion, setReligion] = useState('Hindu');
  const [community, setCommunity] = useState('');
  const [maritalStatus, setMaritalStatus] = useState<MaritalStatus>('Never Married');
  const [motherTongue, setMotherTongue] = useState('Telugu');
  const [education, setEducation] = useState('');
  const [occupation, setOccupation] = useState('');
  const [city, setCity] = useState('Siddipet');
  const [stateName, setStateName] = useState('Telangana');
  const [about, setAbout] = useState('');
  const [familyDetails, setFamilyDetails] = useState('');
  const [partnerExpectations, setPartnerExpectations] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState(user.email || '');
  const [guardianName, setGuardianName] = useState('');
  const [address, setAddress] = useState('');

  useEffect(() => {
    if (!myProfile) return;
    setFullName(myProfile.fullName);
    setGender(myProfile.gender);
    setAge(myProfile.age);
    setHeight(myProfile.height);
    setReligion(myProfile.religion);
    setCommunity(myProfile.community);
    setMaritalStatus(myProfile.maritalStatus);
    setMotherTongue(myProfile.motherTongue);
    setEducation(myProfile.education);
    setOccupation(myProfile.occupation);
    setCity(myProfile.city);
    setStateName(myProfile.state);
    setAbout(myProfile.about);
    setFamilyDetails(myProfile.familyDetails);
    setPartnerExpectations(myProfile.partnerExpectations);

    fetchPrivateContact(myProfile.id).then((contact: PrivateContact | null) => {
      if (contact) {
        setPhone(contact.phone);
        setEmail(contact.email);
        setGuardianName(contact.guardianName);
        setAddress(contact.address);
      }
    });
  }, [myProfile]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const validationErr = validateProfilePayload({
      fullName,
      gender,
      age,
      height,
      religion,
      community,
      maritalStatus,
      motherTongue,
      education,
      occupation,
      city,
      state: stateName,
      about,
      familyDetails,
      partnerExpectations,
      phone,
      email,
      guardianName,
      address,
    });
    if (validationErr) {
      setFeedback({ type: 'err', text: validationErr });
      return;
    }

    setSaving(true);
    try {
      await saveMyProfileAndContact({
        existingProfileId: myProfile?.id,
        isAdminUser: isAdmin,
        existingVerified: myProfile?.verified,
        existingFeatured: myProfile?.featured,
        existingStatus: myProfile?.status,
        fullName,
        gender,
        age,
        height,
        religion,
        community,
        maritalStatus,
        motherTongue,
        education,
        occupation,
        city,
        state: stateName,
        about,
        familyDetails,
        partnerExpectations,
        phone,
        email,
        guardianName,
        address,
      });
      await onRefreshMyProfile();
      setFeedback({
        type: 'ok',
        text: myProfile
          ? 'Your biodata and private contact details have been updated.'
          : 'Free registration submitted! Our bureau team will verify and publish your profile shortly.',
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Could not save profile.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleVisibilityToggle = async () => {
    if (!myProfile || myProfile.status === 'pending_review') return;
    const nextStatus = myProfile.status === 'active' ? 'paused' : 'active';
    await toggleOwnProfileVisibility(myProfile.id, nextStatus);
    await onRefreshMyProfile();
  };

  const handleInterestAction = async (interest: MatchInterest, decision: 'accepted' | 'declined') => {
    setBusyInterestId(interest.id);
    try {
      await respondToInterest(interest, decision);
    } finally {
      setBusyInterestId(null);
    }
  };

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      {/* Top Member Strip */}
      <div className="bg-white rounded-xl border border-[#E8DEC8] p-6 mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#A57C24]">Family Member Portal</p>
          <h1 className="font-serif text-3xl font-semibold text-[#5E0F1F]">
            Welcome, {user.displayName || user.email}
          </h1>
          <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-[#5C4448]">
            <span>{user.email}</span>
            {myProfile && (
              <>
                <span aria-hidden="true">·</span>
                <span>
                  Status:{' '}
                  <strong className="text-[#5E0F1F]">
                    {myProfile.status === 'active'
                      ? 'Live in Directory'
                      : myProfile.status === 'paused'
                        ? 'Paused'
                        : 'Pending Bureau Review'}
                  </strong>
                </span>
                {myProfile.verified && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#15803D] font-semibold inline-flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" /> Verified Profile
                    </span>
                  </>
                )}
              </>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {myProfile && myProfile.status !== 'pending_review' && (
            <button
              type="button"
              onClick={handleVisibilityToggle}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-[#E2D6BE] text-sm font-medium text-[#5E0F1F] hover:bg-[#FAF6EE] cursor-pointer"
            >
              {myProfile.status === 'active' ? (
                <>
                  <EyeOff className="w-4 h-4" /> Pause Profile
                </>
              ) : (
                <>
                  <Eye className="w-4 h-4" /> Resume Profile
                </>
              )}
            </button>
          )}
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#FAF6EE] border border-[#E2D6BE] text-sm font-medium text-[#5E0F1F] hover:bg-[#F4ECDC] cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Segmented Tabs */}
      <div className="flex flex-wrap items-center gap-2 p-1.5 bg-[#F4ECDC] rounded-lg w-fit mb-8 border border-[#E8DEC8]">
        <button
          type="button"
          onClick={() => setTab('biodata')}
          className={`px-4 py-2 rounded-md text-sm font-semibold transition-colors cursor-pointer ${
            tab === 'biodata'
              ? 'bg-[#5E0F1F] text-white'
              : 'text-[#5C4448] hover:text-[#5E0F1F]'
          }`}
        >
          {myProfile ? 'My Biodata Profile' : 'Free Registration'}
        </button>
        <button
          type="button"
          onClick={() => setTab('interests')}
          className={`px-4 py-2 rounded-md text-sm font-semibold transition-colors cursor-pointer tabular-nums ${
            tab === 'interests'
              ? 'bg-[#5E0F1F] text-white'
              : 'text-[#5C4448] hover:text-[#5E0F1F]'
          }`}
        >
          Interests ({receivedInterests.length + sentInterests.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('shortlist')}
          className={`px-4 py-2 rounded-md text-sm font-semibold transition-colors cursor-pointer tabular-nums ${
            tab === 'shortlist'
              ? 'bg-[#5E0F1F] text-white'
              : 'text-[#5C4448] hover:text-[#5E0F1F]'
          }`}
        >
          Shortlisted ({shortlist.length})
        </button>
      </div>

      {tab === 'biodata' && (
        <form
          onSubmit={handleSaveProfile}
          className="bg-white rounded-xl border border-[#E8DEC8] p-6 sm:p-8 space-y-8"
        >
          <div>
            <h2 className="font-serif text-2xl font-semibold text-[#5E0F1F]">
              {myProfile ? 'Edit Matrimonial Biodata' : 'Free Matrimonial Registration'}
            </h2>
            <p className="text-sm text-[#6B5457] mt-1">
              Public biodata helps families assess compatibility. Your phone, email, and address are
              kept strictly private until both sides accept.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <div>
              <label htmlFor="prof-name" className="block text-xs font-semibold text-[#5C4448] mb-1">
                Candidate Full Name *
              </label>
              <input
                id="prof-name"
                type="text"
                required
                minLength={2}
                maxLength={80}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full h-11 px-3 rounded-lg bg-[#FAF6EE] border border-[#E2D6BE] text-sm"
              />
            </div>

            <div>
              <label htmlFor="prof-gender" className="block text-xs font-semibold text-[#5C4448] mb-1">
                Profile For *
              </label>
              <select
                id="prof-gender"
                value={gender}
                onChange={(e) => setGender(e.target.value as Gender)}
                className="w-full h-11 px-3 rounded-lg bg-[#FAF6EE] border border-[#E2D6BE] text-sm"
              >
                <option value="Female">Bride (Female)</option>
                <option value="Male">Groom (Male)</option>
              </select>
            </div>

            <div>
              <label htmlFor="prof-age" className="block text-xs font-semibold text-[#5C4448] mb-1">
                Age (Years) *
              </label>
              <input
                id="prof-age"
                type="number"
                required
                min={18}
                max={75}
                value={age}
                onChange={(e) => setAge(Number(e.target.value) || 24)}
                className="w-full h-11 px-3 rounded-lg bg-[#FAF6EE] border border-[#E2D6BE] text-sm tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="prof-height" className="block text-xs font-semibold text-[#5C4448] mb-1">
                Height *
              </label>
              <input
                id="prof-height"
                type="text"
                required
                maxLength={20}
                placeholder={`5'5"`}
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                className="w-full h-11 px-3 rounded-lg bg-[#FAF6EE] border border-[#E2D6BE] text-sm"
              />
            </div>

            <div>
              <label htmlFor="prof-religion" className="block text-xs font-semibold text-[#5C4448] mb-1">
                Religion *
              </label>
              <select
                id="prof-religion"
                value={religion}
                onChange={(e) => setReligion(e.target.value)}
                className="w-full h-11 px-3 rounded-lg bg-[#FAF6EE] border border-[#E2D6BE] text-sm"
              >
                {RELIGIONS.map((rel) => (
                  <option key={rel} value={rel}>
                    {rel}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="prof-community" className="block text-xs font-semibold text-[#5C4448] mb-1">
                Community / Caste (Optional)
              </label>
              <input
                id="prof-community"
                type="text"
                maxLength={60}
                placeholder="e.g., Reddy, Padmashali, Sharma"
                value={community}
                onChange={(e) => setCommunity(e.target.value)}
                className="w-full h-11 px-3 rounded-lg bg-[#FAF6EE] border border-[#E2D6BE] text-sm"
              />
            </div>

            <div>
              <label htmlFor="prof-marital" className="block text-xs font-semibold text-[#5C4448] mb-1">
                Marital Status *
              </label>
              <select
                id="prof-marital"
                value={maritalStatus}
                onChange={(e) => setMaritalStatus(e.target.value as MaritalStatus)}
                className="w-full h-11 px-3 rounded-lg bg-[#FAF6EE] border border-[#E2D6BE] text-sm"
              >
                {MARITAL_STATUSES.map((ms) => (
                  <option key={ms} value={ms}>
                    {ms}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="prof-tongue" className="block text-xs font-semibold text-[#5C4448] mb-1">
                Mother Tongue *
              </label>
              <input
                id="prof-tongue"
                type="text"
                required
                maxLength={40}
                value={motherTongue}
                onChange={(e) => setMotherTongue(e.target.value)}
                className="w-full h-11 px-3 rounded-lg bg-[#FAF6EE] border border-[#E2D6BE] text-sm"
              />
            </div>

            <div>
              <label htmlFor="prof-edu" className="block text-xs font-semibold text-[#5C4448] mb-1">
                Education *
              </label>
              <input
                id="prof-edu"
                type="text"
                required
                maxLength={80}
                placeholder="B.Tech, MBA, MBBS..."
                value={education}
                onChange={(e) => setEducation(e.target.value)}
                className="w-full h-11 px-3 rounded-lg bg-[#FAF6EE] border border-[#E2D6BE] text-sm"
              />
            </div>

            <div>
              <label htmlFor="prof-occ" className="block text-xs font-semibold text-[#5C4448] mb-1">
                Profession / Occupation *
              </label>
              <input
                id="prof-occ"
                type="text"
                required
                maxLength={80}
                placeholder="Software Engineer, Business..."
                value={occupation}
                onChange={(e) => setOccupation(e.target.value)}
                className="w-full h-11 px-3 rounded-lg bg-[#FAF6EE] border border-[#E2D6BE] text-sm"
              />
            </div>

            <div>
              <label htmlFor="prof-city" className="block text-xs font-semibold text-[#5C4448] mb-1">
                City / Town *
              </label>
              <input
                id="prof-city"
                type="text"
                required
                maxLength={60}
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full h-11 px-3 rounded-lg bg-[#FAF6EE] border border-[#E2D6BE] text-sm"
              />
            </div>

            <div>
              <label htmlFor="prof-state" className="block text-xs font-semibold text-[#5C4448] mb-1">
                State *
              </label>
              <input
                id="prof-state"
                type="text"
                required
                maxLength={60}
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                className="w-full h-11 px-3 rounded-lg bg-[#FAF6EE] border border-[#E2D6BE] text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <label htmlFor="prof-about" className="block text-xs font-semibold text-[#5C4448] mb-1">
                About Candidate
              </label>
              <textarea
                id="prof-about"
                rows={3}
                maxLength={800}
                value={about}
                onChange={(e) => setAbout(e.target.value)}
                placeholder="Hobbies, values, lifestyle..."
                className="w-full p-3 rounded-lg bg-[#FAF6EE] border border-[#E2D6BE] text-sm"
              />
            </div>
            <div>
              <label htmlFor="prof-family" className="block text-xs font-semibold text-[#5C4448] mb-1">
                Family Details
              </label>
              <textarea
                id="prof-family"
                rows={3}
                maxLength={600}
                value={familyDetails}
                onChange={(e) => setFamilyDetails(e.target.value)}
                placeholder="Parents, siblings, hometown..."
                className="w-full p-3 rounded-lg bg-[#FAF6EE] border border-[#E2D6BE] text-sm"
              />
            </div>
            <div>
              <label htmlFor="prof-expect" className="block text-xs font-semibold text-[#5C4448] mb-1">
                Partner Expectations
              </label>
              <textarea
                id="prof-expect"
                rows={3}
                maxLength={600}
                value={partnerExpectations}
                onChange={(e) => setPartnerExpectations(e.target.value)}
                placeholder="Preferred education, city, family values..."
                className="w-full p-3 rounded-lg bg-[#FAF6EE] border border-[#E2D6BE] text-sm"
              />
            </div>
          </div>

          {/* Isolated Private Contact Section */}
          <div className="pt-6 border-t border-[#E8DEC8]">
            <div className="flex items-center gap-2 mb-3">
              <ShieldCheck className="w-5 h-5 text-[#15803D]" />
              <h3 className="font-serif text-xl font-semibold text-[#5E0F1F]">
                Private Contact Information (Protected)
              </h3>
            </div>
            <p className="text-xs text-[#6B5457] mb-4">
              Stored separately from public listings. Revealed only when you accept a family&apos;s
              interest request.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="priv-phone" className="block text-xs font-semibold text-[#5C4448] mb-1">
                  Family Mobile / WhatsApp *
                </label>
                <input
                  id="priv-phone"
                  type="tel"
                  required
                  minLength={7}
                  maxLength={20}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98480 00000"
                  className="w-full h-11 px-3 rounded-lg bg-[#FAF6EE] border border-[#E2D6BE] text-sm tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="priv-email" className="block text-xs font-semibold text-[#5C4448] mb-1">
                  Contact Email *
                </label>
                <input
                  id="priv-email"
                  type="email"
                  required
                  maxLength={120}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-11 px-3 rounded-lg bg-[#FAF6EE] border border-[#E2D6BE] text-sm"
                />
              </div>
              <div>
                <label htmlFor="priv-guardian" className="block text-xs font-semibold text-[#5C4448] mb-1">
                  Parent / Guardian Name
                </label>
                <input
                  id="priv-guardian"
                  type="text"
                  maxLength={80}
                  value={guardianName}
                  onChange={(e) => setGuardianName(e.target.value)}
                  placeholder="e.g., Sri Srinivas (Father)"
                  className="w-full h-11 px-3 rounded-lg bg-[#FAF6EE] border border-[#E2D6BE] text-sm"
                />
              </div>
              <div>
                <label htmlFor="priv-address" className="block text-xs font-semibold text-[#5C4448] mb-1">
                  Residential Area / Address
                </label>
                <input
                  id="priv-address"
                  type="text"
                  maxLength={200}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Locality, Town, District"
                  className="w-full h-11 px-3 rounded-lg bg-[#FAF6EE] border border-[#E2D6BE] text-sm"
                />
              </div>
            </div>
          </div>

          {feedback && (
            <div
              className={`rounded-lg px-4 py-3 text-sm border ${
                feedback.type === 'ok'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-red-50 border-red-200 text-red-800'
              }`}
            >
              {feedback.text}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-4">
            <button
              type="submit"
              disabled={saving}
              className="px-7 py-3 rounded-md bg-[#C49A3B] text-[#2A181B] text-sm font-semibold hover:bg-[#B2882D] transition-colors disabled:opacity-60 cursor-pointer"
            >
              {saving ? 'Saving Biodata...' : myProfile ? 'Save Biodata Changes' : 'Complete Free Registration'}
            </button>
          </div>
        </form>
      )}

      {tab === 'interests' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Received Interests */}
          <div className="bg-white rounded-xl border border-[#E8DEC8] p-6">
            <h2 className="font-serif text-2xl font-semibold text-[#5E0F1F] mb-4">
              Received Interests ({receivedInterests.length})
            </h2>
            {receivedInterests.length === 0 ? (
              <p className="text-sm text-[#6B5457]">
                No incoming interest requests yet. Once your profile is active, families can send
                introductions here.
              </p>
            ) : (
              <div className="space-y-4">
                {receivedInterests.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-lg border border-[#E8DEC8] bg-[#FAF6EE] p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenProfileById(item.senderProfileId)}
                        className="font-serif text-lg font-semibold text-[#5E0F1F] hover:underline cursor-pointer"
                      >
                        {item.senderName}
                      </button>
                      <span
                        className={`text-xs font-semibold ${
                          item.status === 'accepted'
                            ? 'text-[#15803D]'
                            : item.status === 'declined'
                              ? 'text-[#755D61]'
                              : 'text-[#A57C24]'
                        }`}
                      >
                        {item.status === 'accepted'
                          ? 'Accepted · Contacts Shared'
                          : item.status === 'declined'
                            ? 'Declined'
                            : 'Pending Response'}
                      </span>
                    </div>
                    {item.message && (
                      <p className="text-xs text-[#4A373A] leading-relaxed">{item.message}</p>
                    )}
                    {item.status === 'pending' && (
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={busyInterestId === item.id}
                          onClick={() => handleInterestAction(item, 'accepted')}
                          className="px-4 py-1.5 rounded-md bg-[#15803D] text-white text-xs font-semibold hover:bg-[#166534] cursor-pointer"
                        >
                          Accept &amp; Share Contact
                        </button>
                        <button
                          type="button"
                          disabled={busyInterestId === item.id}
                          onClick={() => handleInterestAction(item, 'declined')}
                          className="px-4 py-1.5 rounded-md border border-[#5E0F1F]/30 text-[#5E0F1F] text-xs font-medium hover:bg-white cursor-pointer"
                        >
                          Decline
                        </button>
                      </div>
                    )}
                    {item.status === 'accepted' && (
                      <button
                        type="button"
                        onClick={() => onOpenProfileById(item.senderProfileId)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D] hover:underline cursor-pointer"
                      >
                        <UserCheck className="w-3.5 h-3.5" /> View Unlocked Contact Details
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Sent Interests */}
          <div className="bg-white rounded-xl border border-[#E8DEC8] p-6">
            <h2 className="font-serif text-2xl font-semibold text-[#5E0F1F] mb-4">
              Sent Interests ({sentInterests.length})
            </h2>
            {sentInterests.length === 0 ? (
              <p className="text-sm text-[#6B5457]">
                You haven&apos;t sent any interests yet. Browse profiles and click Send Interest to
                begin.
              </p>
            ) : (
              <div className="space-y-4">
                {sentInterests.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-lg border border-[#E8DEC8] bg-[#FAF6EE] p-4 flex items-center justify-between gap-3"
                  >
                    <div>
                      <button
                        type="button"
                        onClick={() => onOpenProfileById(item.receiverProfileId)}
                        className="font-serif text-lg font-semibold text-[#5E0F1F] hover:underline cursor-pointer"
                      >
                        {item.receiverName}
                      </button>
                      {item.message && (
                        <p className="text-xs text-[#6B5457] mt-0.5 line-clamp-2">{item.message}</p>
                      )}
                    </div>
                    <div className="text-right shrink-0">
                      <span
                        className={`text-xs font-semibold block ${
                          item.status === 'accepted'
                            ? 'text-[#15803D]'
                            : item.status === 'declined'
                              ? 'text-[#755D61]'
                              : 'text-[#A57C24]'
                        }`}
                      >
                        {item.status === 'accepted'
                          ? 'Accepted'
                          : item.status === 'declined'
                            ? 'Declined'
                            : 'Awaiting Reply'}
                      </span>
                      {item.status === 'accepted' && (
                        <button
                          type="button"
                          onClick={() => onOpenProfileById(item.receiverProfileId)}
                          className="text-xs font-semibold text-[#5E0F1F] underline mt-1 cursor-pointer"
                        >
                          View Contact
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'shortlist' && (
        <div className="bg-white rounded-xl border border-[#E8DEC8] p-6">
          <h2 className="font-serif text-2xl font-semibold text-[#5E0F1F] mb-4">
            Shortlisted Profiles ({shortlist.length})
          </h2>
          {shortlist.length === 0 ? (
            <div className="py-8 text-center text-sm text-[#6B5457]">
              <Heart className="w-8 h-8 text-[#C49A3B] mx-auto mb-2" />
              No profiles shortlisted yet. Save promising profiles while browsing to compare them
              with your family.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {shortlist.map((item) => (
                <div
                  key={item.id}
                  className="rounded-lg border border-[#E8DEC8] bg-[#FAF6EE] p-4 flex flex-col justify-between gap-3"
                >
                  <div>
                    <h3 className="font-serif text-xl font-semibold text-[#5E0F1F]">
                      {item.profileName}
                    </h3>
                    <p className="text-xs text-[#4A373A] mt-1">{item.profileOccupation}</p>
                    <p className="text-xs text-[#755D61] mt-0.5">{item.profileCity}</p>
                  </div>
                  <div className="flex items-center gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => onOpenProfileById(item.profileId)}
                      className="flex-1 py-2 px-3 rounded-md bg-[#5E0F1F] text-white text-xs font-semibold hover:bg-[#751528] cursor-pointer"
                    >
                      View Biodata
                    </button>
                    <button
                      type="button"
                      aria-label={`Remove ${item.profileName} from shortlist`}
                      onClick={() => onRemoveShortlist(item.profileId)}
                      className="p-2 rounded-md border border-[#E2D6BE] text-[#5E0F1F] hover:bg-white cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
