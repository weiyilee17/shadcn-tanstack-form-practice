import type { ReactNode } from 'react';
import { Controller, ControllerProps, FieldPath, FieldValues } from 'react-hook-form';

import { Checkbox } from './ui/checkbox';
import { Field, FieldContent, FieldDescription, FieldError, FieldLabel } from './ui/field';
import { Input } from './ui/input';
import { Select, SelectContent, SelectTrigger, SelectValue } from './ui/select';
import { Textarea } from './ui/textarea';

type FormControlFunc<ExtraProps extends Record<string, unknown> = Record<never, never>> = <
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
  TTransformedValues = TFieldValues
>(
  props: FormControlProps<TFieldValues, TName, TTransformedValues> & ExtraProps
) => ReactNode;

type FormControlProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
  TTransformedValues = TFieldValues
> = {
  name: TName;
  label: ReactNode;
  description?: ReactNode;
  control: ControllerProps<TFieldValues, TName, TTransformedValues>['control'];
};

type FormBaseProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
  TTransformedValues = TFieldValues
> = FormControlProps<TFieldValues, TName, TTransformedValues> & {
  horizontal?: boolean;
  controlFirst?: boolean;
  children: (
    field: Parameters<ControllerProps<TFieldValues, TName, TTransformedValues>['render']>[0]['field'] & {
      id: string;
      'aria-invalid': boolean;
    }
  ) => ReactNode;
};

function FormBase<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
  TTransformedValues = TFieldValues
>({
  children,
  control,
  name,
  label,
  description,
  horizontal,
  controlFirst,
}: FormBaseProps<TFieldValues, TName, TTransformedValues>) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => {
        const labelElement = (
          <>
            <FieldLabel htmlFor={field.name}>{label}</FieldLabel>
            {description && <FieldDescription>{description}</FieldDescription>}
          </>
        );

        const control = children({ ...field, id: field.name, 'aria-invalid': fieldState.invalid });

        const errorElement = fieldState.invalid && <FieldError errors={[fieldState.error]} />;

        return (
          <Field
            data-invalid={fieldState.invalid}
            orientation={horizontal ? 'horizontal' : undefined}
          >
            {/* With orientation='horizontal', the error would show all the way to the right,
                so we wrap the label and error in a FieldContent to push the error to a new line
              */}
            {controlFirst ? (
              <>
                {control}
                <FieldContent>
                  {labelElement}
                  {errorElement}
                </FieldContent>
              </>
            ) : (
              <>
                <FieldContent>{labelElement}</FieldContent>
                {control}
                {errorElement}
              </>
            )}
          </Field>
        );
      }}
    />
  );
}

export const FormInput: FormControlFunc = (props) => <FormBase {...props}>{(field) => <Input {...field} />}</FormBase>;

export const FormTextArea: FormControlFunc = (props) => (
  <FormBase {...props}>{(field) => <Textarea {...field} />}</FormBase>
);

export const FormSelect: FormControlFunc<{ children: ReactNode }> = ({ children, ...props }) => (
  <FormBase {...props}>
    {({ onChange, onBlur, ...field }) => (
      <Select
        {...field}
        onValueChange={onChange}
      >
        <SelectTrigger
          onBlur={onBlur}
          id={field.id}
          aria-invalid={field['aria-invalid']}
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>{children}</SelectContent>
      </Select>
    )}
  </FormBase>
);

export const FormCheckbox: FormControlFunc = (props) => (
  <FormBase
    {...props}
    horizontal
    controlFirst
  >
    {({ onChange, value, ...field }) => (
      <Checkbox
        {...field}
        checked={value}
        onCheckedChange={onChange}
      />
    )}
  </FormBase>
);
