import { Check } from 'lucide-react';
import type { MatrimonialProfile } from '../types';

interface ProfileCardProps {
  profile: MatrimonialProfile;
  isShortlisted: boolean;
  interestStatus?: 'pending' | 'accepted' | 'declined' | null;
  onViewProfile: (profile: MatrimonialProfile) => void;
  onSendInterest: (profile: MatrimonialProfile) => void;
  onToggleShortlist: (profile: MatrimonialProfile) => void;
}

export function ProfileCard({
  profile,
  isShortlisted,
  interestStatus,
  onViewProfile,
  onSendInterest,
  onToggleShortlist,
}: ProfileCardProps) {
  const initial = profile.fullName.trim().charAt(0).toUpperCase() || 'M';

  return (
    <article className="bg-white rounded-xl border border-[#E8DEC8] p-6 flex flex-col items-center text-center transition-transform duration-150 hover:-translate-y-0.5">
      {/* Circular Maroon & Gold Avatar Monogram */}
      <div className="w-20 h-20 rounded-full bg-[#5E0F1F] border-[3px] border-[#C49A3B] flex items-center justify-center mb-4 shrink-0">
        <span className="font-serif text-3xl font-semibold text-[#F5D98B]">{initial}</span>
      </div>

      {/* Name & Verified Status */}
      <div className="flex flex-wrap items-center justify-center gap-2 mb-1.5">
        <h3 className="font-serif text-xl font-semibold text-[#2A181B]">
          {profile.fullName}
        </h3>
        {profile.verified && (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#15803D] text-white text-[11px] font-semibold">
            <Check className="w-3 h-3" strokeWidth={2.75} />
            Verified
          </span>
        )}
      </div>

      {/* Unboxed Clean Metadata */}
      <p className="text-sm text-[#5C4448] tabular-nums">
        {profile.age} yrs <span aria-hidden="true">·</span> {profile.height}{' '}
        <span aria-hidden="true">·</span> {profile.religion}
      </p>
      <p className="text-sm text-[#4A373A] font-medium mt-1">
        {profile.education}, {profile.occupation}
      </p>
      <p className="text-xs text-[#755D61] mt-1 mb-5">
        {profile.city}, {profile.state}
      </p>

      {/* Action Buttons Stack matching Wireframe */}
      <div className="w-full max-w-[210px] space-y-2.5 mt-auto">
        <button
          type="button"
          onClick={() => onViewProfile(profile)}
          className="w-full py-2 px-4 rounded-md bg-[#5E0F1F] text-white text-sm font-medium hover:bg-[#751528] transition-colors cursor-pointer whitespace-nowrap"
        >
          View Profile
        </button>

        <button
          type="button"
          onClick={() => onSendInterest(profile)}
          disabled={interestStatus === 'pending' || interestStatus === 'accepted'}
          className={`w-full py-2 px-4 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${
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
          className={`w-full py-2 px-4 rounded-md border text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
            isShortlisted
              ? 'border-[#C49A3B] bg-[#FAF6EE] text-[#5E0F1F]'
              : 'border-[#5E0F1F]/50 text-[#5E0F1F] hover:bg-[#FAF6EE]'
          }`}
        >
          {isShortlisted ? 'Shortlisted' : 'Add to Shortlist'}
        </button>
      </div>
    </article>
  );
}
