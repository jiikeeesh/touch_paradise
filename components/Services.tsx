import { prisma } from "@/lib/prisma";
import ServicesClient from "./ServicesClient";

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function Services() {
  let categories: Array<{ id: string; name: string; slug: string; description: string }> = [];
  try {
    const allCategories = await prisma.serviceCategory.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true, slug: true, description: true },
    });
    
    // Filter out categories that might conflict with the permanent "Trekking & Hiking" card
    const otherCategories = allCategories.filter(
      cat => !cat.name.toLowerCase().includes("trekking")
    );
    
    categories = otherCategories.slice(0, 2);
  } catch (error) {
    console.error("Failed to fetch service categories for homepage:", error);
  }

  return <ServicesClient categories={categories} />;
}
