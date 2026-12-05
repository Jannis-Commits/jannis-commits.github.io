// Unlock rules for a course (no DOM). One place that decides what blocks what, used by main.js and ui/questmap.js.
//
//   course.unlock === "chapter"  every chapter is its own track: lessons unlock in order WITHIN the chapter and the
//                                first lesson of each chapter is always open (Projects).
//   anything else (default)      lessons unlock in order across the whole course (Python Basics).
//
// `isDone(lesson)` and `canRun(lesson)` are supplied by the caller. A lesson that cannot run here (PC-only lesson
// while online) never blocks the lessons after it.

/** True when each chapter unlocks on its own (`"unlock": "chapter"` in course.json). */
export const isChapterUnlock = (course) => !!course && course.unlock === 'chapter';

/** Arrays of lessons that unlock together: one per chapter, or one for the whole course. */
export function unlockGroups(course) {
  const chapters = (course && course.chapters) || [];
  if (isChapterUnlock(course)) return chapters.map((c) => c.lessons || []);
  return [chapters.flatMap((c) => c.lessons || [])];
}

/** The group (array of lessons) that contains the lesson with this key, or [] when the key is unknown. */
export function groupOf(course, key) {
  return unlockGroups(course).find((g) => g.some((l) => l.key === key)) || [];
}

/** First undone lesson of a group that can run here: the lesson the learner works on next. */
export function frontierOf(group, isDone, canRun = () => true) {
  return group.find((l) => !isDone(l) && canRun(l)) || null;
}

/** The earlier lesson that locks this one, or null when it is open. */
export function blockerOf(course, key, isDone, canRun = () => true) {
  const group = groupOf(course, key);
  const idx = group.findIndex((l) => l.key === key);
  if (idx < 0) return null;
  return group.slice(0, idx).find((l) => !isDone(l) && canRun(l)) || null;
}

/**
 * The lesson "Continue" / "Up next" should point at, or null when nothing is left to do here.
 * Per-chapter courses prefer a chapter the learner has started and not finished, else the first chapter with work left.
 */
export function nextLesson(course, isDone, canRun = () => true) {
  const groups = unlockGroups(course);
  if (!isChapterUnlock(course)) return frontierOf(groups[0] || [], isDone, canRun);
  const open = groups.map((g) => ({ g, next: frontierOf(g, isDone, canRun) })).filter((x) => x.next);
  const started = open.find((x) => x.g.some((l) => isDone(l)));
  return (started || open[0] || {}).next || null;
}
