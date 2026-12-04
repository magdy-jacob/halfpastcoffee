import type { Metadata } from "next";
import Image from "next/image";
import CookiePopover from "@/components/CookiePopover";
import Footer from "@/components/Footer";
import HeroCopy from "@/components/HeroCopy";
import Nav from "@/components/Nav";
import SectionCopy from "@/components/SectionCopy";
import { content } from "@/lib/content";
import { getScene, type SceneName } from "@/lib/frames";

export const metadata: Metadata = {
  title: `${content.meta.title} (classic)`,
  description: content.meta.description,
};

/** A still of the scene, or a soft placeholder until frames exist. Fixed aspect ratio, so no layout shift. */
function Still({ scene, preload = false }: { scene: SceneName; preload?: boolean }) {
  const { poster } = getScene(scene);
  return (
    <div className="relative aspect-video overflow-hidden rounded-[2rem] bg-sand shadow-soft">
      {poster ? (
        <Image
          src={poster}
          alt=""
          fill
          sizes="(max-width: 767px) 100vw, 55vw"
          preload={preload}
          className="object-cover"
        />
      ) : (
        <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(60%_70%_at_65%_55%,var(--caramel)_0%,var(--sand)_60%)] opacity-60" />
      )}
    </div>
  );
}

const row = "mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 md:grid-cols-[2fr_3fr] md:py-24 lg:px-10";

/** Same copy as `/`, no canvas, no GSAP, no Lenis: the fast fallback page. */
export default function Classic() {
  const { hero, goodStuff, sip, finale, nav } = content;
  return (
    <>
      <Nav />
      <main className="pt-(--nav-h)">
        <section id={hero.id} className={row}>
          <HeroCopy />
          <Still scene="hero" preload />
        </section>

        <section id={goodStuff.id} className={row}>
          <SectionCopy {...goodStuff} />
          <Still scene="goodstuff" />
        </section>

        <section id={sip.id} className={row}>
          <SectionCopy {...sip} />
          <Still scene="sip" />
        </section>

        <section id={finale.id} className="mx-auto max-w-5xl px-5 py-16 md:py-24 lg:px-10">
          <SectionCopy {...finale} align="center" />
          <div className="mt-12">
            <Still scene="finale" />
          </div>
        </section>
      </main>
      <Footer altView={nav.scrollLink} />
      <CookiePopover />
    </>
  );
}
