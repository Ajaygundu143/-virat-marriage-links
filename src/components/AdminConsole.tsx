import { useEffect, useState } from 'react';
import { Check, Database, ShieldAlert, Star } from 'lucide-react';
import type { BureauInquiry, InquiryStatus, MatrimonialProfile, ProfileStatus } from '../types';
import {
  adminUpdateProfileFlags,
  fetchAllProfilesForAdmin,
  fetchInquiriesForAdmin,
  seedInitialBureauCatalog,
  updateInquiryStatus,
} from '../services/firestoreService';
import { INITIAL_SEED_PROFILES, INITIAL_SEED_STORIES } from '../data/initialCatalog';

interface AdminConsoleProps {
  onCatalogUpdated: () => Promise<void>;
}

export function AdminConsole({ onCatalogUpdated }: AdminConsoleProps) {
  const [profiles, setProfiles] = useState<MatrimonialProfile[]>([]);
  const [inquiries, setInquiries] = useState<BureauInquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [allProfiles, allInquiries] = await Promise.all([
        fetchAllProfilesForAdmin(),
        fetchInquiriesForAdmin(),
      ]);
      setProfiles(allProfiles);
      setInquiries(allInquiries);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAdminData();
  }, []);

  const handleSeedCatalog = async () => {
    setSeeding(true);
    setNotice(null);
    try {
      await seedInitialBureauCatalog(INITIAL_SEED_PROFILES, INITIAL_SEED_STORIES);
      await loadAdminData();
      await onCatalogUpdated();
      setNotice('Published initial 6 bureau profiles and 3 success stories to Firestore.');
    } finally {
      setSeeding(false);
    }
  };

  const handleToggleProfile = async (
    profile: MatrimonialProfile,
    updates: { verified?: boolean; featured?: boolean; status?: ProfileStatus },
  ) => {
    await adminUpdateProfileFlags(profile.id, updates);
    await loadAdminData();
    await onCatalogUpdated();
  };

  const handleInquiryStatus = async (inq: BureauInquiry, status: InquiryStatus) => {
    await updateInquiryStatus(inq.id, status);
    await loadAdminData();
  };

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      <div className="bg-[#5E0F1F] text-white rounded-xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-[#C49A3B]">
        <div>
          <p className="text-xs font-semibold text-[#F5D98B]">Bureau Administrator Desk</p>
          <h1 className="font-serif text-3xl font-semibold text-white">
            Profile Verification &amp; Inquiries
          </h1>
          <p className="text-sm text-[#F8EFE2]/80 mt-1">
            Review submitted biodata profiles, grant green verification badges, and follow up on
            Siddipet &amp; online inquiries.
          </p>
        </div>

        <button
          type="button"
          disabled={seeding}
          onClick={handleSeedCatalog}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#C49A3B] text-[#2A181B] text-sm font-semibold hover:bg-[#D8B45A] transition-colors cursor-pointer shrink-0 disabled:opacity-60"
        >
          <Database className="w-4 h-4" />
          {seeding ? 'Publishing...' : 'Publish Initial Bureau Catalog'}
        </button>
      </div>

      {notice && (
        <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-900">
          {notice}
        </div>
      )}

      {/* Profiles Management Table */}
      <div className="bg-white rounded-xl border border-[#E8DEC8] p-6">
        <h2 className="font-serif text-2xl font-semibold text-[#5E0F1F] mb-4">
          Registered Profiles ({profiles.length})
        </h2>

        {loading ? (
          <p className="text-sm text-[#6B5457]">Loading database records...</p>
        ) : profiles.length === 0 ? (
          <div className="rounded-lg bg-[#FAF6EE] border border-[#E8DEC8] p-6 text-sm text-[#4A373A] flex items-center gap-3">
            <ShieldAlert className="w-5 h-5 text-[#C49A3B] shrink-0" />
            <span>
              No profiles stored in Firestore yet. Click &quot;Publish Initial Bureau Catalog&quot;
              above to populate the live database with featured matches.
            </span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-[#E8DEC8] text-xs text-[#6B5457]">
                  <th className="py-3 pr-4 font-semibold">Candidate</th>
                  <th className="py-3 pr-4 font-semibold">Details</th>
                  <th className="py-3 pr-4 font-semibold">Location</th>
                  <th className="py-3 pr-4 font-semibold">Status</th>
                  <th className="py-3 font-semibold text-right">Bureau Controls</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F4ECDC]">
                {profiles.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3.5 pr-4">
                      <span className="font-semibold text-[#2A181B] block">{p.fullName}</span>
                      <span className="text-xs text-[#755D61]">{p.gender === 'Female' ? 'Bride' : 'Groom'}</span>
                    </td>
                    <td className="py-3.5 pr-4 text-xs text-[#4A373A] tabular-nums">
                      {p.age} yrs · {p.religion} · {p.occupation}
                    </td>
                    <td className="py-3.5 pr-4 text-xs text-[#4A373A]">
                      {p.city}, {p.state}
                    </td>
                    <td className="py-3.5 pr-4 text-xs font-semibold">
                      <span
                        className={
                          p.status === 'active'
                            ? 'text-[#15803D]'
                            : p.status === 'pending_review'
                              ? 'text-[#A57C24]'
                              : 'text-[#755D61]'
                        }
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="py-3.5 text-right">
                      <div className="inline-flex flex-wrap justify-end gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            handleToggleProfile(p, {
                              status: p.status === 'active' ? 'paused' : 'active',
                            })
                          }
                          className="px-3 py-1 rounded border border-[#E2D6BE] text-xs font-medium text-[#5E0F1F] hover:bg-[#FAF6EE] cursor-pointer"
                        >
                          {p.status === 'active' ? 'Pause' : 'Approve Live'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleProfile(p, { verified: !p.verified })}
                          className={`inline-flex items-center gap-1 px-3 py-1 rounded text-xs font-medium cursor-pointer ${
                            p.verified
                              ? 'bg-[#15803D] text-white'
                              : 'border border-[#15803D]/40 text-[#15803D] hover:bg-emerald-50'
                          }`}
                        >
                          <Check className="w-3 h-3" />
                          {p.verified ? 'Verified' : 'Verify'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleProfile(p, { featured: !p.featured })}
                          className={`inline-flex items-center gap-1 px-3 py-1 rounded text-xs font-medium cursor-pointer ${
                            p.featured
                              ? 'bg-[#C49A3B] text-[#2A181B]'
                              : 'border border-[#C49A3B]/60 text-[#A57C24] hover:bg-[#FAF6EE]'
                          }`}
                        >
                          <Star className="w-3 h-3" />
                          {p.featured ? 'Featured' : 'Feature'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Inquiries Management */}
      <div className="bg-white rounded-xl border border-[#E8DEC8] p-6">
        <h2 className="font-serif text-2xl font-semibold text-[#5E0F1F] mb-4">
          Family &amp; Membership Inquiries ({inquiries.length})
        </h2>

        {inquiries.length === 0 ? (
          <p className="text-sm text-[#6B5457]">No inquiries submitted yet.</p>
        ) : (
          <div className="space-y-3">
            {inquiries.map((inq) => (
              <div
                key={inq.id}
                className="rounded-lg border border-[#E8DEC8] bg-[#FAF6EE] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-sm">
                    <span className="font-semibold text-[#5E0F1F]">{inq.name}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums font-medium text-[#2A181B]">{inq.phone}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-xs text-[#6B5457]">{inq.plan}</span>
                  </div>
                  <p className="text-xs text-[#4A373A]">{inq.message}</p>
                  {inq.city && <p className="text-xs text-[#755D61]">City: {inq.city}</p>}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <select
                    aria-label={`Status for ${inq.name}`}
                    value={inq.status}
                    onChange={(e) => handleInquiryStatus(inq, e.target.value as InquiryStatus)}
                    className="h-9 px-3 rounded-md bg-white border border-[#E2D6BE] text-xs font-medium text-[#2A181B]"
                  >
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="resolved">Resolved</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
