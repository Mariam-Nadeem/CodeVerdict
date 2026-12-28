import type { RequestHandler } from 'express';
import type { Auth } from '../auth/router.ts';
import { list, page, staff } from '../staff.ts';

export function teacherPublishedProblemsRouter(
  auth: Auth,
  protect: RequestHandler,
) {
  const r = staff(auth, protect, 'Teacher');
  r.get('/', async (req, res) => {
    const { take, after } = page(req);
    const owner = res.locals.principal.id;
    const settings = await auth.db.settings.findFirstOrThrow({
      orderBy: { rev: 'desc' },
      select: { max_time_ms: true, max_memory_mib: true },
    });
    const rows = await auth.db.problem_version.findMany({
      where: {
        id: { gt: after },
        publication: { teacher: owner, coverage_confirmed: true },
        problem: { owner, archived_at: null },
        time_ms: { lte: settings.max_time_ms },
        memory_mib: { lte: settings.max_memory_mib },
      },
      orderBy: { id: 'asc' },
      take,
      select: { id: true, bank: true, title: true, difficulty: true },
    });
    const result = list(rows, take);
    res.json({
      items: result.items.map(({ id, bank, title, difficulty }) => ({
        versionId: id,
        problemId: bank,
        title,
        difficulty,
      })),
      nextCursor: result.nextCursor,
    });
  });
  return r;
}
