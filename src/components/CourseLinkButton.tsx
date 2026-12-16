// Bouton « 📄 Revoir dans le cours » sous la correction d'un QCM de dig ou de loco (12/12, demande de Lounis).
// Depuis le 16/12 (demande de Lounis), il ouvre la page /cours/qcm/<id> dans un nouvel onglet : la session reste en place.
import { COURSE_LINK_UES } from "../lib/sheetMatch";
import type { Question, Tag } from "../types";

export function hasCourseLink(q: Question, tags: Map<string, Tag>): boolean {
  return q.tag_ids.some((id) => { const t = tags.get(id); return t?.category === "UE" && COURSE_LINK_UES.includes(t.name); });
}

export function CourseLinkButton({ questionId }: { questionId: string }) {
  return (
    <a className="btn course-link" data-testid="course-link" href={`/cours/qcm/${encodeURIComponent(questionId)}`}
      target="_blank" rel="noopener">
      📄 Revoir dans le cours ↗
    </a>
  );
}
