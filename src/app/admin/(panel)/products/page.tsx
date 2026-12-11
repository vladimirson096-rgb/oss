import { Suspense } from "react";
import { Loading, PageHead } from "@/components/admin/PageHead";
import { loadProducts } from "@/lib/admin-data";
import { ProductsManager } from "./ProductsManager";

export default function ProductsPage() {
  return (
    <>
      <PageHead
        title="Товары"
        text="Цены указываются в сумах целым числом. Изменения сразу появляются в каталоге на сайте."
      />
      <Suspense fallback={<Loading />}>
        <Products />
      </Suspense>
    </>
  );
}

async function Products() {
  const products = await loadProducts();
  return <ProductsManager products={products} />;
}
