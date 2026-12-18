import { content, testCase, type Draft } from '../problems/content.ts';
import type { policy } from '../admin/settings.ts';
// Hand-authored examples. Hidden candidate inputs have no expected values until reference verification.
const problems = [
  ['Pair sum', 'a + b', '7', '-3'],
  ['Difference', 'a - b', '3', '-7'],
  ['Product', 'a * b', '10', '-10'],
  ['Greater value', 'max(a, b)', '5', '2'],
  ['Smaller value', 'min(a, b)', '2', '-5'],
  ['Distance', 'abs(a - b)', '3', '7'],
  ['Sum of squares', 'a*a + b*b', '29', '29'],
  ['Twice the sum', '2*(a + b)', '14', '-6'],
  ['Absolute sum', 'abs(a + b)', '7', '3'],
  ['Square of the difference', '(a - b)**2', '9', '49'],
] as const;
export function demoPlan(settings: Awaited<ReturnType<typeof policy>>) {
  const people = (role: 'Teacher' | 'Student', count: number) =>
    Array.from({ length: count }, (_, i) => ({
      role,
      email: role.toLowerCase() + (i + 1) + '@example.test',
    }));
  const teachers = people('Teacher', 2),
    students = people('Student', 10);
  const tasks = problems.map(([title, formula, positive, negative], index) => {
    const body = content(
      {
        title,
        statementMarkdown:
          'Given two integers a and b, compute ' +
          formula +
          '. Use ** for exponentiation in the formula.',
        inputFormat: 'Two space-separated integers on one line.',
        outputFormat: 'One integer followed by a newline.',
        constraints: '-1000 <= a, b <= 1000',
        difficulty: 'easy',
        timeMs: 1000,
        memoryMiB: 128,
        marks: 10,
        starters: {
          python: 'a, b = map(int, input().split())\n',
          cpp: '#include <iostream>\nint main(){int a,b; std::cin>>a>>b;\n}\n',
          javascript:
            "const [a,b] = require('fs').readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);\n",
        },
      },
      settings,
    );
    const cases = ['5 2', '-5 2'].map((pair, i) =>
      testCase({
        input: pair + '\n',
        expected: (i ? negative : positive) + '\n',
        visibility: 'public',
        weight: 0,
      }),
    );
    const draft: Draft = {
      body,
      cases,
      reference: {
        language: 'python',
        source: body.starters.python + 'print(' + formula + ')\n',
      },
    };
    const candidates = [
      '0 0',
      '1 1',
      '0 -1',
      '-4 -8',
      '8 3',
      '-1000 1000',
      '1000 1000',
      '-1000 -1000',
    ].map((input, i) => ({
      input: input + '\n',
      edge: i === 0,
      maxSize: i >= 5,
      weight: 1,
      visibility: 'hidden' as const,
    }));
    const expression = formula.replace('(a - b)**2', '(a - b)*(a - b)');
    const references = {
      python: draft.reference!.source,
      javascript:
        body.starters.javascript +
        'console.log(' +
        expression.replace(/(abs|max|min)\(/g, 'Math.$1(') +
        ');\n',
      cpp:
        '#include <algorithm>\n#include <cstdlib>\n' +
        body.starters.cpp!.replace(
          '}',
          'std::cout << (' +
            expression.replace(/(abs|max|min)\(/g, 'std::$1(') +
            ') << "\\n";}',
        ),
    };
    return {
      references,
      owner: teachers[index < 5 ? 0 : 1]!.email,
      draft,
      candidates,
    };
  });
  return {
    teachers,
    students,
    tasks,
    test: {
      title: 'Integer pairs',
      owner: teachers[0]!.email,
      problems: tasks.slice(0, 5).map((t) => t.draft.body.title),
      assigned: students.map((s) => s.email),
      durationSeconds: 1800,
      joinMode: 'both',
      scoring: 'partial',
      selection: 'best',
      cap: 5,
      allowedLanguages: settings.enabledLanguages,
    },
    samples: ['print(sum(map(int,input().split())))', 'print(0)', 'print('],
  };
}
