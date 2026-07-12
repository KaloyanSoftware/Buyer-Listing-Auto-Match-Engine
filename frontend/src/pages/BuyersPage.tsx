import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tabs,
  Typography,
  Paper,
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import PeopleOutlinedIcon from '@mui/icons-material/PeopleOutlined'
import { buyersApi } from '@/api/buyers'
import type { BuyerStatus, BuyerListItem } from '@/types/buyer'
import styles from './BuyersPage.module.scss'

const STATUS_TABS: { label: string; value: BuyerStatus | undefined }[] = [
  { label: 'All', value: undefined },
  { label: 'Active', value: 'ACTIVE' },
  { label: 'Paused', value: 'PAUSED' },
  { label: 'Closed', value: 'CLOSED' },
]

const STATUS_COLOR: Record<BuyerStatus, 'success' | 'warning' | 'default'> = {
  ACTIVE: 'success',
  PAUSED: 'warning',
  CLOSED: 'default',
}

function formatBudget(min: number | null, max: number): string {
  const fmt = (n: number) => '€' + n.toLocaleString()
  return min ? `${fmt(min)} – ${fmt(max)}` : `Up to ${fmt(max)}`
}

function formatLastContacted(date: string | null): string {
  if (!date) return 'Never'
  const days = Math.floor((Date.now() - new Date(date).getTime()) / 86_400_000)
  if (days === 0) return 'Today'
  if (days === 1) return 'Yesterday'
  return `${days} days ago`
}

export default function BuyersPage() {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState<BuyerStatus | undefined>(undefined)

  const { data: buyers = [], isLoading } = useQuery({
    queryKey: ['buyers', activeTab],
    queryFn: () => buyersApi.list(activeTab),
  })

  return (
    <Box className={styles.page}>
      <Box className={styles.header}>
        <Box>
          <Typography variant="h5" className={styles.title}>Buyers</Typography>
          <Typography variant="body2" className={styles.subtitle}>
            {buyers.length} buyer{buyers.length !== 1 ? 's' : ''} in your agency
          </Typography>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate('/buyers/new')}>
          Add Buyer
        </Button>
      </Box>

      <Tabs
        value={STATUS_TABS.findIndex(t => t.value === activeTab)}
        onChange={(_, i) => setActiveTab(STATUS_TABS[i].value)}
        className={styles.tabs}
      >
        {STATUS_TABS.map(tab => (
          <Tab key={tab.label} label={tab.label} />
        ))}
      </Tabs>

      <Paper variant="outlined">
        {isLoading ? (
          <Box className={styles.loadingState}>
            <CircularProgress />
          </Box>
        ) : buyers.length === 0 ? (
          <Box className={styles.emptyState}>
            <PeopleOutlinedIcon className={styles.emptyIcon} />
            <Typography className={styles.emptyTitle}>No buyers yet</Typography>
            <Typography variant="body2" className={styles.emptySubtitle}>
              Add your first buyer to start matching
            </Typography>
            <Button variant="contained" sx={{ mt: 2 }} onClick={() => navigate('/buyers/new')}>
              Add Buyer
            </Button>
          </Box>
        ) : (
          <Table>
            <TableHead>
              <TableRow>
                {['Name', 'Status', 'Budget', 'Locations', 'Last Contacted', 'Matches'].map(h => (
                  <TableCell key={h} className={styles.tableHeadCell}>
                    {h}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {buyers.map((buyer: BuyerListItem) => (
                <TableRow
                  key={buyer.id}
                  hover
                  onClick={() => navigate(`/buyers/${buyer.id}`)}
                  className={styles.tableRow}
                >
                  <TableCell>
                    <Typography variant="body2" className={styles.buyerName}>{buyer.fullName}</Typography>
                    {buyer.email && (
                      <Typography variant="caption" className={styles.buyerEmail}>{buyer.email}</Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={buyer.status.charAt(0) + buyer.status.slice(1).toLowerCase()}
                      color={STATUS_COLOR[buyer.status]}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" className={styles.budgetText}>
                      {formatBudget(buyer.budgetMin, buyer.budgetMax)}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Box display="flex" flexWrap="wrap" gap={0.5}>
                      {buyer.preferredLocations.slice(0, 3).map(loc => (
                        <Chip key={loc} label={loc} size="small" variant="outlined" />
                      ))}
                      {buyer.preferredLocations.length > 3 && (
                        <Typography variant="caption" className={styles.overflowCount}>
                          +{buyer.preferredLocations.length - 3}
                        </Typography>
                      )}
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" className={styles.lastContacted}>
                      {formatLastContacted(buyer.lastContactedAt)}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    {buyer.matchCount > 0 ? (
                      <Chip label={buyer.matchCount} color="primary" size="small" />
                    ) : (
                      <Typography variant="body2" className={styles.emptyMatches}>—</Typography>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Paper>
    </Box>
  )
}
