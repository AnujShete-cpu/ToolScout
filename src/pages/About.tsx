import { Link } from 'react-router-dom';

// Set this to the address people should write to. The Contact block stays hidden until it is filled in.
const CONTACT_EMAIL = 'anujshete8@gmail.com';

export default function About() {
  return (
    <div className="page active min-h-screen">
      <section className="tool-detail-hero">
        <div className="sec-label">About Us</div>
        <h1 className="hero-headline !text-[clamp(32px,5vw,64px)]">
          Find the right AI tool,<br /><em>faster</em>
        </h1>
        <p className="hero-sub !max-w-[700px] !text-lg">
          Starkive is a hand-curated directory of AI tools and open-source GitHub projects. We built it because
          finding a tool that fits your task usually means sifting through endless lists, ads and out-of-date pages.
        </p>
      </section>

      <section className="section border-t border-border">
        <div className="grid gap-10 md:grid-cols-3">
          <div>
            <h2 className="font-syne text-xl font-bold uppercase text-white mb-3">What we do</h2>
            <p className="text-white3 text-sm leading-relaxed">
              We collect AI tools across writing, coding, design, audio, video and more, and organise them by category
              so you can browse, compare side by side and bookmark the ones you like.
            </p>
          </div>
          <div>
            <h2 className="font-syne text-xl font-bold uppercase text-white mb-3">How we pick</h2>
            <p className="text-white3 text-sm leading-relaxed">
              Tools are added by hand. We look for products that are real, working and useful. Pricing labels
              (Free, Freemium, Paid) are summaries, so always check the tool's own site for current plans.
            </p>
          </div>
          <div>
            <h2 className="font-syne text-xl font-bold uppercase text-white mb-3">Who runs it</h2>
            <p className="text-white3 text-sm leading-relaxed">
              Starkive is built and maintained by Anuj Shete, who also covers AI tools and AI news on YouTube.
              It is an independent project and is still growing.
            </p>
          </div>
        </div>
      </section>

      <section className="section border-t border-border" id="contact">
        <div className="sec-label">Contact</div>
        <h2 className="font-syne text-2xl md:text-3xl font-bold uppercase text-white mb-3">Get in touch</h2>
        <p className="text-white3 text-sm leading-relaxed max-w-[600px] mb-6">
          Questions, feedback, a mistake in a listing, or a tool you'd like added? Reach out.
        </p>
        {CONTACT_EMAIL && (
          <a className="btn-primary inline-flex" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
        )}
        <p className="text-white3 text-sm mt-6">
          Want to list your own tool? Use the <Link to="/" className="text-accent">List Your Tool</Link> section at the bottom of the home page.
        </p>
      </section>
    </div>
  );
}
