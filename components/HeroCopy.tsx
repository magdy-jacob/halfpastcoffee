import { content } from "@/lib/content";
import BubbleType from "./BubbleType";
import CtaRow from "./CtaRow";

export function ScrollHint() {
  return (
    <a
      href="#coffee"
      className="flex flex-col items-center gap-1 text-xs font-semibold tracking-[0.18em] text-mocha uppercase"
    >
      {content.hero.scrollHint}
      <svg className="hint-bounce" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="m6 9 6 6 6-6" />
      </svg>
    </a>
  );
}

export default function HeroCopy() {
  const { hero } = content;
  return (
    <div className="max-w-md lg:max-w-[34rem]">
      <p className="text-xs font-semibold tracking-[0.22em] text-caramel">{hero.eyebrow}</p>
      <BubbleType text={hero.title} className="mt-4 text-[clamp(3rem,7vw,6.75rem)]" />
      <p className="mt-6 max-w-sm text-base leading-relaxed text-ink/85 md:text-lg">{hero.body}</p>
      <CtaRow ctas={hero.ctas} className="mt-7" />
    </div>
  );
}
