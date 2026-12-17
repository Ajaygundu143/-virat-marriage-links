import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { ArrowRight, CheckCircle2, Phone, SlidersHorizontal, X } from 'lucide-react';
import { ADMIN_EMAIL, auth } from './firebase';
import {
  fetchActiveProfiles,
  fetchMyProfile,
  fetchShortlist,
  fetchStories,
  logOutUser,
  sendInterestRequest,
  signInWithGoogle,
  subscribeMyInterests,
  toggleShortlist,
} from './services/firestoreService';
import {
  BUREAU_BANNER_IMAGE,
  FALLBACK_DISPLAY_PROFILES,
  INITIAL_SEED_STORIES,
  WHY_CHOOSE_US,
} from './data/initialCatalog';
import type {
  ActiveView,
  InquiryPlan,
  MatchInterest,
  MatrimonialProfile,
  SearchFilters,
  ShortlistItem,
  SuccessStory,
} from './types';
import { RELIGIONS } from './utils/validation';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ProfileCard } from './components/ProfileCard';
import { ProfileModal } from './components/ProfileModal';
import { Footer } from './components/Footer';
import { AuthModal } from './components/AuthModal';
import { PagesSection } from './components/PagesSection';
import { MemberPortal } from './components/MemberPortal';
import { AdminConsole } from './components/AdminConsole';

const DEFAULT_FILTERS: SearchFilters = {
  lookingFor: 'Bride',
  minAge: 22,
  maxAge: 35,
  religion: 'Any',
  cityOrState: '',
  verifiedOnly: false,
};

