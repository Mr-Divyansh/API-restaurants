import {useState} from 'react';
import {Store} from 'lucide-react';
import {BUSINESS_SEGMENTS} from '../data/homepageData';

function SegmentImage({src, alt, title}: {src: string; alt: string; title: string}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-[#F1F4EF] dark:bg-[#1B2D2A] p-6 text-center">
        <Store className="h-8 w-8 text-[#0F4C45] dark:text-[#83CBB8]" aria-hidden="true" />
        <span className="mt-2 text-xs font-semibold text-[#66736E] dark:text-[#AFBDB6]">
          {title}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setFailed(true)}
      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
    />
  );
}

export function WhoIsItForSection() {
  return (
    <section className="py-16 sm:py-20 lg:py-24 bg-[#FAF7F0] dark:bg-[#0D1716]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0F4C45] dark:text-[#83CBB8]">
              Hospitality Segments
            </p>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#172322] dark:text-[#F4F3EC] [text-wrap:balance]">
              Built Around the Needs of Food Businesses.
            </h2>
          </div>

          <p className="max-w-md text-sm leading-relaxed text-[#66736E] dark:text-[#AFBDB6]">
            Different hospitality formats rely on different workflows. API
            Restaurant lets teams configure the modules suited to their service
            style rather than forcing every outlet into one rigid setup.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {BUSINESS_SEGMENTS.map((segment) => (
            <article
              key={segment.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] transition-colors hover:border-[#0F4C45]/50 dark:hover:border-[#83CBB8]/50"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#F1F4EF] dark:bg-[#1B2D2A]">
                <SegmentImage
                  src={segment.imageUrl}
                  alt={segment.imageAlt}
                  title={segment.title}
                />
              </div>

              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <h3 className="font-display text-lg font-bold text-[#172322] dark:text-[#F4F3EC]">
                    {segment.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#66736E] dark:text-[#AFBDB6]">
                    {segment.description}
                  </p>
                </div>

                <p className="mt-4 pt-3 border-t border-[#DDE4DE] dark:border-[#2A403B] text-xs font-semibold text-[#0F4C45] dark:text-[#83CBB8]">
                  {segment.workflowNote}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
