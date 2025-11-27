'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { XIcon } from 'lucide-react';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import z from 'zod';

import { FormCheckbox, FormInput, FormSelect, FormTextArea } from '@/components/form';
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
import { createProject } from './src/actions/project';
import { PROJECT_STATUS, projectSchema } from './src/schemas/project';

export default function Home() {
  const form = useForm({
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
    },
    resolver: zodResolver(projectSchema),
  });

  const {
    fields: users,
    append: addUsers,
    remove: removeUsers,
  } = useFieldArray({
    control: form.control,
    name: 'users',
  });

  async function onSubmit(data: z.infer<typeof projectSchema>) {
    const response = await createProject(data);

    if (response.success) {
      form.reset();
      toast.success('Project created successfully!', {
        description: JSON.stringify(data, null, 2),
        className: 'whitespace-pre-wrap font-mono',
      });
    } else {
      toast.error('Failed to create project');
    }
  }

  return (
    <div className='container px-4 mx-auto my-6 '>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <FieldGroup>
          <FormInput
            name='name'
            label='Name'
            control={form.control}
          />

          <FormSelect
            name='status'
            label='Status'
            control={form.control}
          >
            {PROJECT_STATUS.map((status) => (
              <SelectItem
                key={status}
                value={status}
              >
                {status}
              </SelectItem>
            ))}
          </FormSelect>

          <FormTextArea
            name='description'
            label='Description'
            control={form.control}
            description='Be as specific as possible'
          />

          <FieldSet>
            <FieldContent>
              <FieldLegend>Notifications</FieldLegend>
              <FieldDescription>Select how you would like to receive notifications</FieldDescription>
            </FieldContent>

            <FieldGroup data-slot='checkbox-group'>
              <FormCheckbox
                name='notifications.email'
                label='Email'
                control={form.control}
              />

              <FormCheckbox
                name='notifications.sms'
                label='Text'
                control={form.control}
              />

              <FormCheckbox
                name='notifications.push'
                label='In App'
                control={form.control}
              />
            </FieldGroup>
          </FieldSet>

          <FieldSeparator />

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

                {form.formState.errors.users?.root && <FieldError errors={[form.formState.errors.users?.root]} />}
              </FieldContent>

              <Button
                type='button'
                onClick={() => addUsers({ email: '' })}
                size='sm'
                variant='outline'
              >
                Add User
              </Button>
            </div>

            <FieldGroup>
              {users.map((user, index) => (
                <Controller
                  key={user.id}
                  name={`users.${index}.email`}
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <InputGroup>
                        <InputGroupInput
                          {...field}
                          type='email'
                          id={field.name}
                          aria-invalid={fieldState.invalid} // for styles for input red border on error
                          aria-label={`User ${index + 1} email`}
                        />
                        <InputGroupAddon align='inline-end'>
                          <InputGroupButton
                            type='button'
                            variant='ghost'
                            size='icon-xs'
                            onClick={() => removeUsers(index)}
                            aria-label={`Remove user ${index + 1} email`}
                          >
                            <XIcon />
                          </InputGroupButton>
                        </InputGroupAddon>
                      </InputGroup>
                      {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                  )}
                />
              ))}
            </FieldGroup>
          </FieldSet>

          <Button type='submit'>Create</Button>
        </FieldGroup>
      </form>
    </div>
  );
}
