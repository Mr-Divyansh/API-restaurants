import {useEffect, useRef} from 'react';
import {X} from 'lucide-react';

export type LegalDocType = 'privacy' | 'terms' | null;

interface LegalModalProps {
  docType: LegalDocType;
  onClose: () => void;
}

export function LegalModal({docType, onClose}: LegalModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!docType) return;
    const previousFocused = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    closeButtonRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      previousFocused?.focus?.();
    };
  }, [docType, onClose]);

  if (!docType) return null;

  const isPrivacy = docType === 'privacy';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        className="fixed inset-0 bg-[#0D1716]/70 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-lg rounded-2xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#DDE4DE] dark:border-[#2A403B]">
          <h2
            id="legal-modal-title"
            className="font-display text-xl font-bold text-[#172322] dark:text-[#F4F3EC]"
          >
            {isPrivacy ? 'Privacy Policy Overview' : 'Terms & Conditions Overview'}
          </h2>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close legal notice"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] text-[#66736E] hover:bg-[#F1F4EF] hover:text-[#172322] dark:text-[#AFBDB6] dark:hover:bg-[#1B2D2A] dark:hover:text-[#F4F3EC] transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#66736E] dark:text-[#AFBDB6]">
          {isPrivacy ? (
            <>
              <p>
                API Restaurant is currently in its initial public website stage.
                No remote tracking or automated marketing profiles are active on
                this website.
              </p>
              <p>
                Only your Light/Dark theme preference is saved locally in your
                browser. When backend enquiry integration is connected, details
                submitted via the demo or contact form will be used solely by
                API Devs to respond to your restaurant onboarding request.
              </p>
            </>
          ) : (
            <>
              <p>
                This website introduces the upcoming API Restaurant management
                platform by API Devs. Product previews displayed on the site are
                illustrative concepts using sample data.
              </p>
              <p>
                Subscription plans, onboarding terms, and service agreements are
                finalized directly with each hospitality partner prior to
                activation.
              </p>
            </>
          )}
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-[#0F4C45] hover:bg-[#0b3b35] dark:bg-[#83CBB8] dark:hover:bg-[#70bca8] px-4 py-2 text-xs font-semibold text-[#FAF7F0] dark:text-[#0D1716] transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
