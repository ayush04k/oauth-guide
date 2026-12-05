import type { Metadata } from "next";
import { notFound } from "next/navigation";
import GuideView from "../../../components/GuideView.tsx";
import { loadGuides } from "../../../lib/guides.ts";

type Props = { params: Promise<{ slug: string }> };

const find = async (params: Props["params"]) => {
  const { slug } = await params;
  return loadGuides().find((g) => g.slug === slug)?.guide;
};

export function generateStaticParams() {
  return loadGuides().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const guide = await find(params);
  return guide ? { title: `${guide.app}: OAuth approval guide`, description: guide.verdict.reason } : {};
}

export default async function Page({ params }: Props) {
  const guide = await find(params);
  if (!guide) notFound();
  return <GuideView guide={guide} />;
}
