import type { Provider } from './provider.ts';

// Deterministic test double. No network or provider credentials.
export const academicMock: Provider = {
  model: 'mock-pairs-v1',
  async complete(prompt) {
    if (prompt.version === 'clear-input-v1')
      return JSON.stringify({ inputs: ['-17 31\n', '44 -2\n'] });
    const { source, verdict } = JSON.parse(prompt.data) as {
      source: string;
      verdict: string;
    };
    const constant = /^\s*print\(\s*-?\d+\s*\)/m.test(source);
    const ok = verdict === 'Accepted' && !constant;
    return JSON.stringify({
      assessment: ok ? 'likely correct' : 'likely incorrect',
      score: ok ? 100 : 0,
      issues: constant ? ['hardcoded'] : [],
      reasoning:
        'Mock assessment based on execution and constant output detection.',
      time: 'Unassessed',
      space: 'Unassessed',
      quality: 'Mock only',
      confidence: 0.5,
    });
  },
};
