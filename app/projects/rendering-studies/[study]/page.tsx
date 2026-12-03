import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getRenderingProject, renderingProjects } from "../../../rendering-projects-data";
import { RenderingStudyDetail } from "../../../rendering-study";

export const dynamicParams = false;

export function generateStaticParams() {
  return renderingProjects.map((project) => ({ study: project.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ study: string }> }): Promise<Metadata> {
  const { study } = await params;
  const project = getRenderingProject(study);
  if (!project)
    return {};
  return { title: project.title + " — Leon Zhou", description: project.description };
}

export default async function RenderingStudyPage({ params }: { params: Promise<{ study: string }> }) {
  const { study } = await params;
  if (!getRenderingProject(study))
    notFound();
  return <RenderingStudyDetail projectId={study} />;
}
