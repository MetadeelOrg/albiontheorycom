import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { notFound } from "next/navigation";
import routes from "../../content/routes.json";
import PageInteractions from "../../components/PageInteractions";

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(routes).map((route) => ({
    slug: route === "/" ? [] : route.slice(1).split("/"),
  }));
}

async function getPage(params) {
  const { slug = [] } = await params;
  const route = "/" + slug.join("/");
  if (!Object.hasOwn(routes, route)) notFound();
  return routes[route];
}

export async function generateMetadata({ params }) {
  const { title, description } = await getPage(params);
  return { title, description };
}

export default async function Page({ params }) {
  const { file } = await getPage(params);
  const markup = await readFile(join(process.cwd(), "content", file), "utf8");

  // The bundled page templates are trusted source files edited with the project.
  return <PageInteractions markup={markup} />;
}
