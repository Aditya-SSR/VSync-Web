import SmoothScroll from '@/components/SmoothScroll';
import CursorBubble from '@/components/CursorBubble';
import Preloader from '@/components/Preloader';
import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import Features from '@/components/Features';
import OtpFlow from '@/components/OtpFlow';
import FAQ from '@/components/FAQ';
import Footer from '@/components/Footer';
import { SITE } from '@/lib/site';
import './home.css';

export const metadata = {
  title: 'VSync — a minimalistic way to browse VTOP',
  description: SITE.description,
};

export default function Home() {
  return (
    <>
      <SmoothScroll />
      <CursorBubble />
      <Preloader />
      <Navbar />
      <main>
        <Hero />
        <Features />
        <OtpFlow />
        <FAQ />
      </main>
      <Footer />
    </>
  );
}
