import { CallToAction } from "./_components/home/call-to-action";
import { FAQ } from "./_components/home/faq";
import { Hero } from "./_components/home/hero";
import { HowItWorks } from "./_components/home/how-it-works";
import { getSession } from "@/lib/getSession";

export default async function Home() {
  const data = await getSession();
  return (
    <div>
      <Hero />
      <HowItWorks />
      <CallToAction />
      <FAQ />
    </div>
  );
}
