import type { Cta } from "@/lib/content";
import CtaRow from "./CtaRow";

type Props = {
  label?: string;
  title: string;
  body: string;
  ctas: readonly Cta[];
  align?: "left" | "center";
};

/** Label + H2 + paragraph + buttons, shared by the scroll page and /classic. */
export default function SectionCopy({ label, title, body, ctas, align = "left" }: Props) {
  const centered = align === "center";
  return (
    <div className={centered ? "mx-auto max-w-xl text-center" : "max-w-md"}>
      {label && <p className="text-xs font-semibold tracking-[0.22em] text-caramel">{label}</p>}
      <h2 className="mt-3 font-display text-[clamp(2.4rem,5.2vw,4.75rem)] leading-[0.95] font-extrabold text-espresso">
        {title}
      </h2>
      <p className="mt-5 text-base leading-relaxed text-ink/85 md:text-lg">{body}</p>
      <CtaRow ctas={ctas} className={`mt-7 ${centered ? "justify-center" : ""}`} />
    </div>
  );
}
