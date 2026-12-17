import { useEffect, useState } from 'react';
import { Check, MapPin, Phone, Mail, Clock } from 'lucide-react';
import type { InquiryPlan } from '../types';
import { BUREAU_BANNER_IMAGE } from '../data/initialCatalog';
import { INQUIRY_PLANS } from '../utils/validation';

interface MembershipPlan {
  id: string;
  name: string;
  price: string;
  duration: string;
  highlight: boolean;
  features: string[];
}

interface BureauApiPayload {
  membershipPlans: MembershipPlan[];
}

interface PagesSectionProps {
  section: 'about' | 'membership' | 'contact';
  onFreeRegister: () => void;
  onBrowseProfiles: () => void;
  selectedPlanForInquiry: InquiryPlan;
  onSelectPlanForInquiry: (plan: InquiryPlan) => void;
}

const DEFAULT_PLANS: MembershipPlan[] = [
  {
    id: 'free',
    name: 'Free Registration',
    price: '₹0',
    duration: 'Lifetime Basic',
    highlight: true,
    features: [
      'Create verified biodata profile free of cost',
      'Browse active bride & groom profiles',
      'Receive incoming family interest requests',
      'Privacy control over phone & contact details',
    ],
  },
  {
    id: 'silver',
    name: 'Silver Family Plan',
    price: '₹2,500',
    duration: '6 Months',
    highlight: false,
    features: [
      'Send up to 30 direct family interests',
      'Priority profile verification badge',
      'Shortlist & compare up to 50 profiles',
      'WhatsApp & phone assistance from Siddipet desk',
    ],
  },
  {
    id: 'gold',
    name: 'Gold Assisted Plan',
    price: '₹5,500',
    duration: '12 Months',
    highlight: false,
    features: [
      'Personal matchmaking guidance by Polasa Ramu',
      'Unlimited interest requests & contact unlocks',
      'Horoscope & family background coordination',
      'Featured placement in regional searches',
    ],
  },
  {
    id: 'platinum',
    name: 'Platinum Priority Plan',
    price: '₹11,000',
    duration: 'Until Marriage',
    highlight: false,
    features: [
      'Dedicated relationship manager & family meetings',
      'NRI & metro executive profile curation',
      'Confidential offline introductions',
      'Support until auspicious wedding finalization',
    ],
  },
];

