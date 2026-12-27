import SectionHeading from "@/components/SectionHeading";
import WorkSystem from "@/components/three/WorkSystem";

const FACTS = [
  { term: "Experience", detail: "1+ years, 10+ projects" },
  { term: "Training", detail: "NxtWave Intensive 3.0, full-stack MERN, 2024 to 2025" },
  { term: "Education", detail: "Diploma in ECE, Sankar Institute of Polytechnic, Tirunelveli" },
];

export default function AboutSection() {
  return (
    <section id="about" className="overflow-hidden py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        <SectionHeading title="How I build a project">
          Six steps move from the outer orbit to a live site in the centre. I can do every step by
          hand. Switch on AI tools and a second beam joins in: the slow parts go faster, and I still
          make the decisions.
        </SectionHeading>
        <WorkSystem />
        <dl className="mt-14 grid gap-6 border-t border-border pt-8 sm:grid-cols-3">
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
