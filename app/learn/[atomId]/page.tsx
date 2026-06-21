import { notFound } from "next/navigation";
import { allAtoms, getAtom, getLesson } from "@/lib/content";
import { LessonLab } from "@/components/lesson/LessonLab";

export function generateStaticParams() {
  return allAtoms.map((a) => ({ atomId: a.id }));
}

export default function LearnPage({ params }: { params: { atomId: string } }) {
  const atom = getAtom(params.atomId);
  if (!atom) notFound();
  const lesson = getLesson(atom.lessonId);
  if (!lesson) notFound();
  return <LessonLab lesson={lesson} atom={atom} />;
}
