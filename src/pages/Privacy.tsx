import { Link } from 'react-router-dom';

const CONTACT_EMAIL = 'anujshete8@gmail.com';

export default function Privacy() {
  return (
    <div className="page active min-h-screen">
      <section className="tool-detail-hero">
        <div className="sec-label">Privacy</div>
        <h1 className="hero-headline !text-[clamp(32px,5vw,56px)]">Privacy Policy</h1>
        <p className="hero-sub !max-w-[700px]">Last updated: December 2026</p>
      </section>

      <section className="section border-t border-border max-w-[800px] space-y-8">
        <div>
          <h2 className="font-syne text-lg font-bold uppercase text-white mb-3">The short version</h2>
          <p className="text-white3 text-sm leading-relaxed mb-3">Starkive has no accounts, no login for visitors, and no API. We don't ask for your name or email to use the site, and we don't sell your data.</p>
        </div>
        <div>
          <h2 className="font-syne text-lg font-bold uppercase text-white mb-3">What is stored on your device</h2>
          <p className="text-white3 text-sm leading-relaxed mb-3">When you bookmark a tool or keep a GitHub repository, that choice is saved in your own browser (localStorage). It never leaves your device, so we can't see it. Clearing your browser data removes it.</p>
        </div>
        <div>
          <h2 className="font-syne text-lg font-bold uppercase text-white mb-3">Third-party services the site loads</h2>
          <p className="text-white3 text-sm leading-relaxed mb-3">Hosting: the site is served by Vercel, which may keep standard server logs such as IP address and browser type.</p>
          <p className="text-white3 text-sm leading-relaxed mb-3">Fonts: page fonts are loaded from Google Fonts.</p>
          <p className="text-white3 text-sm leading-relaxed mb-3">Tool logos: logos are fetched from Google's favicon service and, as a fallback, DuckDuckGo's icon service. Those services see the domain of the tool whose logo is requested, along with your IP address.</p>
          <p className="text-white3 text-sm leading-relaxed mb-3">GitHub avatars: repository cards load owner avatars from GitHub.</p>
          <p className="text-white3 text-sm leading-relaxed mb-3">These providers have their own privacy policies and we don't control them.</p>
        </div>
        <div>
          <h2 className="font-syne text-lg font-bold uppercase text-white mb-3">Submitting a tool</h2>
          <p className="text-white3 text-sm leading-relaxed mb-3">Tools are suggested through a Tally form. Anything you enter there (for example the tool's details and any contact information you choose to give) is handled by Tally under its own privacy policy and is used only to review your suggestion.</p>
        </div>
        <div>
          <h2 className="font-syne text-lg font-bold uppercase text-white mb-3">Outbound links</h2>
          <p className="text-white3 text-sm leading-relaxed mb-3">Tool pages link to external websites. We aren't responsible for their content or privacy practices.</p>
        </div>
        <div>
          <h2 className="font-syne text-lg font-bold uppercase text-white mb-3">Changes</h2>
          <p className="text-white3 text-sm leading-relaxed mb-3">If this changes, for example if we add analytics, we will update this page and the date above.</p>
        </div>
        <p className="text-white3 text-sm">
          Questions? Email <a className="text-accent" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> or visit the <Link className="text-accent" to="/about#contact">contact section</Link>.
        </p>
      </section>
    </div>
  );
}
