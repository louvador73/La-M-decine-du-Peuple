// Bouton « 📄 Revoir dans le cours » sous la correction d'un QCM de dig ou de loco (12/12, demande de Lounis).
import { lazy, Suspense, useState } from "react";
import { COURSE_LINK_UES } from "../lib/sheetMatch";
import type { Question, Tag } from "../types";
import { Spinner } from "./ui";

const CourseLookup = lazy(() => import("./CourseLookup"));

export function hasCourseLink(q: Question, tags: Map<string, Tag>): boolean {
  return q.tag_ids.some((id) => { const t = tags.get(id); return t?.category === "UE" && COURSE_LINK_UES.includes(t.name); });
}

export function CourseLinkButton({ questionId }: { questionId: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="btn course-link" data-testid="course-link" onClick={() => setOpen(true)}>
        📄 Revoir dans le cours
      </button>
      {open && (
        <Suspense fallback={<div className="cl-overlay"><Spinner /></div>}>
          <CourseLookup questionId={questionId} onClose={() => setOpen(false)} />
        </Suspense>
      )}
    </>
  );
}
