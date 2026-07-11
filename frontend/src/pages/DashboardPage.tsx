import { Box, Typography } from '@mui/material'

export default function DashboardPage() {
  return (
    <Box sx={{ p: 4 }}>
      <Typography variant="h5" fontWeight={700}>Dashboard</Typography>
      <Typography variant="body2" color="text.secondary" mt={1}>Your agency overview will appear here.</Typography>
    </Box>
  )
}
