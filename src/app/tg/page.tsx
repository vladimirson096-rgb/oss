import { MiniApp } from "@/components/tg/MiniApp";
import { getProducts, getSiteContent } from "@/lib/data";

export default async function TgPage() {
  const [products, content] = await Promise.all([getProducts(), getSiteContent()]);
  return <MiniApp products={products} phone={content.phone} />;
}
