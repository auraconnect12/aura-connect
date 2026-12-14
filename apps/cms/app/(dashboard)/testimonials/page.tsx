import { getAllTestimonials } from "@workspace/db";
import { TestimonialsManager } from "@/components/testimonials-manager";

export const dynamic = "force-dynamic";

export default async function CmsTestimonialsPage() {
  const items = await getAllTestimonials({ includeUnpublished: true });
  return <TestimonialsManager initialItems={items} />;
}
