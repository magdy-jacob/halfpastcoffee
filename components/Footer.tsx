import { content } from "@/lib/content";

export default function Footer({ altView }: { altView?: { label: string; href: string } }) {
  const { brand, footer } = content;
  return (
    <footer className="bg-espresso text-cream">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:grid-cols-2 lg:grid-cols-4 lg:px-10">
        <div>
          <p className="font-display text-2xl font-extrabold tracking-wide">{brand.wordmark}</p>
          <p className="mt-1 text-xs font-medium tracking-[0.18em] text-sand/80 uppercase">{brand.tagline}</p>
        </div>

        <div>
          <h3 className="text-xs font-semibold tracking-[0.18em] text-caramel uppercase">{footer.hoursTitle}</h3>
          <dl className="mt-4 space-y-1.5 text-sm">
            {footer.hours.map((h) => (
              <div key={h.days} className="flex justify-between gap-6 sm:max-w-56">
                <dt className="text-sand/80">{h.days}</dt>
                <dd>{h.time}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div>
          <h3 className="text-xs font-semibold tracking-[0.18em] text-caramel uppercase">{footer.addressTitle}</h3>
          <address className="mt-4 text-sm leading-relaxed not-italic">
            {footer.address.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </address>
        </div>

        <div>
          <h3 className="text-xs font-semibold tracking-[0.18em] text-caramel uppercase">{footer.socialTitle}</h3>
          <ul className="mt-4 space-y-1.5 text-sm">
            {footer.social.map((s) => (
              <li key={s.label}>
                <a href={s.href} className="underline-offset-4 hover:text-caramel hover:underline">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-cream/10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-6 pr-20 text-xs text-sand/70 lg:px-10 lg:pr-24">
          <p>
            © {brand.wordmark}. {footer.legal}
          </p>
          {altView && (
            <a href={altView.href} className="underline underline-offset-4 hover:text-cream">
              {altView.label}
            </a>
          )}
        </div>
      </div>
    </footer>
  );
}
