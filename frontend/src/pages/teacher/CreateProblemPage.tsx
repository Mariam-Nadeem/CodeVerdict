import { useState } from 'react'
import { PageHeading } from '../../components/common/PageHeading'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'

const wizardSteps = [
  { title: 'Problem Details', description: 'Problem details form fields will be added in a later task.' },
  { title: 'Evaluation Settings', description: 'Evaluation settings will be added in a later task.' },
  { title: 'Starter Code', description: 'Starter code fields will be added in a later task.' },
  { title: 'Review', description: 'The completed problem summary will appear here after the form sections are implemented.' },
] as const

export function CreateProblemPage() {
  const [currentStepIndex, setCurrentStepIndex] = useState(0)
  const currentStep = wizardSteps[currentStepIndex]
  const isFirstStep = currentStepIndex === 0
  const isLastStep = currentStepIndex === wizardSteps.length - 1

  return (
    <div className="page-stack create-problem-page">
      <PageHeading
        description="Work through each step to prepare a reusable problem."
        eyebrow="Teacher workspace"
        title="Create Problem"
      />

      <Card className="create-problem-wizard">
        <nav aria-label="Create problem progress" className="wizard-progress">
          <ol>
            {wizardSteps.map((step, index) => {
              const isComplete = index < currentStepIndex
              const isCurrent = index === currentStepIndex
              return (
                <li
                  aria-current={isCurrent ? 'step' : undefined}
                  className={[
                    'wizard-progress__step',
                    isComplete ? 'wizard-progress__step--complete' : '',
                    isCurrent ? 'wizard-progress__step--current' : '',
                  ].filter(Boolean).join(' ')}
                  key={step.title}
                >
                  <span aria-hidden="true" className="wizard-progress__marker">
                    {isComplete ? '✓' : index + 1}
                  </span>
                  <span className="wizard-progress__label">{step.title}</span>
                  <span className="visually-hidden">
                    {isComplete ? 'Completed' : isCurrent ? 'Current step' : 'Not started'}
                  </span>
                </li>
              )
            })}
          </ol>
        </nav>

        <section aria-atomic="true" aria-live="polite" className="wizard-step-panel">
          <p className="wizard-step-panel__counter">Step {currentStepIndex + 1} of {wizardSteps.length}</p>
          <h2>{currentStep.title}</h2>
          <p>{currentStep.description}</p>
        </section>

        <div className="wizard-actions">
          <Button
            disabled={isFirstStep}
            onClick={() => setCurrentStepIndex((step) => Math.max(0, step - 1))}
            variant="secondary"
          >
            Back
          </Button>
          <div className="wizard-actions__right">
            <Button
              disabled={isLastStep}
              onClick={() => setCurrentStepIndex((step) => Math.min(wizardSteps.length - 1, step + 1))}
            >
              Next
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}
