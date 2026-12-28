import SectionHeading from "@/components/SectionHeading";
import HireDesk from "@/components/hire/HireDesk";

export default function HireSection() {
  return (
    <section id="hire" className="overflow-hidden pt-4 pb-20">
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        <SectionHeading title="I am looking for my next team">
          Is your company hiring? See how I fit the role, check that my work is real, read my resume
          and invite me to an interview.
        </SectionHeading>
        <HireDesk />
      </div>
    </section>
  );
}
