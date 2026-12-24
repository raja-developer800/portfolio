import Image from "next/image";
import HomeSection from "./HomePage/HomeSection";
import AboutSection from "./HomePage/AboutSection";
import ProjectsSection from "./HomePage/ProjectSection";
import Skills from "./HomePage/Skills";

export default function Home() {
  return (
    <div className="min-h-screen mt-20 md:mt-14 lg:mt-5">
      <HomeSection />
      <AboutSection />
      <ProjectsSection />
      <Skills />
    </div>
  );
}
