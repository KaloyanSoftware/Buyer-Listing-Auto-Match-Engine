import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '@/lib/supabaseClient'
import apiClient from '@/api/client'
import { useState } from 'react'
import {
  Box,
  Button,
  Paper,
  TextField,
  Typography,
  Alert,
} from '@mui/material'

interface RegisterFormValues {
  agencyName: string
  fullName: string
  email: string
  password: string
}

export default function RegisterPage() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<RegisterFormValues>()
  const [serverError, setServerError] = useState<string | null>(null)
  const navigate = useNavigate()

  async function onSubmit(values: RegisterFormValues) {
    setServerError(null)

    const { data, error } = await supabase.auth.signUp({
      email: values.email,
      password: values.password,
    })

    if (error) {
      setServerError(error.message)
      return
    }

    const accessToken = data.session?.access_token
    if (!accessToken) {
      setServerError('Sign-up succeeded but no session was returned. Check your email to confirm your account.')
      return
    }

    try {
      await apiClient.post(
        '/api/auth/register',
        { agencyName: values.agencyName, fullName: values.fullName },
        { headers: { Authorization: `Bearer ${accessToken}` } }
      )
    } catch {
      setServerError('Account created but agency registration failed. Please contact support.')
      return
    }

    navigate('/dashboard', { replace: true })
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: 'background.default',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        px: 2,
      }}
    >
      <Paper elevation={0} sx={{ width: '100%', maxWidth: 440, p: 4, border: '1px solid', borderColor: 'divider' }}>
        <Box textAlign="center" mb={4}>
          <Typography variant="h5" fontWeight={700} color="primary">PropMatch</Typography>
          <Typography variant="body2" color="text.secondary" mt={0.5}>Register your agency</Typography>
        </Box>

        <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate display="flex" flexDirection="column" gap={2.5}>
          <TextField
            label="Agency name"
            fullWidth
            size="small"
            placeholder="Acme Realty"
            error={!!errors.agencyName}
            helperText={errors.agencyName?.message}
            {...register('agencyName', { required: 'Agency name is required' })}
          />

          <TextField
            label="Your full name"
            fullWidth
            size="small"
            placeholder="Jane Smith"
            error={!!errors.fullName}
            helperText={errors.fullName?.message}
            {...register('fullName', { required: 'Full name is required' })}
          />

          <TextField
            label="Email"
            type="email"
            fullWidth
            size="small"
            placeholder="you@agency.com"
            error={!!errors.email}
            helperText={errors.email?.message}
            {...register('email', { required: 'Email is required' })}
          />

          <TextField
            label="Password"
            type="password"
            fullWidth
            size="small"
            placeholder="••••••••"
            error={!!errors.password}
            helperText={errors.password?.message}
            {...register('password', {
              required: 'Password is required',
              minLength: { value: 8, message: 'Password must be at least 8 characters' },
            })}
          />

          {serverError && <Alert severity="error">{serverError}</Alert>}

          <Button
            type="submit"
            variant="contained"
            fullWidth
            disabled={isSubmitting}
            sx={{ py: 1.25 }}
          >
            {isSubmitting ? 'Creating account…' : 'Create account'}
          </Button>
        </Box>

        <Typography variant="body2" color="text.secondary" textAlign="center" mt={3}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'inherit', fontWeight: 600 }}>
            Sign in
          </Link>
        </Typography>
      </Paper>
    </Box>
  )
}
