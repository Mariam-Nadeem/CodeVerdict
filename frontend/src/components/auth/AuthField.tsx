import type { ComponentProps } from 'react'
import { FormField } from '../forms/FormField'

type AuthFieldProps = Omit<ComponentProps<'input'>, 'id' | 'name'> & {
  name: string
  label: string
  hint?: string
  error?: string
}

export function AuthField({
  name,
  label,
  hint,
  error,
  ...inputProps
}: AuthFieldProps) {
  const descriptionId = hint || error ? `${name}-description` : undefined

  return (
    <FormField error={error} hint={hint} id={name} label={label}>
      <input
        aria-describedby={descriptionId}
        aria-invalid={error ? true : undefined}
        autoCapitalize="none"
        id={name}
        name={name}
        {...inputProps}
      />
    </FormField>
  )
}
