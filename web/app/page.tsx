import Advisor from "@/components/Advisor";
import CropLibrary from "@/components/CropLibrary";
import DepthGauge from "@/components/DepthGauge";
import Evidence from "@/components/Evidence";
import Footer from "@/components/Footer";
import Hero from "@/components/Hero";
import Nav from "@/components/Nav";
import Pipeline from "@/components/Pipeline";
import SmoothScroll from "@/components/SmoothScroll";

export default function Home() {
  return (
    <>
      <SmoothScroll />
      <Nav />
      <DepthGauge />
      <main>
        <Hero />
        <Advisor />
        <CropLibrary />
        <Evidence />
        <Pipeline />
      </main>
      <Footer />
    </>
  );
}
