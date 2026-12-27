import HomeSection from "./HomePage/HomeSection";
import AboutSection from "./HomePage/AboutSection";
import ProjectsSection from "./HomePage/ProjectSection";
import Skills from "./HomePage/Skills";
import ContactSection from "./HomePage/ContactSection";

export default function Home() {
  return (
    <main>
      <HomeSection />
      <ProjectsSection />
      <AboutSection />
      <Skills />
      <ContactSection />
    </main>
  );
}
