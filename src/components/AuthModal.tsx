import { useState } from 'react';
import { ShieldCheck, X } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGoogleSignIn: () => Promise<void>;
}

export function AuthModal({ isOpen, onClose, onGoogleSignIn }: AuthModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSignIn = async () => {
    setLoading(true);
    setError(null);
    try {
      await onGoogleSignIn();
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not complete sign-in. Please allow popups and try again.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
    >
      <div className="bg-white rounded-xl border border-[#E8DEC8] max-w-md w-full overflow-hidden shadow-xl">
        <div className="bg-[#5E0F1F] px-6 py-5 flex items-center justify-between text-white">
          <div>
            <h2 id="auth-modal-title" className="font-serif text-2xl font-semibold text-[#F5D98B]">
              Member Login &amp; Free Registration
            </h2>
            <p className="text-xs text-[#F8EFE2]/80 mt-0.5">
              Virat Marriage Links · Verified Family Access
            </p>
          </div>
          <button
            type="button"
            aria-label="Close sign in dialog"
            onClick={onClose}
            className="p-1.5 rounded-md text-[#F5D98B] hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="bg-[#FAF6EE] border border-[#E8DEC8] rounded-lg p-4 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5" />
            <p className="text-xs sm:text-sm text-[#4A373A] leading-relaxed">
              Sign in securely with your verified Google account to register a free biodata
              profile, send interests, shortlist matches, and control who sees your contact
              details.
            </p>
          </div>

          {error && (
            <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-xs text-red-800">
              {error}
            </div>
          )}

          <button
            type="button"
            disabled={loading}
            onClick={handleSignIn}
            className="w-full py-3 px-4 rounded-lg bg-[#5E0F1F] text-white text-sm font-semibold hover:bg-[#751528] transition-colors disabled:opacity-60 cursor-pointer flex items-center justify-center gap-2.5"
          >
            <span>{loading ? 'Connecting...' : 'Continue with Google'}</span>
          </button>

          <p className="text-center text-xs text-[#755D61]">
            Prefer offline assistance? Call Polasa Ramu at{' '}
            <span className="font-semibold text-[#5E0F1F] tabular-nums">+91 7569396550</span>.
          </p>
        </div>
      </div>
    </div>
  );
}
