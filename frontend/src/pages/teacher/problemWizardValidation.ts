import { buildProblemPayload, type TeacherSettings } from '../../api/teacherAuthoring.ts'
import type { ProblemDetailsDraft } from './problemDetailsDraft.ts'
import type { ProblemEvaluationDraft, ProblemStarterDraft } from './problemConfiguration.ts'

export type ProblemWizardStep = 0 | 1 | 2 | 3
export type ProblemWizardErrors = Record<string, string>

export function validateProblemWizardStep(step: ProblemWizardStep, details: ProblemDetailsDraft, evaluation: ProblemEvaluationDraft, starters: ProblemStarterDraft, settings: TeacherSettings | null, settingsLoading: boolean): ProblemWizardErrors {
  if (step === 0) {
    const errors: ProblemWizardErrors = {}
    const required: Array<[keyof ProblemDetailsDraft, string, string]> = [
      ['title', 'title', 'Enter a problem title.'], ['difficulty', 'difficulty', 'Select a difficulty.'],
      ['statementMarkdown', 'statement', 'Enter the problem statement.'], ['inputFormat', 'inputFormat', 'Describe the input format.'],
      ['outputFormat', 'outputFormat', 'Describe the output format.'], ['constraints', 'constraints', 'Describe the problem constraints.'],
    ]
    for (const [field, key, message] of required) if (!String(details[field]).trim()) errors[key] = message
    return errors
  }
  if (step === 1) {
    if (settingsLoading) return { settings: 'Platform settings are still loading. Wait before continuing.' }
    if (!settings) return { settings: 'Platform settings are unavailable. Reload the page before continuing.' }
    const errors: ProblemWizardErrors = {}
    const timeMs = Number(evaluation.timeMs), memoryMiB = Number(evaluation.memoryMiB), marks = Number(evaluation.marks)
    if (!Number.isSafeInteger(timeMs) || timeMs < 1) errors.timeMs = 'Enter a positive whole-number time limit.'
    else if (timeMs > settings.maxTimeMs) errors.timeMs = `The limit cannot exceed ${settings.maxTimeMs} ms.`
    if (!Number.isSafeInteger(memoryMiB) || memoryMiB < 1) errors.memoryMiB = 'Enter a positive whole-number memory limit.'
    else if (memoryMiB > settings.maxMemoryMiB) errors.memoryMiB = `The limit cannot exceed ${settings.maxMemoryMiB} MiB.`
    if (!Number.isFinite(marks) || marks <= 0) errors.marks = 'Enter positive marks.'
    if (!evaluation.countPublic) errors.countPublic = 'Choose whether public cases count in scoring.'
    if (!evaluation.stopOnFailure) errors.stopOnFailure = 'Choose whether evaluation stops on the first failure.'
    if (evaluation.comparison === 'float') {
      const abs = Number(evaluation.absTol), rel = Number(evaluation.relTol)
      if (![abs, rel].every((value) => Number.isFinite(value) && value >= 0 && value <= 1) || abs + rel === 0) errors.tolerance = 'Enter valid absolute and relative tolerances, with at least one greater than zero.'
    }
    if (settings.aiEnabled) {
      if (!evaluation.executionPercent.trim()) errors.executionPercent = 'Enter the execution score weight.'
      if (!evaluation.aiPercent.trim()) errors.aiPercent = 'Enter the AI score weight.'
      if (evaluation.executionPercent.trim() && evaluation.aiPercent.trim() && Number.isFinite(Number(evaluation.executionPercent)) && Number.isFinite(Number(evaluation.aiPercent)) && Number(evaluation.executionPercent) + Number(evaluation.aiPercent) !== 100) {
        errors.executionPercent = 'Execution and AI weights must total 100%'; errors.aiPercent = 'Execution and AI weights must total 100%'
      }
    }
    return errors
  }
  if (step === 2 && settingsLoading) return { settings: 'Platform settings are still loading. Wait before continuing.' }
  if (step === 2 && !settings) return { settings: 'Platform settings are unavailable. Reload the page before continuing.' }
  if (step === 3) {
    const payload = buildProblemPayload(details, evaluation, starters, settings ?? undefined)
    return 'error' in payload ? { form: payload.error ?? 'Complete the required problem configuration.' } : {}
  }
  return {}
}
