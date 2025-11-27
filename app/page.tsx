'use client';

import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/components/ui/input-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { zodResolver } from '@hookform/resolvers/zod';
import { XIcon } from 'lucide-react';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import z from 'zod';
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
          <Controller
            name='name'
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>Name</FieldLabel>
                <Input
                  id={field.name}
                  {...field}
                  aria-invalid={fieldState.invalid} // for styles for input red border on error
                />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />

          <Controller
            name='status'
            control={form.control}
            render={({ field: { onChange, onBlur, ...restField }, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={restField.name}>Status</FieldLabel>
                <Select
                  {...restField}
                  onValueChange={onChange}
                >
                  <SelectTrigger
                    onBlur={onBlur}
                    id={restField.name}
                    aria-invalid={fieldState.invalid}
                  >
                    <SelectValue />
                  </SelectTrigger>

                  <SelectContent>
                    {PROJECT_STATUS.map((status) => (
                      <SelectItem
                        key={status}
                        value={status}
                      >
                        {status}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />

          <Controller
            name='description'
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                {/* Field content decreases the gap between the label and the description */}
                <FieldContent>
                  <FieldLabel htmlFor={field.name}>Description</FieldLabel>
                  <FieldDescription>Be as specific as possible</FieldDescription>
                </FieldContent>
                <Textarea
                  id={field.name}
                  {...field}
                  aria-invalid={fieldState.invalid}
                />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />

          <FieldSet>
            <FieldContent>
              <FieldLegend>Notifications</FieldLegend>
              <FieldDescription>Select how you would like to receive notifications</FieldDescription>
            </FieldContent>

            <FieldGroup data-slot='checkbox-group'>
              <Controller
                name='notifications.email'
                control={form.control}
                render={({ field: { onChange, value, ...restField }, fieldState }) => (
                  <Field
                    data-invalid={fieldState.invalid}
                    orientation='horizontal'
                  >
                    <Checkbox
                      {...restField}
                      checked={value}
                      onCheckedChange={onChange}
                      aria-invalid={fieldState.invalid}
                    />
                    {/* With orientation='horizontal', the error would show all the way to the right,
                     so we wrap the label and error in a FieldContent to push the error to a new line
                     */}
                    <FieldContent>
                      <FieldLabel htmlFor={restField.name}>Email</FieldLabel>
                      {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </FieldContent>
                  </Field>
                )}
              />

              <Controller
                name='notifications.sms'
                control={form.control}
                render={({ field: { onChange, value, ...restField }, fieldState }) => (
                  <Field
                    data-invalid={fieldState.invalid}
                    orientation='horizontal'
                  >
                    <Checkbox
                      {...restField}
                      checked={value}
                      onCheckedChange={onChange}
                      aria-invalid={fieldState.invalid}
                    />

                    <FieldContent>
                      <FieldLabel htmlFor={restField.name}>Text</FieldLabel>
                      {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </FieldContent>
                  </Field>
                )}
              />

              <Controller
                name='notifications.push'
                control={form.control}
                render={({ field: { onChange, value, ...restField }, fieldState }) => (
                  <Field
                    data-invalid={fieldState.invalid}
                    orientation='horizontal'
                  >
                    <Checkbox
                      {...restField}
                      checked={value}
                      onCheckedChange={onChange}
                      aria-invalid={fieldState.invalid}
                    />

                    <FieldContent>
                      <FieldLabel htmlFor={restField.name}>In App</FieldLabel>
                      {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </FieldContent>
                  </Field>
                )}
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
