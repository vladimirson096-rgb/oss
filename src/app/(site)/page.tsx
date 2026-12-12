import { Catalog } from "@/components/site/Catalog";
import { Contact } from "@/components/site/Contact";
import { Facts } from "@/components/site/Facts";
import { Faq } from "@/components/site/Faq";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { ImplantStory } from "@/components/site/ImplantStory";
import { OrderSteps } from "@/components/site/OrderSteps";
import { TelegramApp } from "@/components/site/TelegramApp";
import { VideoHero } from "@/components/site/VideoHero";
import { getFaq, getProducts, getSiteContent } from "@/lib/data";

export default async function HomePage() {
  const [content, products, faq] = await Promise.all([getSiteContent(), getProducts(), getFaq()]);

  return (
    <>
      <Header phone={content.phone} telegram={content.telegram} />
      <main>
        <VideoHero title={content.heroTitle} lead={content.heroLead} />
        <Facts />
        <ImplantStory note={content.heroNote} />
        <Catalog products={products} />
        <OrderSteps steps={content.steps} />
        <TelegramApp username={content.telegram} />
        <Faq items={faq} />
        <Contact content={content} products={products} />
      </main>
      <Footer content={content} />
    </>
  );
}
