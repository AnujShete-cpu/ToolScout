import { Link } from 'react-router-dom';

const CONTACT_EMAIL = 'anujshete8@gmail.com';

export default function Terms() {
  return (
    <div className="page active min-h-screen">
      <section className="tool-detail-hero">
        <div className="sec-label">Terms</div>
        <h1 className="hero-headline !text-[clamp(32px,5vw,56px)]">Terms of Use</h1>
        <p className="hero-sub !max-w-[700px]">Last updated: December 2026</p>
      </section>

      <section className="section border-t border-border max-w-[800px] space-y-8">
        <div>
          <h2 className="font-syne text-lg font-bold uppercase text-white mb-3">Using Starkive</h2>
          <p className="text-white3 text-sm leading-relaxed mb-3">Starkive is a free directory that helps you discover AI tools and open-source projects. By using the site you agree to these terms.</p>
        </div>
        <div>
          <h2 className="font-syne text-lg font-bold uppercase text-white mb-3">We don't collect your data</h2>
          <p className="text-white3 text-sm leading-relaxed mb-3">Starkive does not collect, store or sell any user data. There are no accounts and no tracking or analytics. Bookmarks and saved repositories stay in your own browser. See the <Link className="text-accent" to="/privacy">Privacy Policy</Link> for the third-party services the site loads.</p>
        </div>
        <div>
          <h2 className="font-syne text-lg font-bold uppercase text-white mb-3">Information is provided as is</h2>
          <p className="text-white3 text-sm leading-relaxed mb-3">We list tools in good faith, but details such as pricing, features and availability change often and may be out of date or wrong. Check the tool's own website before you rely on it or pay for anything. Listings are for discovery and are not endorsements or recommendations.</p>
        </div>
        <div>
          <h2 className="font-syne text-lg font-bold uppercase text-white mb-3">Third-party tools and links</h2>
          <p className="text-white3 text-sm leading-relaxed mb-3">Tools listed on Starkive belong to their respective owners. Names, logos and trademarks are the property of those owners and are shown only to identify the tools. Your use of any third-party tool is governed by that tool's own terms.</p>
        </div>
        <div>
          <h2 className="font-syne text-lg font-bold uppercase text-white mb-3">Tool submissions</h2>
          <p className="text-white3 text-sm leading-relaxed mb-3">Submitting a tool through our form doesn't guarantee it will be listed. We review submissions manually and may decline or remove any listing at our discretion.</p>
        </div>
        <div>
          <h2 className="font-syne text-lg font-bold uppercase text-white mb-3">Acceptable use</h2>
          <p className="text-white3 text-sm leading-relaxed mb-3">Please don't misuse the site, for example by attempting to disrupt it, scraping it in a way that harms its performance, or trying to access areas that aren't meant for the public.</p>
        </div>
        <div>
          <h2 className="font-syne text-lg font-bold uppercase text-white mb-3">No warranty and liability</h2>
          <p className="text-white3 text-sm leading-relaxed mb-3">The site is provided without warranties of any kind. To the extent permitted by law, Starkive and its owner aren't liable for losses arising from your use of the site or of any tool listed on it.</p>
        </div>
        <div>
          <h2 className="font-syne text-lg font-bold uppercase text-white mb-3">Changes</h2>
          <p className="text-white3 text-sm leading-relaxed mb-3">We may update these terms from time to time. Continued use after a change means you accept the updated terms.</p>
        </div>
        <p className="text-white3 text-sm">
          Questions? Email <a className="text-accent" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> or visit the <Link className="text-accent" to="/about#contact">contact section</Link>.
        </p>
      </section>
    </div>
  );
}
