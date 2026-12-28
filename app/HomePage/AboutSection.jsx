import SectionHeading from "@/components/SectionHeading";
import { FACTS } from "@/data/portfolio";
import WorkSystem from "@/components/three/WorkSystem";

export default function AboutSection() {
  return (
    <section id="about" className="overflow-hidden pt-4 pb-4">
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        <SectionHeading title="How I build a project">
          Six steps move from the outer orbit to a live site in the centre. I can do every step by
          hand. Switch on AI tools and a second beam joins in: the slow parts go faster, and I still
          make the decisions.
        </SectionHeading>
        <WorkSystem />
        <dl className="mt-8 grid gap-6 border-t border-border pt-8 sm:grid-cols-3">
          {FACTS.map((fact) => (
            <div key={fact.term}>
              <dt className="text-sm text-muted-foreground">{fact.term}</dt>
              <dd className="mt-1 text-base leading-relaxed text-foreground">{fact.detail}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
