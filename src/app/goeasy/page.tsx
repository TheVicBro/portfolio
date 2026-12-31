import type { Metadata } from "next";
import CaseStudyLayout from "@/components/CaseStudyLayout";
import { CASE_STUDIES } from "@/data/portfolio";

const study = CASE_STUDIES.goeasy;

export const metadata: Metadata = {
  title: `${study.company} — ${study.title}`,
  description: study.summary,
};

export default function GoeasyPage() {
  return <CaseStudyLayout study={study} />;
}
