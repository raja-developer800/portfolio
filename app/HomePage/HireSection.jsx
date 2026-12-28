import SectionHeading from "@/components/SectionHeading";
import HireDesk from "@/components/hire/HireDesk";

export default function HireSection() {
  return (
    <section id="hire" className="overflow-hidden pt-4 pb-20">
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        <SectionHeading title="For companies that are hiring">
          Four tools that save your team time: compare your job post, test my live sites, take my
          resume and plan the interview.
        </SectionHeading>
        <HireDesk />
      </div>
    </section>
  );
}
