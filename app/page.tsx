import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { BookingWizard } from "@/components/BookingWizard";
import { Footer } from "@/components/Footer";

export default function Home() {
  return (
    <main>
      <Header />
      <Hero />
      <BookingWizard />
      <Footer />
    </main>
  );
}