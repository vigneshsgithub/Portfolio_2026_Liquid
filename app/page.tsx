import SmoothScroll from '@/lib/animations/smoothScroll';
import FluidCanvas from '@/components/fluid/FluidCanvas';
import Preloader from '@/components/ui/Preloader';
import Cursor from '@/components/ui/Cursor';
import CommandPalette from '@/components/ui/CommandPalette';
import Dock from '@/components/layout/Dock';
import Footer from '@/components/layout/Footer';
import Hero from '@/components/sections/Hero';
import About from '@/components/sections/About';
import Experience from '@/components/sections/Experience';
import BeeHub from '@/components/sections/BeeHub';
import TechStack from '@/components/sections/TechStack';
import AiWorkflow from '@/components/sections/AiWorkflow';
import Projects from '@/components/sections/Projects';
import Education from '@/components/sections/Education';
import BeyondCode from '@/components/sections/BeyondCode';
import Contact from '@/components/sections/Contact';

export default function Home() {
  return (
    <>
      <SmoothScroll />
      <FluidCanvas />
      <Preloader />
      <a href="#main" className="sr-only-focusable fixed left-4 top-4 z-[190] rounded-full bg-fg px-4 py-2 text-sm text-bg">
        Skip to content
      </a>
      <Cursor />
      <CommandPalette />
      <main id="main">
        <Hero />
        <About />
        <Experience />
        <BeeHub />
        <TechStack />
        <AiWorkflow />
        <Projects />
        <Education />
        <BeyondCode />
        <Contact />
      </main>
      <Footer />
      <Dock />
    </>
  );
}
