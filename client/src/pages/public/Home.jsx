import Navbar from "../../components/public/Navbar";
import Footer from "../../components/public/Footer";
import Hero from "../../components/public/Hero";
import Advantages from "../../components/public/Advantages";
import Tentang from "../../components/public/About";
import Packages from "../../components/public/Packages";
import Branches from "../../components/public/Location";
import ContactSection from "../../components/public/Contact";

function Home() {
  return (
    <>
      <Navbar />
      <Hero />
      <Advantages />
      <Tentang />
      <Packages />
      <Branches />
      <ContactSection />
      <Footer />
    </>
  );
}

export default Home;
