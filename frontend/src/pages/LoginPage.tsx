import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '@/lib/supabaseClient'
import { useState } from 'react'
import { Box, Button, Paper, TextField, Typography, Alert } from '@mui/material'
import styles from './LoginPage.module.scss'

interface LoginFormValues {
  email: string
  password: string
}

export default function LoginPage() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginFormValues>()
  const [serverError, setServerError] = useState<string | null>(null)
  const navigate = useNavigate()

  async function onSubmit(values: LoginFormValues) {
    setServerError(null)
    const { error } = await supabase.auth.signInWithPassword({
      email: values.email,
      password: values.password,
    })
    if (error) {
      setServerError(error.message)
      return
    }
    navigate('/dashboard', { replace: true })
  }

  return (
    <Box className={styles.page}>
      <Paper elevation={0} className={styles.card}>
        <Box className={styles.header}>
          <Typography variant="h5" className={styles.brand}>PropMatch</Typography>
          <Typography variant="body2" className={styles.subtitle}>Sign in to your account</Typography>
        </Box>

        <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate className={styles.form}>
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
            {...register('password', { required: 'Password is required' })}
          />

          {serverError && <Alert severity="error">{serverError}</Alert>}

          <Button type="submit" variant="contained" fullWidth disabled={isSubmitting} sx={{ py: 1.25 }}>
            {isSubmitting ? 'Signing in…' : 'Sign in'}
          </Button>
        </Box>

        <Typography variant="body2" className={styles.footerText}>
          Don&apos;t have an account?{' '}
          <Link to="/register" className={styles.footerLink}>
            Register your agency
          </Link>
        </Typography>
      </Paper>
    </Box>
  )
}
