import { lessonMeta } from "./course";

/**
 * True for a topic that has a dialogue pack (every finished topic). Lives apart from studio-pack.ts so that screens that only
 * need the yes/no (topic list, intro, review) do not pull in the whole dialogue-pack and word-gloss data.
 * scripts/course-es/build.py writes a pack for every ready topic, so the course index "ready" flag is the same answer.
 */
export function isStudioLesson(id: string | null | undefined) {
  if (!id) return false;
  return Boolean(lessonMeta(id)?.ready);
}
