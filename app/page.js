import HomeSection from "./HomePage/HomeSection";
import AboutSection from "./HomePage/AboutSection";
import ProjectsSection from "./HomePage/ProjectSection";
import Skills from "./HomePage/Skills";
import ContactSection from "./HomePage/ContactSection";
import HireSection from "./HomePage/HireSection";
import ResumeSheet from "@/components/hire/ResumeSheet";
import BeamLink from "@/components/three/BeamLink";

export default function Home() {
  return (
    <>
      <main>
        <HomeSection />
        <BeamLink variant="merge" />
        <ProjectsSection />
        <BeamLink variant="train" />
        <AboutSection />
        <BeamLink variant="helix" />
        <Skills />
        <BeamLink variant="gather" />
        <ContactSection />
        <BeamLink variant="train" />
        <HireSection />
      </main>
      {/* Printing the page prints only this. */}
      <ResumeSheet className="resume-print" />
    </>
  );
}
