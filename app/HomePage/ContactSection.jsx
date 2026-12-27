import ContactBeams from "@/components/three/ContactBeams";
import { CONTACT } from "@/data/portfolio";

export default function ContactSection() {
  return (
    <section id="contact" className="overflow-hidden pt-20 text-center md:pt-28">
      <div className="mx-auto max-w-3xl px-6">
        <h2 className="font-display text-2xl leading-tight text-foreground sm:text-3xl md:text-4xl">
          Have something to build?
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">
          Tell me what it should do and who will use it. I will reply with the first step.
        </p>
      </div>
      <div className="relative mt-6 h-72 sm:h-80">
        <div className="absolute inset-0">
          <ContactBeams />
        </div>
        <a
          href={`mailto:${CONTACT.email}`}
          className="absolute top-1/2 left-1/2 inline-flex min-h-14 -translate-x-1/2 -translate-y-1/2 items-center pill rounded-full bg-primary px-6 text-base font-semibold whitespace-nowrap text-primary-foreground transition-transform hover:scale-105 sm:px-8 sm:text-lg"
        >
          {CONTACT.email}
        </a>
      </div>
    </section>
  );
}
