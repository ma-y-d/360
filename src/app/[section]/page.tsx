import { notFound } from "next/navigation";
import { SectionView } from "@/components/pos/section-view";
const sections = ["tables", "sessions", "pos", "transactions", "customers", "staff", "reports", "settings"];
export default async function SectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  if (!sections.includes(section)) notFound();
  return <SectionView section={section} />;
}
