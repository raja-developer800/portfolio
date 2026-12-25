import HomeSection from "./HomePage/HomeSection";
import AboutSection from "./HomePage/AboutSection";
import ProjectsSection from "./HomePage/ProjectSection";
import Skills from "./HomePage/Skills";
import Parallax from "@/components/Parallax";

export default function Home() {
  return (
    <>
      <div className="relative z-10 min-h-screen mt-20 md:mt-14 lg:mt-5 overflow-x-clip">
        <HomeSection />
        <Parallax speed={36}>
          <AboutSection />
        </Parallax>
        <Parallax speed={48}>
          <ProjectsSection />
        </Parallax>
        <Parallax speed={36}>
          <Skills />
        </Parallax>
      </div>
    </>
  );
}
