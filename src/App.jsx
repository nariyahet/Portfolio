import { lazy, Suspense } from "react";

import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import About from "./components/About";
import Skills from "./components/Skills";
import Projects from "./components/Projects";
import Services from "./components/Services";
import Experience from "./components/Experience";
import Contact from "./components/Contact";
import Footer from "./components/Footer";

const ThreeBackground = lazy(() => import("./components/ThreeBackground"));

function App() {
  return (
    <>
      <Suspense fallback={null}>
        <ThreeBackground />
      </Suspense>

      <div className="content">
        <Navbar />

        <main>
          <Hero />
          <About />
          <Skills />
          <Projects />
          <Services />
          <Experience />
          <Contact />
        </main>

        <Footer />
      </div>

      <div className="cinematic-progress" />
      <div className="cinematic-cursor">
        <div className="cinematic-cursor-core" />
      </div>
    </>
  );
}

export default App;
