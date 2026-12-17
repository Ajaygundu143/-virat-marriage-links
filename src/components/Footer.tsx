import { useState } from 'react';
import { X } from 'lucide-react';
import type { ActiveView } from '../types';

interface FooterProps {
  onNavigate: (view: ActiveView) => void;
}

type LegalTopic = 'terms' | 'privacy' | 'help' | null;

export function Footer({ onNavigate }: FooterProps) {
  const [topic, setTopic] = useState<LegalTopic>(null);

  return (
    <footer className="bg-[#5E0F1F] border-t-4 border-[#C49A3B] text-[#F8EFE2]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {/* Column 1: Bureau Summary */}
          <div>
            <h3 className="font-serif text-xl font-semibold text-[#F5D98B] mb-3">
              Virat Marriage Links
            </h3>
            <p className="text-sm text-[#F8EFE2]/85 leading-relaxed max-w-xs">
              Trusted introductions for families across Siddipet, Telangana &amp; India since 2010.
              Led by Polasa Ramu with free registration and verified family profiles.
            </p>
          </div>

          {/* Column 2: Contact */}
          <div>
            <h3 className="font-serif text-xl font-semibold text-[#F5D98B] mb-3">Contact</h3>
            <address className="not-italic text-sm text-[#F8EFE2]/90 space-y-1.5 leading-relaxed">
              <p>Main Office: Siddipet, Telangana 502103</p>
              <p>Branch: 12 Banjara Hills Road, Hyderabad 500034</p>
              <p className="tabular-nums">
                <a href="tel:+917569396550" className="hover:text-[#F5D98B] transition-colors">
                  +91 7569396550
                </a>
              </p>
              <p>
                <a
                  href="mailto:care@viratmarriagelinks.in"
                  className="hover:text-[#F5D98B] transition-colors"
                >
                  care@viratmarriagelinks.in
                </a>
              </p>
            </address>
          </div>

          {/* Column 3: Help */}
          <div>
            <h3 className="font-serif text-xl font-semibold text-[#F5D98B] mb-3">Help</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => setTopic('terms')}
                  className="text-[#F5D98B] hover:underline cursor-pointer"
                >
                  Terms and conditions
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setTopic('privacy')}
                  className="text-[#F5D98B] hover:underline cursor-pointer"
                >
                  Privacy policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setTopic('help')}
                  className="text-[#F5D98B] hover:underline cursor-pointer"
                >
                  Help and support
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('contact');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="text-[#F5D98B] hover:underline cursor-pointer"
                >
                  Contact our Siddipet desk
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#F8EFE2]/70">
          <p>© {new Date().getFullYear()} Virat Marriage Links. All rights reserved.</p>
          <p>Founder: Polasa Ramu · Siddipet, Telangana</p>
        </div>
      </div>

      {/* Legal / Help Modal */}
      {topic && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
        >
          <div className="bg-white text-[#2A181B] rounded-xl border border-[#E8DEC8] max-w-lg w-full p-6 shadow-xl">
            <div className="flex items-center justify-between gap-4 mb-4">
              <h4 className="font-serif text-2xl font-semibold text-[#5E0F1F]">
                {topic === 'terms'
                  ? 'Terms and Conditions'
                  : topic === 'privacy'
                    ? 'Privacy Policy'
                    : 'Help and Support'}
              </h4>
              <button
                type="button"
                aria-label="Close dialog"
                onClick={() => setTopic(null)}
                className="p-1.5 rounded-md text-[#5E0F1F] hover:bg-[#FAF6EE] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {topic === 'terms' && (
              <p className="text-sm text-[#4A373A] leading-relaxed">
                Virat Marriage Links serves families and individuals seeking lawful matrimonial
                introductions. Profiles must represent genuine individuals aged 18 years or older
                with accurate personal, educational, and family details. Our verification team
                reviews each submission before it becomes publicly visible.
              </p>
            )}
            {topic === 'privacy' && (
              <p className="text-sm text-[#4A373A] leading-relaxed">
                Your phone number, email address, guardian contact, and home address are stored in a
                strictly isolated private record. Public directory listings never expose contact
                details—they are shared only when both families accept an introduction request.
              </p>
            )}
            {topic === 'help' && (
              <div className="text-sm text-[#4A373A] leading-relaxed space-y-2">
                <p>
                  Need help registering a profile for your son, daughter, or relative? Call or
                  WhatsApp Polasa Ramu directly at{' '}
                  <span className="font-semibold text-[#5E0F1F] tabular-nums">+91 7569396550</span>.
                </p>
                <p>Office hours: Monday to Sunday, 9:30 AM – 8:00 PM IST (Siddipet &amp; Hyderabad).</p>
              </div>
            )}

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setTopic(null)}
                className="px-5 py-2 rounded-md bg-[#5E0F1F] text-white text-sm font-medium hover:bg-[#751528] cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
}