export function PagesSection({
  section,
  onFreeRegister,
  onBrowseProfiles,
  selectedPlanForInquiry,
  onSelectPlanForInquiry,
}: PagesSectionProps) {
  const [plans, setPlans] = useState<MembershipPlan[]>(DEFAULT_PLANS);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('Siddipet');
  const [plan, setPlan] = useState<InquiryPlan>(selectedPlanForInquiry);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitFeedback, setSubmitFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null,
  );

  useEffect(() => {
    setPlan(selectedPlanForInquiry);
  }, [selectedPlanForInquiry]);

  useEffect(() => {
    if (section !== 'membership') return;
    fetch('/api/bureau')
      .then((r) => (r.ok ? r.json() : null))
      .then((data: BureauApiPayload | null) => {
        if (data?.membershipPlans?.length) {
          setPlans(data.membershipPlans);
        }
      })
      .catch(() => {
        // Fallback to default plans seamlessly
      });
  }, [section]);

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitFeedback(null);
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, email, city, plan, message }),
      });
      const body = (await res.json()) as { error?: string; id?: string };
      if (!res.ok) {
        throw new Error(body.error || 'Could not submit inquiry.');
      }
      setSubmitFeedback({
        type: 'ok',
        text: 'Thank you! Your inquiry has been received by Polasa Ramu & our Siddipet desk. We will call you shortly.',
      });
      setName('');
      setPhone('');
      setEmail('');
      setMessage('');
    } catch (err) {
      setSubmitFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to send inquiry right now.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (section === 'about') {
    return (
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-6 space-y-5 flex flex-col justify-center">
            <p className="text-xs font-semibold tracking-wide text-[#A57C24]">
              About Virat Marriage Links · Established 2010
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#5E0F1F] text-balance">
              Trusted Family Introductions Built on Respect &amp; Privacy
            </h1>
            <p className="text-base text-[#4A373A] leading-relaxed">
              Founded by <strong className="text-[#5E0F1F]">Polasa Ramu</strong> in Siddipet,
              Telangana, Virat Marriage Links bridges traditional family values with modern
              verification. Whether parents are searching for their children or working
              professionals are seeking a compatible partner, every profile is manually reviewed
              before going live.
            </p>
            <p className="text-base text-[#4A373A] leading-relaxed">
              With <strong className="text-[#5E0F1F]">Free Registration</strong> for all families
              and strict contact-privacy controls, personal phone numbers and addresses remain
              hidden until both sides mutually accept an introduction.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={onFreeRegister}
                className="px-6 py-2.5 rounded-md bg-[#5E0F1F] text-white text-sm font-semibold hover:bg-[#751528] transition-colors cursor-pointer"
              >
                Register Free Today
              </button>
              <button
                type="button"
                onClick={onBrowseProfiles}
                className="px-6 py-2.5 rounded-md border border-[#5E0F1F]/40 text-[#5E0F1F] text-sm font-semibold hover:bg-[#F4ECDC] transition-colors cursor-pointer"
              >
                Browse Verified Profiles
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full rounded-xl overflow-hidden border-2 border-[#C49A3B] bg-[#5E0F1F] shadow-sm">
              <img
                src={BUREAU_BANNER_IMAGE}
                alt="Virat Marriage Links Siddipet — Polasa Ramu Free Registration 7569396550"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl border border-[#E8DEC8] p-6">
            <h2 className="font-serif text-xl font-semibold text-[#5E0F1F] mb-2">
              Personal Bureau Guidance
            </h2>
            <p className="text-sm text-[#4A373A] leading-relaxed">
              Direct guidance from Polasa Ramu in Siddipet and our Hyderabad desk for families who
              prefer thoughtful, offline-verified introductions.
            </p>
          </div>
          <div className="bg-white rounded-xl border border-[#E8DEC8] p-6">
            <h2 className="font-serif text-xl font-semibold text-[#5E0F1F] mb-2">
              100% Free Initial Registration
            </h2>
            <p className="text-sm text-[#4A373A] leading-relaxed">
              Every family can publish a verified biodata profile at zero cost and receive
              genuine match proposals with full control.
            </p>
          </div>
          <div className="bg-white rounded-xl border border-[#E8DEC8] p-6">
            <h2 className="font-serif text-xl font-semibold text-[#5E0F1F] mb-2">
              Mutual Consent Privacy
            </h2>
            <p className="text-sm text-[#4A373A] leading-relaxed">
              Phone numbers and residential addresses are never shown publicly—only unlocked when
              both families agree to connect.
            </p>
          </div>
        </div>
      </section>
    );
  }

  if (section === 'membership') {
    return (
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-semibold tracking-wide text-[#A57C24] mb-2">
            Transparent Bureau Membership
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#5E0F1F] text-balance">
            Start with Free Registration or Choose Assisted Matchmaking
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#4A373A] leading-relaxed">
            Every plan protects your contact privacy. Upgrade only if your family wants dedicated
            offline matchmaking assistance from Polasa Ramu.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {plans.map((p) => (
            <div
              key={p.id}
              className={`rounded-xl p-6 flex flex-col border ${
                p.highlight
                  ? 'bg-[#5E0F1F] text-white border-[#C49A3B]'
                  : 'bg-white text-[#2A181B] border-[#E8DEC8]'
              }`}
            >
              <h2
                className={`font-serif text-2xl font-semibold ${
                  p.highlight ? 'text-[#F5D98B]' : 'text-[#5E0F1F]'
                }`}
              >
                {p.name}
              </h2>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-3xl font-bold tabular-nums">{p.price}</span>
                <span
                  className={`text-xs ${p.highlight ? 'text-[#F8EFE2]/80' : 'text-[#6B5457]'}`}
                >
                  / {p.duration}
                </span>
              </div>

              <ul className="mt-6 space-y-3 text-sm flex-1">
                {p.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2">
                    <Check
                      className={`w-4 h-4 shrink-0 mt-0.5 ${
                        p.highlight ? 'text-[#F5D98B]' : 'text-[#15803D]'
                      }`}
                    />
                    <span className={p.highlight ? 'text-[#F8EFE2]/90' : 'text-[#4A373A]'}>
                      {feat}
                    </span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={() => {
                  if (p.id === 'free') {
                    onFreeRegister();
                  } else {
                    const mappedPlan: InquiryPlan =
                      p.id === 'silver'
                        ? 'Silver Family Plan'
                        : p.id === 'gold'
                          ? 'Gold Assisted Plan'
                          : 'Platinum Priority Plan';
                    onSelectPlanForInquiry(mappedPlan);
                  }
                }}
                className={`mt-6 w-full py-2.5 px-4 rounded-md text-sm font-semibold transition-colors cursor-pointer ${
                  p.highlight
                    ? 'bg-[#C49A3B] text-[#2A181B] hover:bg-[#D8B45A]'
                    : 'bg-[#5E0F1F] text-white hover:bg-[#751528]'
                }`}
              >
                {p.id === 'free' ? 'Register Free Now' : 'Request This Plan'}
              </button>
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left: Office Details & Official Banner */}
        <div className="lg:col-span-5 space-y-6">
          <div>
            <p className="text-xs font-semibold tracking-wide text-[#A57C24] mb-2">
              Reach Our Family Desk
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#5E0F1F]">
              Contact Virat Marriage Links
            </h1>
            <p className="mt-2 text-sm sm:text-base text-[#4A373A] leading-relaxed">
              Speak directly with <strong className="text-[#5E0F1F]">Polasa Ramu</strong> for free
              biodata registration, horoscope matching, or assisted family introductions.
            </p>
          </div>

          <div className="bg-white rounded-xl border border-[#E8DEC8] p-6 space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <Phone className="w-5 h-5 text-[#C49A3B] shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-[#5E0F1F] block">Direct Phone &amp; WhatsApp</span>
                <a
                  href="tel:+917569396550"
                  className="text-base font-semibold text-[#2A181B] tabular-nums hover:text-[#5E0F1F]"
                >
                  +91 7569396550
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[#C49A3B] shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-[#5E0F1F] block">Siddipet Main Office</span>
                <span className="text-[#4A373A]">Siddipet, Telangana 502103</span>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[#C49A3B] shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-[#5E0F1F] block">Hyderabad Branch</span>
                <span className="text-[#4A373A]">12 Banjara Hills Road, Hyderabad 500034</span>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-[#C49A3B] shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-[#5E0F1F] block">Email</span>
                <span className="text-[#4A373A]">care@viratmarriagelinks.in</span>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-[#C49A3B] shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-[#5E0F1F] block">Visiting Hours</span>
                <span className="text-[#4A373A]">Mon – Sun, 9:30 AM to 8:00 PM IST</span>
              </div>
            </div>
          </div>

          <div className="rounded-xl overflow-hidden border border-[#C49A3B] shadow-sm">
            <img
              src={BUREAU_BANNER_IMAGE}
              alt="Virat Marriage Links Siddipet Contact Card"
              referrerPolicy="no-referrer"
              className="w-full h-auto object-cover"
            />
          </div>
        </div>

        {/* Right: Database-Backed Callback / Inquiry Form */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-[#E8DEC8] p-6 sm:p-8 shadow-sm">
          <h2 className="font-serif text-2xl font-semibold text-[#5E0F1F] mb-1">
            Request a Bureau Callback
          </h2>
          <p className="text-sm text-[#6B5457] mb-6">
            Submit your inquiry below and our Siddipet team will reach out promptly.
          </p>

          <form onSubmit={handleInquirySubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="inq-name" className="block text-xs font-semibold text-[#5C4448] mb-1">
                  Full Name *
                </label>
                <input
                  id="inq-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={80}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Parent or applicant name"
                  className="w-full h-11 px-3 rounded-lg bg-[#FAF6EE] border border-[#E2D6BE] text-sm focus:outline-none focus:border-[#C49A3B]"
                />
              </div>
              <div>
                <label htmlFor="inq-phone" className="block text-xs font-semibold text-[#5C4448] mb-1">
                  Phone / WhatsApp *
                </label>
                <input
                  id="inq-phone"
                  type="tel"
                  required
                  minLength={7}
                  maxLength={20}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98480 00000"
                  className="w-full h-11 px-3 rounded-lg bg-[#FAF6EE] border border-[#E2D6BE] text-sm tabular-nums focus:outline-none focus:border-[#C49A3B]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="inq-email" className="block text-xs font-semibold text-[#5C4448] mb-1">
                  Email (optional)
                </label>
                <input
                  id="inq-email"
                  type="email"
                  maxLength={120}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="family@example.in"
                  className="w-full h-11 px-3 rounded-lg bg-[#FAF6EE] border border-[#E2D6BE] text-sm focus:outline-none focus:border-[#C49A3B]"
                />
              </div>
              <div>
                <label htmlFor="inq-city" className="block text-xs font-semibold text-[#5C4448] mb-1">
                  City / Town
                </label>
                <input
                  id="inq-city"
                  type="text"
                  maxLength={60}
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Siddipet, Hyderabad..."
                  className="w-full h-11 px-3 rounded-lg bg-[#FAF6EE] border border-[#E2D6BE] text-sm focus:outline-none focus:border-[#C49A3B]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="inq-plan" className="block text-xs font-semibold text-[#5C4448] mb-1">
                Inquiry / Membership Interest
              </label>
              <select
                id="inq-plan"
                value={plan}
                onChange={(e) => setPlan(e.target.value as InquiryPlan)}
                className="w-full h-11 px-3 rounded-lg bg-[#FAF6EE] border border-[#E2D6BE] text-sm focus:outline-none focus:border-[#C49A3B]"
              >
                {INQUIRY_PLANS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="inq-msg" className="block text-xs font-semibold text-[#5C4448] mb-1">
                Message / Match Preferences *
              </label>
              <textarea
                id="inq-msg"
                required
                rows={4}
                minLength={2}
                maxLength={800}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share brief details about the bride/groom and preferred time for a callback..."
                className="w-full p-3 rounded-lg bg-[#FAF6EE] border border-[#E2D6BE] text-sm focus:outline-none focus:border-[#C49A3B]"
              />
            </div>

            {submitFeedback && (
              <div
                className={`rounded-lg px-4 py-3 text-sm border ${
                  submitFeedback.type === 'ok'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-red-50 border-red-200 text-red-800'
                }`}
              >
                {submitFeedback.text}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto px-8 py-3 rounded-md bg-[#C49A3B] text-[#2A181B] text-sm font-semibold hover:bg-[#B2882D] transition-colors disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'Submitting...' : 'Submit Inquiry'}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
