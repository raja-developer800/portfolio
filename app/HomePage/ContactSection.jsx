import { CONTACT } from "@/data/portfolio";

export default function ContactSection() {
  return (
    <section id="contact" className="border-t border-border py-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        <h2 className="max-w-3xl font-display text-2xl leading-tight text-foreground sm:text-3xl md:text-4xl">
          Have something to build?
        </h2>
        <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">
          Tell me what it should do and who will use it. I will reply with the first step.
        </p>
        <a
          href={`mailto:${CONTACT.email}`}
          className="mt-8 inline-flex min-h-12 items-center rounded-full bg-primary px-6 font-semibold break-all text-primary-foreground transition-opacity hover:opacity-85"
        >
          {CONTACT.email}
        </a>
      </div>
    </section>
  );
}
