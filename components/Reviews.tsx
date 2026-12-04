import { content } from "@/lib/content";

/** A short strip of customer quotes after the finale; the nav's "Reviews" target. */
export default function Reviews() {
  const { reviews } = content;
  return (
    <section id={reviews.id} aria-labelledby="reviews-title" className="bg-sand/60">
      <div className="mx-auto max-w-7xl px-5 py-16 md:py-20 lg:px-10">
        <p className="text-xs font-semibold tracking-[0.22em] text-caramel">{reviews.label}</p>
        <h2 id="reviews-title" className="mt-3 font-display text-[clamp(2rem,4vw,3.25rem)] leading-none font-extrabold text-espresso">
          {reviews.title}
        </h2>
        <ul className="mt-10 grid gap-5 md:grid-cols-3">
          {reviews.quotes.map((r) => (
            <li key={r.name} className="rounded-3xl bg-cream p-6 shadow-soft">
              <figure>
                <blockquote className="text-lg leading-snug text-ink">“{r.quote}”</blockquote>
                <figcaption className="mt-4 text-sm font-medium text-mocha">{r.name}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
