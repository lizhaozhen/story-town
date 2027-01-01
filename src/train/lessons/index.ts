/** All lessons, and the questions of one visit. */
import { gradeOf, isTest, LESSONS, STOPS_PER_GRADE } from '../story';
import type { Lesson, Problem, Rnd, Tier } from '../lesson';
import { t } from '../../core/i18n';
import { grade1, grade2 } from './g12';
import { grade3, grade4 } from './g34';
import { grade5, grade6 } from './g56';

const GRADE = [grade1, grade2, grade3, grade4, grade5, grade6];
/** The lessons of one grade, in the language that is switched on. */
export const lessonsOf = (grade: number): Lesson[] => GRADE[grade]();
export const lessonAt = (stop: number): Lesson => lessonsOf(gradeOf(stop))[stop % STOPS_PER_GRADE];
export const stopName = (stop: number) => (isTest(stop) ? t('综合闯关', 'Mixed test') : lessonAt(stop).name);

/** How the questions of a lesson climb. */
export const CLIMB: readonly Tier[] = [0, 0, 1, 1, 2, 2];
/** One question that is ready to be asked; `again` makes another one of the same kind. */
export interface Task { lesson: number; tier: Tier; problem: Problem }

const ask = (lessons: Lesson[], lesson: number, tier: Tier, r: Rnd, used: Set<string>): Task => {
  let problem = lessons[lesson].make(tier, r);
  // The same question twice in one visit would be dull.
  for (let i = 0; i < 20 && used.has(key(problem)); i++) problem = lessons[lesson].make(tier, r);
  used.add(key(problem));
  return { lesson, tier, problem };
};
const key = (p: Problem) => JSON.stringify([p.ask, p.line, p.fig, 'fill' in p.answer ? p.answer.fill[0].before : 'options' in p.answer ? [...p.answer.options].sort() : 0]);

/** Six questions of a lesson, or two of every lesson for the mixed test. */
export function makeTasks(stop: number, r: Rnd): { tasks: Task[]; again: (t: Task) => Task } {
  const lessons = lessonsOf(gradeOf(stop)), used = new Set<string>();
  const plan: [number, Tier][] = isTest(stop) ? ([1, 2] as const).flatMap((tier) => Array.from({ length: LESSONS }, (_, i): [number, Tier] => [i, tier])) : CLIMB.map((tier): [number, Tier] => [stop % STOPS_PER_GRADE, tier]);
  return { tasks: plan.map(([lesson, tier]) => ask(lessons, lesson, tier, r, used)), again: (task) => ask(lessons, task.lesson, task.tier, r, used) };
}
