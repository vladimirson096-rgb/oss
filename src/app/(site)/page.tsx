import { Catalog } from "@/components/site/Catalog";
import { Contact } from "@/components/site/Contact";
import { Faq } from "@/components/site/Faq";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { Hero } from "@/components/site/Hero";
import { OrderSteps } from "@/components/site/OrderSteps";
import { getFaq, getProducts, getSiteContent } from "@/lib/data";

export default async function HomePage() {
  const [content, products, faq] = await Promise.all([getSiteContent(), getProducts(), getFaq()]);

  return (
    <>
      <Header phone={content.phone} />
      <main>
        <Hero title={content.heroTitle} lead={content.heroLead} note={content.heroNote} />
        <Catalog products={products} />
        <OrderSteps steps={content.steps} />
        <Faq items={faq} />
        <Contact content={content} products={products} />
      </main>
      <Footer content={content} />
    </>
  );
}
