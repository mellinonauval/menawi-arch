import Preloader from "@/components/Preloader";
import Navbar from "./sections/Navbar";
import Hero from "./sections/Hero";
import About from "./sections/About";
import Portofolio from "./sections/Portofolio";
import Services from "./sections/Services";
import Contact from "./sections/Contact";
import Footer from "./sections/Footer";

export default function Home() {
  return (
    <>
      <Preloader />
      <Navbar />
      <main>
        <Hero />
        <About />
        <Portofolio />
        <Services />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
