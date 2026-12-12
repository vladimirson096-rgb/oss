import { notFound } from "next/navigation";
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
import { isLang } from "@/i18n";
import { getFaq, getProducts, getSiteContent } from "@/lib/data";

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const [content, products, faq] = await Promise.all([getSiteContent(lang), getProducts(lang), getFaq(lang)]);

  return (
    <>
      <Header phone={content.phone} telegram={content.telegram} />
      <main>
        <VideoHero title={content.heroTitle} lead={content.heroLead} />
        <Facts lang={lang} />
        <ImplantStory note={content.heroNote} />
        <Catalog products={products} />
        <OrderSteps lang={lang} steps={content.steps} />
        <TelegramApp lang={lang} username={content.telegram} />
        <Faq items={faq} />
        <Contact lang={lang} content={content} products={products} />
      </main>
      <Footer lang={lang} content={content} />
    </>
  );
}
