import { useEffect, useState } from 'react';
import { Check, Lock, Mail, MapPin, Phone, UserCheck, X } from 'lucide-react';
import type { MatrimonialProfile, PrivateContact } from '../types';
import { fetchPrivateContact } from '../services/firestoreService';

interface ProfileModalProps {
  profile: MatrimonialProfile | null;
  currentUid: string | null;
  isAdmin: boolean;
  isShortlisted: boolean;
  interestStatus?: 'pending' | 'accepted' | 'declined' | null;
  onClose: () => void;
  onSendInterest: (profile: MatrimonialProfile, note?: string) => void;
  onToggleShortlist: (profile: MatrimonialProfile) => void;
}

export function ProfileModal({
  profile,
  currentUid,
  isAdmin,
  isShortlisted,
  interestStatus,
  onClose,
  onSendInterest,
  onToggleShortlist,
}: ProfileModalProps) {
  const [contact, setContact] = useState<PrivateContact | null>(null);
  const [contactLoading, setContactLoading] = useState(false);
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!profile) {
      setContact(null);
      return;
    }
    setNote('');
    if (!currentUid || profile.isFallbackSample) {
      setContact(null);
      return;
    }

    const canPotentiallyRead =
      currentUid === profile.ownerId || isAdmin || interestStatus === 'accepted';
    if (!canPotentiallyRead) {
      setContact(null);
      return;
    }

    let cancelled = false;
    setContactLoading(true);
    fetchPrivateContact(profile.id)
      .then((res) => {
        if (!cancelled) setContact(res);
      })
      .finally(() => {
        if (!cancelled) setContactLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [profile, currentUid, isAdmin, interestStatus]);

  if (!profile) return null;

  const initial = profile.fullName.trim().charAt(0).toUpperCase() || 'M';
  const isOwn = currentUid === profile.ownerId;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
      className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="bg-white rounded-xl border border-[#E8DEC8] max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-xl">
        {/* Top Banner */}
        <div className="bg-[#5E0F1F] px-6 py-5 flex items-center justify-between gap-4 text-white">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-14 h-14 rounded-full bg-[#420914] border-2 border-[#C49A3B] flex items-center justify-center shrink-0">
              <span className="font-serif text-2xl font-semibold text-[#F5D98B]">{initial}</span>
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  id="profile-modal-title"
                  className="font-serif text-2xl font-semibold text-[#F5D98B] truncate"
                >
                  {profile.fullName}
                </h2>
                {profile.verified && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#15803D] text-white text-xs font-semibold">
                    <Check className="w-3 h-3" />
                    Verified
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-sm text-[#F8EFE2]/90 tabular-nums mt-0.5">
                {profile.age} yrs · {profile.height} · {profile.religion}
                {profile.community ? ` (${profile.community})` : ''} · {profile.maritalStatus}
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close profile details"
            onClick={onClose}
            className="p-2 rounded-md text-[#F5D98B] hover:bg-white/10 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Quick Summary Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#FAF6EE] p-4 rounded-lg border border-[#E8DEC8] text-sm">
            <div>
              <span className="text-xs text-[#755D61] block">Education &amp; Career</span>
              <span className="font-medium text-[#2A181B]">
                {profile.education}, {profile.occupation}
              </span>
            </div>
            <div>
              <span className="text-xs text-[#755D61] block">Location</span>
              <span className="font-medium text-[#2A181B]">
                {profile.city}, {profile.state}
              </span>
            </div>
            <div>
              <span className="text-xs text-[#755D61] block">Mother Tongue</span>
              <span className="font-medium text-[#2A181B]">{profile.motherTongue}</span>
            </div>
            <div>
              <span className="text-xs text-[#755D61] block">Looking For</span>
              <span className="font-medium text-[#2A181B]">
                {profile.gender === 'Female' ? 'Groom' : 'Bride'}
              </span>
            </div>
          </div>

          {profile.about && (
            <div>
              <h3 className="font-serif text-lg font-semibold text-[#5E0F1F] mb-1.5">
                About {profile.fullName.split(' ')[0]}
              </h3>
              <p className="text-sm text-[#4A373A] leading-relaxed">{profile.about}</p>
            </div>
          )}

          {profile.familyDetails && (
            <div>
              <h3 className="font-serif text-lg font-semibold text-[#5E0F1F] mb-1.5">
                Family Background
              </h3>
              <p className="text-sm text-[#4A373A] leading-relaxed">{profile.familyDetails}</p>
            </div>
          )}

          {profile.partnerExpectations && (
            <div>
              <h3 className="font-serif text-lg font-semibold text-[#5E0F1F] mb-1.5">
                Partner Expectations
              </h3>
              <p className="text-sm text-[#4A373A] leading-relaxed">
                {profile.partnerExpectations}
              </p>
            </div>
          )}

          {/* Privacy-Protected Family Contact Details */}
          <div className="rounded-lg border border-[#E8DEC8] p-4 bg-[#FAF6EE]">
            <div className="flex items-center gap-2 mb-2">
              {contact ? (
                <UserCheck className="w-4 h-4 text-[#15803D]" />
              ) : (
                <Lock className="w-4 h-4 text-[#5E0F1F]" />
              )}
              <h3 className="font-serif text-lg font-semibold text-[#5E0F1F]">
                Family Contact Details
              </h3>
            </div>

            {contactLoading ? (
              <p className="text-xs text-[#6B5457]">Checking contact permissions...</p>
            ) : contact ? (
              <div className="space-y-2 text-sm text-[#2A181B]">
                <p className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-[#C49A3B]" />
                  <span className="tabular-nums font-medium">{contact.phone}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-[#C49A3B]" />
                  <span>{contact.email}</span>
                </p>
                {contact.guardianName && (
                  <p className="text-xs text-[#5C4448]">Guardian: {contact.guardianName}</p>
                )}
                {contact.address && (
                  <p className="flex items-center gap-2 text-xs text-[#5C4448]">
                    <MapPin className="w-3.5 h-3.5 text-[#C49A3B]" />
                    <span>{contact.address}</span>
                  </p>
                )}
              </div>
            ) : (
              <p className="text-xs sm:text-sm text-[#5C4448] leading-relaxed">
                Contact details stay private until both sides accept an interest request. Send an
                interest or contact Virat Marriage Links desk on{' '}
                <span className="font-semibold text-[#5E0F1F] tabular-nums">+91 7569396550</span>{' '}
                for assisted family introductions.
              </p>
            )}
          </div>

          {/* Interactive Actions */}
          {!isOwn && (
            <div className="pt-2 border-t border-[#E8DEC8] space-y-3">
              {(!interestStatus || interestStatus === 'declined') && (
                <div>
                  <label
                    htmlFor="interest-note"
                    className="block text-xs font-medium text-[#5C4448] mb-1"
                  >
                    Optional introduction note for family
                  </label>
                  <input
                    id="interest-note"
                    type="text"
                    maxLength={350}
                    placeholder="Namaste, our family liked your profile and would like to connect..."
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg bg-[#FAF6EE] border border-[#E2D6BE] text-sm text-[#2A181B] focus:outline-none focus:border-[#C49A3B]"
                  />
                </div>
              )}

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  disabled={interestStatus === 'pending' || interestStatus === 'accepted'}
                  onClick={() => onSendInterest(profile, note)}
                  className={`flex-1 min-w-[160px] py-2.5 px-5 rounded-md text-sm font-semibold transition-colors ${
                    interestStatus === 'accepted'
                      ? 'bg-[#15803D]/15 text-[#15803D] cursor-default'
                      : interestStatus === 'pending'
                        ? 'bg-[#E8DEC8] text-[#5C4448] cursor-default'
                        : 'bg-[#C49A3B] text-[#2A181B] hover:bg-[#B2882D] cursor-pointer'
                  }`}
                >
                  {interestStatus === 'accepted'
                    ? 'Match Accepted'
                    : interestStatus === 'pending'
                      ? 'Interest Sent'
                      : 'Send Interest'}
                </button>
                <button
                  type="button"
                  onClick={() => onToggleShortlist(profile)}
                  className="py-2.5 px-5 rounded-md border border-[#5E0F1F]/60 text-[#5E0F1F] text-sm font-medium hover:bg-[#FAF6EE] transition-colors cursor-pointer"
                >
                  {isShortlisted ? 'Remove Shortlist' : 'Add to Shortlist'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
