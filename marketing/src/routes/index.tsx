import { useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";

import { Faq, Features, FinalCta, Hero, HowItWorks, Privacy, Services, SiteFooter, SiteNav } from "@/components/Landing";
import { DESCRIPTION, TITLE, pageHead } from "@/seo";

export const Route = createFileRoute("/")({
  head: () => pageHead("/", TITLE, DESCRIPTION),
  component: LandingPage,
});

/** Fades sections in as they scroll into view. CSS skips it for reduced motion. */
function useReveal() {
  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (!("IntersectionObserver" in window)) {
      nodes.forEach((n) => n.classList.add("is-in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );
    nodes.forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, []);
}

function LandingPage() {
  useReveal();
  return (
    <div className="oc-page">
      <a className="oc-skip" href="#main">
        Skip to content
      </a>
      <SiteNav />
      <main id="main">
        <Hero />
        <HowItWorks />
        <Services />
        <Features />
        <Privacy />
        <Faq />
        <FinalCta />
      </main>
      <SiteFooter />
    </div>
  );
}
