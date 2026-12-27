import SectionHeading from "@/components/SectionHeading";
import ProjectStage from "@/components/three/ProjectStage";

export default function ProjectsSection() {
  return (
    <section id="projects" className="overflow-hidden py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        <SectionHeading title="Projects, powered by their stack">
          Each beam is a tool I used, and together they light up the finished product. Swipe through
          the screens or pick a name.
        </SectionHeading>
      </div>
      <div className="px-3 sm:px-0">
        <ProjectStage />
      </div>
    </section>
  );
}
