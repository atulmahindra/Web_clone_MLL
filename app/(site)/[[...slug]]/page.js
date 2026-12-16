import { notFound } from "next/navigation";
import PageRenderer from "../../../components/PageRenderer";
import { readContent } from "../../../lib/content";

export const dynamic = "force-dynamic";

async function findPage(params) {
  const { slug = [] } = await params;
  const path = slug.join("/");
  const data = await readContent();
  return data.pages.find((p) => p.slug === path);
}

export async function generateMetadata({ params }) {
  const page = await findPage(params);
  return { title: page ? page.title : "Not found" };
}

export default async function Page({ params }) {
  const page = await findPage(params);
  if (!page) notFound();
  return <PageRenderer page={page} />;
}
