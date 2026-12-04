import type { Cta } from "@/lib/content";

export function CtaLink({ cta }: { cta: Cta }) {
  if (cta.variant === "solid") {
    return (
      <a
        href={cta.href}
        className="inline-flex items-center justify-center rounded-full bg-espresso px-7 py-3.5 text-[15px] font-semibold text-cream shadow-soft transition-[transform,background-color] duration-200 hover:-translate-y-0.5 hover:bg-mocha active:translate-y-0"
      >
        {cta.label}
      </a>
    );
  }
  return (
    <a
      href={cta.href}
      className="inline-flex items-center py-3.5 text-[15px] font-semibold text-espresso underline decoration-caramel decoration-2 underline-offset-[6px] transition-colors hover:text-mocha"
    >
      {cta.label}
    </a>
  );
}

export default function CtaRow({ ctas, className = "" }: { ctas: readonly Cta[]; className?: string }) {
  return (
    <div className={`flex flex-wrap items-center gap-x-6 gap-y-3 ${className}`}>
      {ctas.map((cta) => (
        <CtaLink key={cta.label} cta={cta} />
      ))}
    </div>
  );
}
