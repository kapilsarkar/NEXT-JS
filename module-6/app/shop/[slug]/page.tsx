// app/shop/[slug]/page.tsx
import { Suspense } from "react";

async function ShopContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return <div>Shop Slug: {slug}</div>;
}

export default function ShopSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ShopContent params={params} />
    </Suspense>
  );
}
