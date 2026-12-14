import {EnquiryForm} from './EnquiryForm';

const ONBOARDING_STEPS = [
  {
    step: '01',
    title: 'Submit Restaurant Enquiry',
    detail: 'Share your restaurant format, city, and operational priorities.',
  },
  {
    step: '02',
    title: 'Requirements Discussion',
    detail: 'Connect with the API Devs team to review your floor and kitchen flow.',
  },
  {
    step: '03',
    title: 'Platform Walkthrough',
    detail: 'Explore a guided demonstration tailored to your team roles.',
  },
  {
    step: '04',
    title: 'Onboarding Plan',
    detail: 'Outline setup and configuration steps suited to your restaurant.',
  },
];

interface ContactSectionProps {
  isPageRoot?: boolean;
}

export function ContactSection({isPageRoot = false}: ContactSectionProps) {
  const HeadingTag = isPageRoot ? 'h1' : 'h2';

  return (
    <section
      id="contact"
      className="scroll-mt-16 py-12 sm:py-16 lg:py-20 bg-[#FAF7F0] dark:bg-[#0D1716]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left: Heading + Onboarding Process */}
          <div className="lg:col-span-5">
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#0F4C45] dark:text-[#83CBB8]">
              <span
                className="h-[1.5px] w-6 bg-[#E8893A] dark:bg-[#FFB45E]"
                aria-hidden="true"
              />
              Connect With API Devs
            </p>
            <HeadingTag className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#172322] dark:text-[#F4F3EC] [text-wrap:balance]">
              Let&apos;s Talk About Your Restaurant.
            </HeadingTag>
            <p className="mt-4 text-base leading-relaxed text-[#66736E] dark:text-[#AFBDB6]">
              Whether you run an independent dining room, a café, a QSR
              counter, or a cloud kitchen, share your requirements and how you
              prefer to be reached.
            </p>

            <ol className="mt-8 space-y-4 border-t border-[#DDE4DE] dark:border-[#2A403B] pt-6">
              {ONBOARDING_STEPS.map((item) => (
                <li key={item.step} className="flex items-start gap-3.5">
                  <span className="mt-0.5 font-display text-xs font-bold text-[#C86416] dark:text-[#FFB45E] tabular-nums">
                    {item.step}
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-[#172322] dark:text-[#F4F3EC]">
                      {item.title}
                    </h3>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#66736E] dark:text-[#AFBDB6]">
                      {item.detail}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {/* Right: Enquiry Form Card */}
          <div className="lg:col-span-7 rounded-2xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] p-6 sm:p-8 shadow-xs">
            <EnquiryForm idPrefix="contact-form" submitLabel="Submit Enquiry" />
          </div>
        </div>
      </div>
    </section>
  );
}
