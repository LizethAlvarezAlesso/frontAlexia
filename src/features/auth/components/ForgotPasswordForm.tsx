import { zodResolver } from '@hookform/resolvers/zod';
import MailOutlineRounded from '@mui/icons-material/MailOutlineRounded';
import Box from '@mui/material/Box';
import { useForm } from 'react-hook-form';
import { FormTextField, LoadingButton } from '@shared/ui';
import { forgotPasswordSchema, type ForgotPasswordValues } from '../schemas/password.schema';

interface ForgotPasswordFormProps {
  onSubmit: (values: ForgotPasswordValues) => void;
  isSubmitting: boolean;
  defaultEmail?: string;
}

export function ForgotPasswordForm({ onSubmit, isSubmitting, defaultEmail = '' }: ForgotPasswordFormProps) {
  const { control, handleSubmit } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    mode: 'onTouched',
    defaultValues: { email: defaultEmail },
  });

  return (
    <Box component="form" noValidate onSubmit={handleSubmit(onSubmit)}>
      <FormTextField
        control={control}
        name="email"
        type="email"
        label="Correo electrónico"
        autoComplete="email"
        size="medium"
        required
        showValidState
        startIcon={<MailOutlineRounded fontSize="small" />}
        sx={{ mb: 3 }}
      />
      <LoadingButton type="submit" size="large" fullWidth loading={isSubmitting}>
        Enviar enlace
      </LoadingButton>
    </Box>
  );
}