function AppContent() {
  const [activeView, setActiveView] = useState<ActiveView>('home');
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [profiles, setProfiles] = useState<MatrimonialProfile[]>(FALLBACK_DISPLAY_PROFILES);
  const [stories, setStories] = useState<SuccessStory[]>(INITIAL_SEED_STORIES);
  const [loadingProfiles, setLoadingProfiles] = useState(true);

  const [myProfile, setMyProfile] = useState<MatrimonialProfile | null>(null);
  const [shortlist, setShortlist] = useState<ShortlistItem[]>([]);
  const [sentInterests, setSentInterests] = useState<MatchInterest[]>([]);
  const [receivedInterests, setReceivedInterests] = useState<MatchInterest[]>([]);

  const [filters, setFilters] = useState<SearchFilters>(DEFAULT_FILTERS);
  const [selectedProfile, setSelectedProfile] = useState<MatrimonialProfile | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [selectedPlanForInquiry, setSelectedPlanForInquiry] =
    useState<InquiryPlan>('General Inquiry');
  const [toast, setToast] = useState<{ type: 'ok' | 'info' | 'err'; text: string } | null>(null);

  const isAdmin = Boolean(
    user && user.emailVerified && user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase(),
  );

  const showToast = useCallback((type: 'ok' | 'info' | 'err', text: string) => {
    setToast({ type, text });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 5000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const loadPublicCatalog = useCallback(async () => {
    setLoadingProfiles(true);
    try {
      const [dbProfiles, dbStories] = await Promise.all([
        fetchActiveProfiles(),
        fetchStories(),
      ]);
      setProfiles(dbProfiles.length > 0 ? dbProfiles : FALLBACK_DISPLAY_PROFILES);
      setStories(dbStories.length > 0 ? dbStories : INITIAL_SEED_STORIES);
    } catch {
      setProfiles(FALLBACK_DISPLAY_PROFILES);
      setStories(INITIAL_SEED_STORIES);
    } finally {
      setLoadingProfiles(false);
    }
  }, []);

  useEffect(() => {
    void loadPublicCatalog();
  }, [loadPublicCatalog]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const refreshMemberData = useCallback(async () => {
    if (!user) {
      setMyProfile(null);
      setShortlist([]);
      return;
    }
    const [mine, saved] = await Promise.all([
      fetchMyProfile(user.uid),
      fetchShortlist(user.uid),
    ]);
    setMyProfile(mine);
    setShortlist(saved);
  }, [user]);

  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      setMyProfile(null);
      setShortlist([]);
      setSentInterests([]);
      setReceivedInterests([]);
      return;
    }
    void refreshMemberData();
    const unsubInterests = subscribeMyInterests(user.uid, (sent, received) => {
      setSentInterests(sent);
      setReceivedInterests(received);
    });
    return unsubInterests;
  }, [authReady, user, refreshMemberData]);

  const shortlistedIds = useMemo(() => new Set(shortlist.map((s) => s.profileId)), [shortlist]);

  const interestStatusByProfileId = useMemo(() => {
    const map = new Map<string, 'pending' | 'accepted' | 'declined'>();
    for (const item of sentInterests) {
      map.set(item.receiverProfileId, item.status);
    }
    for (const item of receivedInterests) {
      if (item.status === 'accepted') {
        map.set(item.senderProfileId, 'accepted');
      }
    }
    return map;
  }, [sentInterests, receivedInterests]);

  const filteredProfiles = useMemo(() => {
    const cityNeedle = filters.cityOrState.trim().toLowerCase();
    return profiles.filter((p) => {
      if (filters.lookingFor === 'Bride' && p.gender !== 'Female') return false;
      if (filters.lookingFor === 'Groom' && p.gender !== 'Male') return false;
      if (p.age < filters.minAge || p.age > filters.maxAge) return false;
      if (filters.religion !== 'Any' && p.religion.toLowerCase() !== filters.religion.toLowerCase()) {
        return false;
      }
      if (filters.verifiedOnly && !p.verified) return false;
      if (
        cityNeedle &&
        !p.city.toLowerCase().includes(cityNeedle) &&
        !p.state.toLowerCase().includes(cityNeedle)
      ) {
        return false;
      }
      return true;
    });
  }, [profiles, filters]);

  const featuredProfiles = useMemo(() => {
    const featured = profiles.filter((p) => p.featured);
    return (featured.length > 0 ? featured : profiles).slice(0, 4);
  }, [profiles]);

  const handleFreeRegisterClick = () => {
    if (!user) {
      setAuthModalOpen(true);
      showToast('info', 'Sign in with Google to complete your Free Registration.');
      return;
    }
    setActiveView('portal');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSendInterest = async (target: MatrimonialProfile, note = '') => {
    if (!user) {
      setAuthModalOpen(true);
      showToast('info', 'Please sign in to send an interest request.');
      return;
    }
    if (!myProfile) {
      setSelectedProfile(null);
      setActiveView('portal');
      showToast(
        'info',
        'Complete your Free Registration biodata first so the other family can view your introduction.',
      );
      return;
    }
    if (target.ownerId === user.uid) {
      showToast('info', 'This is your own profile.');
      return;
    }
    if (target.isFallbackSample) {
      showToast(
        'info',
        isAdmin
          ? 'Open Bureau Desk and click "Publish Initial Bureau Catalog" to activate sample profiles in Firestore.'
          : 'This sample showcase profile is awaiting catalog sync. Register your profile or check back shortly.',
      );
      return;
    }
    try {
      await sendInterestRequest({
        senderProfile: myProfile,
        receiverProfile: target,
        message:
          note ||
          `Namaste, ${myProfile.fullName}'s family would like to connect with ${target.fullName}'s family.`,
      });
      showToast('ok', `Interest sent to ${target.fullName}.`);
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to send interest.');
    }
  };

  const handleToggleShortlist = async (target: MatrimonialProfile) => {
    if (!user) {
      setAuthModalOpen(true);
      showToast('info', 'Please sign in to shortlist profiles.');
      return;
    }
    if (target.isFallbackSample) {
      showToast(
        'info',
        isAdmin
          ? 'Open Bureau Desk to publish the initial catalog to Firestore first.'
          : 'Sample showcase profile — register your profile or browse live entries.',
      );
      return;
    }
    const currentlySaved = shortlistedIds.has(target.id);
    try {
      const saved = await toggleShortlist(target, currentlySaved);
      await refreshMemberData();
      showToast(
        'ok',
        saved ? `${target.fullName} added to your shortlist.` : `${target.fullName} removed from shortlist.`,
      );
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Could not update shortlist.');
    }
  };

  const handleRemoveShortlist = async (profileId: string) => {
    const match = profiles.find((p) => p.id === profileId);
    if (!match) return;
    await toggleShortlist(match, true);
    await refreshMemberData();
  };

  const handleOpenProfileById = (profileId: string) => {
    const found = profiles.find((p) => p.id === profileId);
    if (found) {
      setSelectedProfile(found);
    } else {
      showToast('info', 'Profile details are currently unavailable or paused.');
    }
  };

  const handleSignOut = async () => {
    await logOutUser();
    setActiveView('home');
    showToast('info', 'You have been signed out.');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF6EE] text-[#2A181B]">
      <Header
        activeView={activeView}
        onNavigate={setActiveView}
        user={user}
        isAdmin={isAdmin}
        onOpenAuthModal={() => setAuthModalOpen(true)}
        onSignOut={handleSignOut}
      />

      {/* Non-blocking feedback toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 right-4 z-50 max-w-sm bg-white border border-[#C49A3B] rounded-lg shadow-lg px-4 py-3 flex items-start gap-3"
        >
          <CheckCircle2
            className={`w-5 h-5 shrink-0 mt-0.5 ${
              toast.type === 'err'
                ? 'text-red-600'
                : toast.type === 'ok'
                  ? 'text-[#15803D]'
                  : 'text-[#C49A3B]'
            }`}
          />
          <p className="text-xs sm:text-sm text-[#2A181B] flex-1">{toast.text}</p>
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => setToast(null)}
            className="text-[#755D61] hover:text-[#2A181B] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <main className="flex-1">
        {activeView === 'home' && (
          <>
            <HeroSection
              filters={filters}
              onChangeFilters={setFilters}
              onSearchSubmit={() => {
                setActiveView('profiles');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onFreeRegister={handleFreeRegisterClick}
            />

            {/* Featured Profiles (Matching Page 1 & 2 of Wireframe) */}
            <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-14 pb-16">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <div>
                  <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#2A181B]">
                    Featured profiles
                  </h2>
                  <p className="text-sm text-[#6B5457] mt-1">
                    Verified brides and grooms from Telangana and across India.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setFilters({ ...DEFAULT_FILTERS, lookingFor: 'Any' });
                    setActiveView('profiles');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5E0F1F] hover:text-[#C49A3B] transition-colors cursor-pointer self-start sm:self-auto"
                >
                  Browse all profiles <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {loadingProfiles ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[1, 2, 3].map((n) => (
                    <div
                      key={n}
                      className="h-80 rounded-xl bg-white border border-[#E8DEC8] animate-pulse"
                    />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {featuredProfiles.map((profile) => (
                    <ProfileCard
                      key={profile.id}
                      profile={profile}
                      isShortlisted={shortlistedIds.has(profile.id)}
                      interestStatus={interestStatusByProfileId.get(profile.id) ?? null}
                      onViewProfile={setSelectedProfile}
                      onSendInterest={(p) => void handleSendInterest(p)}
                      onToggleShortlist={(p) => void handleToggleShortlist(p)}
                    />
                  ))}
                </div>
              )}
            </section>

            {/* Official Siddipet Bureau Feature Strip (Incorporating Attached Branding Banner) */}
            <section className="bg-[#F4ECDC] border-y border-[#E8DEC8] py-12 sm:py-16">
              <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-6">
                  <div className="rounded-xl overflow-hidden border-2 border-[#C49A3B] shadow-sm bg-[#5E0F1F]">
                    <img
                      src={BUREAU_BANNER_IMAGE}
                      alt="Virat Marriage Links — Polasa Ramu, Free Registration, Siddipet 7569396550"
                      referrerPolicy="no-referrer"
                      className="w-full h-auto object-cover"
                    />
                  </div>
                </div>
                <div className="lg:col-span-6 space-y-4">
                  <p className="text-xs font-semibold tracking-wide text-[#A57C24]">
                    Siddipet &amp; Telangana Regional Bureau
                  </p>
                  <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#5E0F1F] text-balance">
                    Virat Marriage Links — Guided by Polasa Ramu
                  </h2>
                  <p className="text-sm sm:text-base text-[#4A373A] leading-relaxed">
                    Families looking for personal, trustworthy introductions can register free
                    online or call our Siddipet office directly. Every biodata is screened so
                    families connect with confidence.
                  </p>
                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={handleFreeRegisterClick}
                      className="px-6 py-2.5 rounded-md bg-[#5E0F1F] text-white text-sm font-semibold hover:bg-[#751528] transition-colors cursor-pointer"
                    >
                      Free Registration
                    </button>
                    <a
                      href="tel:+917569396550"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md border border-[#5E0F1F] text-[#5E0F1F] text-sm font-semibold hover:bg-white transition-colors tabular-nums"
                    >
                      <Phone className="w-4 h-4" /> 7569396550
                    </a>
                  </div>
                </div>
              </div>
            </section>

            {/* Success Stories (Matching Page 2 of Wireframe) */}
            <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#2A181B] mb-8">
                Success stories
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {stories.map((story) => (
                  <article
                    key={story.id}
                    className="bg-white rounded-xl border border-[#E8DEC8] p-6 space-y-2.5"
                  >
                    <h3 className="font-serif text-xl font-semibold text-[#5E0F1F]">
                      {story.coupleNames}
                    </h3>
                    <p className="text-sm text-[#4A373A] leading-relaxed">{story.story}</p>
                    <p className="text-xs text-[#755D61] pt-1">
                      {story.location} · {story.weddingDate}
                    </p>
                  </article>
                ))}
              </div>
            </section>

            {/* Why Choose Us (Matching Page 2 & 3 of Wireframe) */}
            <section className="bg-[#F2E9D8] border-t border-[#E8DEC8] py-16">
              <div className="max-w-6xl mx-auto px-4 sm:px-6">
                <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#2A181B] mb-8">
                  Why choose us
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {WHY_CHOOSE_US.map((item) => (
                    <div
                      key={item.title}
                      className="bg-white rounded-xl border border-[#E8DEC8] p-6 space-y-2"
                    >
                      <h3 className="font-serif text-xl font-semibold text-[#5E0F1F]">
                        {item.title}
                      </h3>
                      <p className="text-sm text-[#4A373A] leading-relaxed">{item.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </>
        )}

        {activeView === 'profiles' && (
          <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
              <div>
                <p className="text-xs font-semibold text-[#A57C24] mb-1">
                  Verified Matchmaking Directory
                </p>
                <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#5E0F1F]">
                  Browse Partner Profiles
                </h1>
              </div>
              <button
                type="button"
                onClick={handleFreeRegisterClick}
                className="px-5 py-2.5 rounded-md bg-[#C49A3B] text-[#2A181B] text-sm font-semibold hover:bg-[#D8B45A] transition-colors cursor-pointer self-start sm:self-auto"
              >
                Add Your Free Profile
              </button>
            </div>

            {/* Filter Toolbar */}
            <div className="bg-white rounded-xl border border-[#E8DEC8] p-5 mb-8">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#5E0F1F] mb-4">
                <SlidersHorizontal className="w-4 h-4 text-[#C49A3B]" />
                <span>Refine Search</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 items-end">
                <div>
                  <label htmlFor="dir-looking" className="block text-xs font-semibold text-[#5C4448] mb-1">
                    Looking for
                  </label>
                  <select
                    id="dir-looking"
                    value={filters.lookingFor}
                    onChange={(e) =>
                      setFilters({
                        ...filters,
                        lookingFor: e.target.value as SearchFilters['lookingFor'],
                      })
                    }
                    className="w-full h-10 px-3 rounded-lg bg-[#FAF6EE] border border-[#E2D6BE] text-sm"
                  >
                    <option value="Any">All Profiles</option>
                    <option value="Bride">Bride</option>
                    <option value="Groom">Groom</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="dir-min-age" className="block text-xs font-semibold text-[#5C4448] mb-1">
                    Min Age
                  </label>
                  <input
                    id="dir-min-age"
                    type="number"
                    min={18}
                    max={75}
                    value={filters.minAge}
                    onChange={(e) =>
                      setFilters({ ...filters, minAge: Number(e.target.value) || 18 })
                    }
                    className="w-full h-10 px-3 rounded-lg bg-[#FAF6EE] border border-[#E2D6BE] text-sm tabular-nums"
                  />
                </div>

                <div>
                  <label htmlFor="dir-max-age" className="block text-xs font-semibold text-[#5C4448] mb-1">
                    Max Age
                  </label>
                  <input
                    id="dir-max-age"
                    type="number"
                    min={18}
                    max={75}
                    value={filters.maxAge}
                    onChange={(e) =>
                      setFilters({ ...filters, maxAge: Number(e.target.value) || 45 })
                    }
                    className="w-full h-10 px-3 rounded-lg bg-[#FAF6EE] border border-[#E2D6BE] text-sm tabular-nums"
                  />
                </div>

                <div>
                  <label htmlFor="dir-religion" className="block text-xs font-semibold text-[#5C4448] mb-1">
                    Religion
                  </label>
                  <select
                    id="dir-religion"
                    value={filters.religion}
                    onChange={(e) => setFilters({ ...filters, religion: e.target.value })}
                    className="w-full h-10 px-3 rounded-lg bg-[#FAF6EE] border border-[#E2D6BE] text-sm"
                  >
                    <option value="Any">Any</option>
                    {RELIGIONS.map((rel) => (
                      <option key={rel} value={rel}>
                        {rel}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="dir-city" className="block text-xs font-semibold text-[#5C4448] mb-1">
                    City or State
                  </label>
                  <input
                    id="dir-city"
                    type="text"
                    placeholder="Siddipet, Hyderabad..."
                    value={filters.cityOrState}
                    onChange={(e) => setFilters({ ...filters, cityOrState: e.target.value })}
                    className="w-full h-10 px-3 rounded-lg bg-[#FAF6EE] border border-[#E2D6BE] text-sm"
                  />
                </div>

                <div className="flex items-center justify-between gap-2 h-10">
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-[#4A373A] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={filters.verifiedOnly}
                      onChange={(e) => setFilters({ ...filters, verifiedOnly: e.target.checked })}
                      className="rounded border-[#C49A3B] text-[#5E0F1F]"
                    />
                    Verified only
                  </label>
                  <button
                    type="button"
                    onClick={() => setFilters({ ...DEFAULT_FILTERS, lookingFor: 'Any' })}
                    className="text-xs font-semibold text-[#5E0F1F] hover:underline cursor-pointer"
                  >
                    Reset
                  </button>
                </div>
              </div>
            </div>

            {filteredProfiles.length === 0 ? (
              <div className="bg-white rounded-xl border border-[#E8DEC8] p-10 text-center space-y-3">
                <h2 className="font-serif text-2xl font-semibold text-[#5E0F1F]">
                  No matching profiles found
                </h2>
                <p className="text-sm text-[#6B5457]">
                  Try broadening the age range, city filter, or select &quot;All Profiles&quot;.
                </p>
                <button
                  type="button"
                  onClick={() => setFilters({ ...DEFAULT_FILTERS, lookingFor: 'Any' })}
                  className="px-5 py-2 rounded-md bg-[#5E0F1F] text-white text-sm font-medium cursor-pointer"
                >
                  Show All Active Profiles
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProfiles.map((profile) => (
                  <ProfileCard
                    key={profile.id}
                    profile={profile}
                    isShortlisted={shortlistedIds.has(profile.id)}
                    interestStatus={interestStatusByProfileId.get(profile.id) ?? null}
                    onViewProfile={setSelectedProfile}
                    onSendInterest={(p) => void handleSendInterest(p)}
                    onToggleShortlist={(p) => void handleToggleShortlist(p)}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {(activeView === 'about' || activeView === 'membership' || activeView === 'contact') && (
          <PagesSection
            section={activeView}
            onFreeRegister={handleFreeRegisterClick}
            onBrowseProfiles={() => {
              setFilters({ ...DEFAULT_FILTERS, lookingFor: 'Any' });
              setActiveView('profiles');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            selectedPlanForInquiry={selectedPlanForInquiry}
            onSelectPlanForInquiry={(plan) => {
              setSelectedPlanForInquiry(plan);
              setActiveView('contact');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeView === 'portal' &&
          (user ? (
            <MemberPortal
              user={user}
              isAdmin={isAdmin}
              myProfile={myProfile}
              sentInterests={sentInterests}
              receivedInterests={receivedInterests}
              shortlist={shortlist}
              onRefreshMyProfile={refreshMemberData}
              onRemoveShortlist={handleRemoveShortlist}
              onOpenProfileById={handleOpenProfileById}
              onSignOut={() => void handleSignOut()}
            />
          ) : (
            <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-4">
              <h1 className="font-serif text-3xl font-semibold text-[#5E0F1F]">
                Sign in to access your Member Portal
              </h1>
              <p className="text-sm text-[#4A373A]">
                Create your free biodata profile, manage received interests, and view your
                shortlisted matches.
              </p>
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="px-6 py-2.5 rounded-md bg-[#5E0F1F] text-white text-sm font-semibold cursor-pointer"
              >
                Login / Free Registration
              </button>
            </div>
          ))}

        {activeView === 'admin' && isAdmin && (
          <AdminConsole onCatalogUpdated={loadPublicCatalog} />
        )}
      </main>

      <Footer onNavigate={setActiveView} />

      <ProfileModal
        profile={selectedProfile}
        currentUid={user?.uid ?? null}
        isAdmin={isAdmin}
        isShortlisted={selectedProfile ? shortlistedIds.has(selectedProfile.id) : false}
        interestStatus={
          selectedProfile ? (interestStatusByProfileId.get(selectedProfile.id) ?? null) : null
        }
        onClose={() => setSelectedProfile(null)}
        onSendInterest={(p, note) => void handleSendInterest(p, note)}
        onToggleShortlist={(p) => void handleToggleShortlist(p)}
      />

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onGoogleSignIn={async () => {
          await signInWithGoogle();
          showToast('ok', 'Signed in successfully.');
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}
