import type { PropsWithChildren } from 'react';

import { Select, SelectContent, SelectTrigger, SelectValue } from '../ui/select';
import { FormBase, FormControlProps } from './FormBase';
import { useFieldContext } from './hooks';

export function FormSelect(props: FormControlProps & PropsWithChildren) {
  const field = useFieldContext<string>();

  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;

  return (
    <FormBase {...props}>
      <Select
        onValueChange={(e) => field.handleChange(e)}
        value={field.state.value}
      >
        <SelectTrigger
          id={field.name}
          aria-invalid={isInvalid}
          onBlur={field.handleBlur}
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>{props.children}</SelectContent>
      </Select>
    </FormBase>
  );
}
