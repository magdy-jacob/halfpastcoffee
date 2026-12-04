import type { ReactNode } from "react";
import CookiePopover from "@/components/CookiePopover";
import Footer from "@/components/Footer";
import FrameSequence from "@/components/FrameSequence";
import HeroCopy, { ScrollHint } from "@/components/HeroCopy";
import Nav from "@/components/Nav";
import SectionCopy from "@/components/SectionCopy";
import SmoothScroll from "@/components/SmoothScroll";
import { content } from "@/lib/content";
import { getScene } from "@/lib/frames";

/** Positions copy inside a sequence's stage: stacked on phones, over the render from md up. */
function Overlay({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex h-full max-w-7xl flex-col px-5 pt-[calc(var(--nav-h)+2rem)] pb-8 md:justify-center md:pt-(--nav-h) lg:px-10">
      {children}
    </div>
  );
}

export default function Home() {
  const { hero, goodStuff, sip, finale, nav } = content;

  return (
    <>
      <SmoothScroll />
      <Nav />

      <main>
        <FrameSequence id={hero.id} scene="hero" {...getScene("hero")} eager copyHidden={[0.37, 1]} copyRamp={0.25}>
          <Overlay>
            <div className="seq-fade md:w-[42%] lg:w-[38%]">
              <HeroCopy />
            </div>
            <div className="seq-fade mt-10 md:absolute md:bottom-8 md:left-1/2 md:mt-0 md:-translate-x-1/2">
              <ScrollHint />
            </div>
          </Overlay>
        </FrameSequence>

        <FrameSequence id={goodStuff.id} scene="goodstuff" {...getScene("goodstuff")}>
          <Overlay>
            <div className="md:w-[40%]">
              <SectionCopy {...goodStuff} />
            </div>
          </Overlay>
        </FrameSequence>

        {/* The orbit swings the takeaway cup behind the copy mid-scrub (frames ~48-68). */}
        <FrameSequence id={sip.id} scene="sip" {...getScene("sip")} copyHidden={[0.45, 0.68]} copyRamp={0.1}>
          <Overlay>
            <div className="seq-fade md:w-[40%]">
              <SectionCopy {...sip} />
            </div>
          </Overlay>
        </FrameSequence>

        {/* The finale render keeps its drinks on the right, so the centred copy
            is centred over the empty left side rather than the whole page. */}
        <FrameSequence id={finale.id} scene="finale" {...getScene("finale")} scrollLength={1.6}>
          <Overlay>
            <div className="md:w-[44%]">
              <SectionCopy {...finale} align="center" />
            </div>
          </Overlay>
        </FrameSequence>
      </main>

      <Footer altView={nav.classicLink} />
      <CookiePopover />
    </>
  );
}
