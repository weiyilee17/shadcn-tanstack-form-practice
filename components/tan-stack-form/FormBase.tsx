import type { PropsWithChildren } from 'react';
import { Field, FieldContent, FieldDescription, FieldError, FieldLabel } from '../ui/field';
import { useFieldContext } from './hooks';

export type FormControlProps = {
  label: string;
  description?: string;
};
type FormBaseProps = {
  horizontal?: boolean;
  controlFirst?: boolean;
} & FormControlProps &
  PropsWithChildren;

export function FormBase({ children, label, description, horizontal, controlFirst }: FormBaseProps) {
  const field = useFieldContext();

  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;

  const labelElement = (
    <>
      <FieldLabel htmlFor={field.name}>{label}</FieldLabel>
      {description && <FieldDescription>{description}</FieldDescription>}
    </>
  );

  const errorElement = isInvalid && <FieldError errors={field.state.meta.errors} />;

  return (
    <Field
      data-invalid={isInvalid}
      orientation={horizontal ? 'horizontal' : undefined}
    >
      {/* With orientation='horizontal', the error would show all the way to the right,
                so we wrap the label and error in a FieldContent to push the error to a new line
              */}
      {controlFirst ? (
        <>
          {children}
          <FieldContent>
            {labelElement}
            {errorElement}
          </FieldContent>
        </>
      ) : (
        <>
          <FieldContent>{labelElement}</FieldContent>
          {children}
          {errorElement}
        </>
      )}
    </Field>
  );
}
