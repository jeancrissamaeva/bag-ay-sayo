import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { OFFICIAL_TAGLINE, SUPPORTIVE_TAGLINE } from '../data/catalog';
import { SectionDivider } from './SectionDivider';

export function ContactFooter() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSubmitted(true);
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <>
      {/* Minimal Contact Section */}
      <section
        id="contact"
        className="bg-[#F9EEE0] py-14 md:py-20"
      >
        <div className="mx-auto max-w-[1440px] px-6 md:px-12 lg:px-14">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#C98B5B]">
                Contact
              </p>
              <h2 className="mt-2 font-serif text-4xl font-normal text-[#13294B] sm:text-5xl">
                Let&apos;s make it bagay sa&apos;yo.
              </h2>
              <p className="mt-4 max-w-md text-[15px] leading-relaxed text-[#13294B]/75">
                Have a question or a special request? We&apos;d love to help you
                find something that feels uniquely yours.
              </p>
              <div className="mt-8 space-y-5 text-[14px] text-[#13294B]/85">
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#C98B5B]">
                    EMAIL US <span className="lowercase tracking-normal text-[#13294B]/60">at</span>
                  </p>
                  <a
                    href="mailto:hello@bagaysayo.ph"
                    className="mt-1 inline-block font-medium text-[#13294B] underline decoration-[#13294B]/25 underline-offset-4 transition-colors hover:text-[#C98B5B]"
                  >
                    hello@bagaysayo.ph
                  </a>
                </div>
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#C98B5B]">
                    FIND US <span className="lowercase tracking-normal text-[#13294B]/60">at</span>
                  </p>
                  <p className="mt-1 leading-relaxed text-[#13294B]">
                    Manila (SM Mall of Asia, Pasay · Cubao · Makati)
                  </p>
                  <p className="mt-0.5 leading-relaxed text-[#13294B]/80">
                    Cebu · Davao · Cagayan de Oro
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              {submitted ? (
                <div className="border border-[#13294B]/15 bg-[#F9EEE0] p-8">
                  <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#C98B5B]">
                    Message Received
                  </p>
                  <h3 className="mt-2 font-serif text-3xl font-normal text-[#13294B]">
                    Salamat po for reaching out.
                  </h3>
                  <p className="mt-2 text-[14px] text-[#13294B]/75">
                    Our studio team responds within one business day across Manila,
                    Cebu, Davao, and Cagayan de Oro.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="mt-6 rounded-full border border-[#13294B] px-5 py-2 text-[11px] font-medium uppercase tracking-[0.14em] text-[#13294B] transition-colors hover:bg-[#13294B] hover:text-[#F9EEE0]"
                  >
                    Send Another Note
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  className="grid grid-cols-1 gap-5 sm:grid-cols-2"
                >
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#13294B]/70"
                    >
                      Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="mt-2 w-full border border-[#13294B]/20 bg-[#F9EEE0] px-4 py-3 text-[14px] text-[#13294B] placeholder:text-[#13294B]/35 focus:border-[#13294B] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#13294B]/70"
                    >
                      Email
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="mt-2 w-full border border-[#13294B]/20 bg-[#F9EEE0] px-4 py-3 text-[14px] text-[#13294B] placeholder:text-[#13294B]/35 focus:border-[#13294B] focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="contact-message"
                      className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#13294B]/70"
                    >
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      rows={3}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tell us which piece or personalization you are interested in..."
                      className="mt-2 w-full resize-none border border-[#13294B]/20 bg-[#F9EEE0] px-4 py-3 text-[14px] text-[#13294B] placeholder:text-[#13294B]/35 focus:border-[#13294B] focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <button
                      type="submit"
                      className="inline-flex items-center gap-3 rounded-full border border-[#13294B] px-6 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#13294B] transition-colors hover:bg-[#13294B] hover:text-[#F9EEE0]"
                    >
                      <span>Send Inquiry</span>
                      <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      <SectionDivider />

      {/* Editorial Footer */}
      <footer className="bg-[#F9EEE0] py-12">
        <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-8 px-6 md:flex-row md:items-center md:px-12 lg:px-14">
          <div className="flex flex-col items-start gap-2">
            <a
              href="#top"
              aria-label="Bag-ay Sa'yo Top"
              className="inline-flex h-32 items-center justify-start sm:h-36"
            >
              <img
                src="./assets/aistudio/Brand_Logo_Without_Background_84da605c.png"
                alt="Bag-ay Sa'yo — Bags & Leather Goods"
                referrerPolicy="no-referrer"
                className="h-full w-auto -ml-8 object-contain"
              />
            </a>
            <p className="text-[13px] text-[#13294B]/80">
              {OFFICIAL_TAGLINE} {SUPPORTIVE_TAGLINE}
            </p>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-8 gap-y-3 text-[14px] text-[#13294B]"
          >
            <a href="#collection" className="transition-colors hover:text-[#C98B5B]">
              Shop
            </a>
            <a href="#our-story" className="transition-colors hover:text-[#C98B5B]">
              Our Story
            </a>
            <a href="#craft" className="transition-colors hover:text-[#C98B5B]">
              Craft
            </a>
            <a href="#locations" className="transition-colors hover:text-[#C98B5B]">
              Locations
            </a>
            <a href="#contact" className="transition-colors hover:text-[#C98B5B]">
              Contact
            </a>
          </nav>

          <p className="text-[12px] text-[#13294B]/55">
            &copy; {new Date().getFullYear()} Bag-ay Sa'yo. Crafted by Filipino Artisans.
          </p>
        </div>
      </footer>
    </>
  );
}
