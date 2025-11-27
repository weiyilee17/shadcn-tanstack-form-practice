'use client';

import { XIcon } from 'lucide-react';
import { toast } from 'sonner';
import z from 'zod';

import { useAppForm } from '@/components/tan-stack-form/hooks';
import { Button } from '@/components/ui/button';
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLegend,
  FieldSeparator,
  FieldSet,
} from '@/components/ui/field';
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/components/ui/input-group';
import { SelectItem } from '@/components/ui/select';
import { createProject } from '../src/actions/project';
import { PROJECT_STATUS, projectSchema } from '../src/schemas/project';

type FormData = z.infer<typeof projectSchema>;

export default function Home() {
  const form = useAppForm({
    defaultValues: {
      name: '',
      description: '',
      status: 'draft' as const,
      notifications: {
        email: false,
        sms: false,
        push: false,
      },
      users: [{ email: '' }],
      // Some ts trick to cast defaultValues to FormData
    } satisfies FormData as FormData,
    validators: {
      onSubmit: projectSchema,
    },
    onSubmit: onSubmit,
  });

  async function onSubmit({ value }: { value: z.infer<typeof projectSchema> }) {
    const response = await createProject(value);

    if (response.success) {
      form.reset();
      toast.success('Project created successfully!', {
        description: JSON.stringify(value, null, 2),
        className: 'whitespace-pre-wrap font-mono',
      });
    } else {
      toast.error('Failed to create project');
    }
  }

  return (
    <div className='container px-4 mx-auto my-6'>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          form.handleSubmit();
        }}
      >
        <FieldGroup>
          <form.AppField name='name'>{(field) => <field.Input label='Name' />}</form.AppField>

          <form.AppField name='status'>
            {(field) => (
              <field.Select label='Status'>
                {PROJECT_STATUS.map((status) => (
                  <SelectItem
                    key={status}
                    value={status}
                  >
                    {status}
                  </SelectItem>
                ))}
              </field.Select>
            )}
          </form.AppField>

          <form.AppField name='description'>
            {(field) => (
              <field.Textarea
                label='Description'
                description='Be as specific as possible'
              />
            )}
          </form.AppField>

          <FieldSet>
            <FieldContent>
              <FieldLegend>Notifications</FieldLegend>
              <FieldDescription>Select how you would like to receive notifications</FieldDescription>
            </FieldContent>

            <FieldGroup data-slot='checkbox-group'>
              <form.AppField name='notifications.email'>{(field) => <field.Checkbox label='Email' />}</form.AppField>

              <form.AppField name='notifications.sms'>{(field) => <field.Checkbox label='Text' />}</form.AppField>

              <form.AppField name='notifications.push'>{(field) => <field.Checkbox label='In App' />}</form.AppField>
            </FieldGroup>
          </FieldSet>

          <FieldSeparator />

          <form.AppField
            name='users'
            mode='array'
          >
            {(field) => {
              return (
                <FieldSet>
                  <div className='flex justify-between gap-2 items-center'>
                    <FieldContent>
                      <FieldLegend
                        variant='label'
                        className='mb-0'
                      >
                        User Email Addresses
                      </FieldLegend>
                      <FieldDescription>Add up to 5 users to this project (including yourself).</FieldDescription>

                      {field.state.meta.errors && <FieldError errors={field.state.meta.errors} />}
                    </FieldContent>

                    <Button
                      type='button'
                      onClick={() => field.pushValue({ email: '' })}
                      size='sm'
                      variant='outline'
                    >
                      Add User
                    </Button>
                  </div>

                  <FieldGroup>
                    {field.state.value.map((_, index) => (
                      <form.AppField
                        key={index}
                        name={`users[${index}].email`}
                      >
                        {(innerField) => {
                          const isInvalid = innerField.state.meta.isTouched && !innerField.state.meta.isValid;

                          return (
                            <Field data-invalid={isInvalid}>
                              <InputGroup>
                                <InputGroupInput
                                  onBlur={innerField.handleBlur}
                                  onChange={(e) => innerField.handleChange(e.target.value)}
                                  value={innerField.state.value}
                                  type='email'
                                  id={innerField.name}
                                  aria-invalid={isInvalid} // for styles for input red border on error
                                  aria-label={`User ${index + 1} email`}
                                />
                                <InputGroupAddon align='inline-end'>
                                  <InputGroupButton
                                    type='button'
                                    variant='ghost'
                                    size='icon-xs'
                                    onClick={() => field.removeValue(index)}
                                    aria-label={`Remove user ${index + 1} email`}
                                  >
                                    <XIcon />
                                  </InputGroupButton>
                                </InputGroupAddon>
                              </InputGroup>
                              {isInvalid && <FieldError errors={innerField.state.meta.errors} />}
                            </Field>
                          );
                        }}
                      </form.AppField>
                    ))}
                  </FieldGroup>
                </FieldSet>
              );
            }}
          </form.AppField>

          <Button type='submit'>Create</Button>
        </FieldGroup>
      </form>
    </div>
  );
}
