import ContactHub from "@/components/three/ContactHub";

export default function ContactSection() {
  return (
    <section id="contact" className="overflow-hidden pt-4 text-center">
      <div className="mx-auto max-w-3xl px-6">
        <h2 className="font-display text-2xl leading-tight text-foreground sm:text-3xl md:text-4xl">
          Have something to build?
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">
          Pick what it needs. Each choice sends a train that waits for a green signal, and your email to me is
          already started.
        </p>
      </div>
      <ContactHub />
    </section>
  );
}
