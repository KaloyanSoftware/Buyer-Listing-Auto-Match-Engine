import { Box, Typography } from '@mui/material'
import styles from './DashboardPage.module.scss'

export default function DashboardPage() {
  return (
    <Box className={styles.page}>
      <Typography variant="h5" className={styles.title}>Dashboard</Typography>
      <Typography variant="body2" className={styles.subtitle}>Your agency overview will appear here.</Typography>
    </Box>
  )
}
