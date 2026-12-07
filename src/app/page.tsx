import { SmoothScroll } from "@/components/SmoothScroll";
import { Nav } from "@/components/Nav";
import { Hero } from "@/components/Hero";
import { About } from "@/components/About";
import { Work } from "@/components/Work";
import { Path } from "@/components/Path";
import { Toolkit } from "@/components/Toolkit";
import { Arcade } from "@/components/Arcade";
import { Contact } from "@/components/Contact";
import { Footer } from "@/components/Footer";
import { Intro } from "@/components/Intro";

export default function Home() {
  return (
    <SmoothScroll>
      <Nav />
      <main>
        <Intro hero={<Hero />} bio={<About />} />
        <Work />
        <Path />
        <Toolkit />
        <Arcade />
        <Contact />
      </main>
      <Footer />
    </SmoothScroll>
  );
}
