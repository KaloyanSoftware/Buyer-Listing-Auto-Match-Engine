import { useForm, Controller } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  InputAdornment,
  Paper,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined'
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined'
import CheckBoxOutlinedIcon from '@mui/icons-material/CheckBoxOutlined'
import NotesOutlinedIcon from '@mui/icons-material/NotesOutlined'
import BoltOutlinedIcon from '@mui/icons-material/BoltOutlined'
import TipsAndUpdatesOutlinedIcon from '@mui/icons-material/TipsAndUpdatesOutlined'
import { useCreateBuyer } from '@/hooks/useBuyer'
import { LocationTagInput } from '@/components/buyers/LocationTagInput'
import type { PropertyType, BuyerTimeline, CreateBuyerRequest } from '@/model/buyer'
import styles from './AddBuyerPage.module.scss'

interface BuyerFormData {
  fullName: string
  email: string
  phone: string
  budgetMin: string
  budgetMax: string
  propertyType: PropertyType
  minSqm: string
  minBedrooms: 'any' | '1' | '2' | '3' | '4'
  requiresElevator: boolean
  requiresParking: boolean
  requiresGarden: boolean
  avoidGroundFloor: boolean
  avoidTopFloor: boolean
  timeline: BuyerTimeline
  notes: string
  preferredLocations: string[]
}

const PROPERTY_TYPES: { value: PropertyType; label: string }[] = [
  { value: 'APARTMENT', label: 'Apartment' },
  { value: 'HOUSE', label: 'House' },
  { value: 'COMMERCIAL', label: 'Commercial' },
  { value: 'LAND', label: 'Land' },
  { value: 'ANY', label: 'Any' },
]

const BEDROOM_OPTIONS: { value: BuyerFormData['minBedrooms']; label: string }[] = [
  { value: 'any', label: 'Any' },
  { value: '1', label: '1' },
  { value: '2', label: '2' },
  { value: '3', label: '3' },
  { value: '4', label: '4+' },
]

const BUDGET_PRESETS = [
  { label: '< €100K', min: undefined, max: 100_000 },
  { label: '€100–200K', min: 100_000, max: 200_000 },
  { label: '€200–350K', min: 200_000, max: 350_000 },
  { label: '€350–500K', min: 350_000, max: 500_000 },
  { label: '€500K+', min: 500_000, max: 1_000_000 },
]

const TIMELINE_OPTIONS: { value: BuyerTimeline; label: string; sub: string; badge: string }[] = [
  { value: 'IMMEDIATE', label: 'Immediate', sub: 'Ready to buy now', badge: 'HIGH' },
  { value: 'THREE_TO_SIX_MONTHS', label: '3 – 6 Months', sub: 'Actively looking', badge: 'MED' },
  { value: 'SIX_PLUS_MONTHS', label: '6+ Months', sub: 'Early exploration', badge: 'LOW' },
]

const REQUIREMENTS: {
  field: keyof Pick<BuyerFormData, 'requiresElevator' | 'requiresParking' | 'requiresGarden' | 'avoidGroundFloor' | 'avoidTopFloor'>
  label: string
  sub: string
  positive: boolean
}[] = [
  { field: 'requiresElevator', label: 'Elevator', sub: 'Building must have one', positive: true },
  { field: 'requiresParking', label: 'Parking', sub: 'Dedicated parking space', positive: true },
  { field: 'requiresGarden', label: 'Garden / Yard', sub: 'Private outdoor space', positive: true },
  { field: 'avoidGroundFloor', label: 'No Ground Floor', sub: 'Exclude ground-floor units', positive: false },
  { field: 'avoidTopFloor', label: 'No Top Floor', sub: 'Exclude top-floor units', positive: false },
]

function SectionCard({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <Card variant="outlined">
      <Box className={styles.sectionHeader}>
        {icon}
        <Typography variant="body2" className={styles.sectionTitle}>{title}</Typography>
      </Box>
      <CardContent className={styles.sectionBody}>{children}</CardContent>
    </Card>
  )
}

export default function AddBuyerPage() {
  const navigate = useNavigate()
  const { mutate: createBuyer, isPending, isError } = useCreateBuyer()

  const {
    register,
    handleSubmit,
    control,
    setValue,
    watch,
    formState: { errors },
  } = useForm<BuyerFormData>({
    defaultValues: {
      fullName: '',
      email: '',
      phone: '',
      budgetMin: '',
      budgetMax: '',
      propertyType: 'APARTMENT',
      minSqm: '',
      minBedrooms: 'any',
      requiresElevator: false,
      requiresParking: false,
      requiresGarden: false,
      avoidGroundFloor: false,
      avoidTopFloor: false,
      timeline: 'IMMEDIATE',
      notes: '',
      preferredLocations: [],
    },
  })

  const watchTimeline = watch('timeline')

  const onSubmit = (data: BuyerFormData) => {
    const request: CreateBuyerRequest = {
      fullName: data.fullName,
      email: data.email || undefined,
      phone: data.phone || undefined,
      budgetMin: data.budgetMin ? Number(data.budgetMin) : undefined,
      budgetMax: Number(data.budgetMax),
      propertyType: data.propertyType,
      minSqm: data.minSqm ? Number(data.minSqm) : undefined,
      minBedrooms: data.minBedrooms !== 'any' ? Number(data.minBedrooms) : undefined,
      requiresElevator: data.requiresElevator,
      requiresParking: data.requiresParking,
      requiresGarden: data.requiresGarden,
      avoidGroundFloor: data.avoidGroundFloor,
      avoidTopFloor: data.avoidTopFloor,
      timeline: data.timeline,
      notes: data.notes || undefined,
      preferredLocations: data.preferredLocations,
    }
    createBuyer(request, { onSuccess: () => navigate('/buyers') })
  }

  return (
    <Box className={styles.page}>
      <Box component="form" onSubmit={handleSubmit(onSubmit)}>

        {/* Page header */}
        <Paper elevation={0} square className={styles.header}>
          <Typography variant="caption" className={styles.breadcrumb}>
            <Box
              component="span"
              className={styles.breadcrumbLink}
              onClick={() => navigate('/buyers')}
            >
              Buyers
            </Box>
            <span>/</span>
            <Box component="span" className={styles.breadcrumbCurrent}>Add New Buyer</Box>
          </Typography>
          <Box className={styles.headerRow}>
            <Box className={styles.headerLeft}>
              <Button
                type="button"
                variant="outlined"
                size="small"
                className={styles.backButton}
                onClick={() => navigate('/buyers')}
              >
                <ArrowBackIcon fontSize="small" />
              </Button>
              <Box>
                <Typography variant="h6" className={styles.headerTitle}>Add New Buyer</Typography>
                <Typography variant="caption" className={styles.headerSubtitle}>
                  Fill in the buyer's criteria — the engine will match listings automatically.
                </Typography>
              </Box>
            </Box>
            <Box className={styles.headerActions}>
              <Button variant="outlined" onClick={() => navigate('/buyers')}>Cancel</Button>
              <Button type="submit" variant="contained" disabled={isPending}>
                {isPending ? 'Saving…' : 'Save Buyer & Run Matching'}
              </Button>
            </Box>
          </Box>
        </Paper>

        {isError && (
          <Alert severity="error" sx={{ mx: 4, mt: 2 }}>
            Failed to save buyer. Please check the form and try again.
          </Alert>
        )}

        {/* Two-column body */}
        <Box className={styles.body}>

          {/* Left column */}
          <Box className={styles.leftColumn}>

            {/* Contact Information */}
            <SectionCard icon={<PersonOutlinedIcon fontSize="small" color="primary" />} title="Contact Information">
              <Box display="grid" gridTemplateColumns="1fr 1fr" gap={2}>
                <Box gridColumn="1 / -1">
                  <TextField
                    label="Full Name"
                    required
                    fullWidth
                    size="small"
                    placeholder="e.g. Maria Georgieva"
                    error={!!errors.fullName}
                    helperText={errors.fullName?.message}
                    {...register('fullName', { required: 'Full name is required' })}
                  />
                </Box>
                <TextField
                  label="Email"
                  type="email"
                  fullWidth
                  size="small"
                  placeholder="buyer@email.com"
                  {...register('email')}
                />
                <TextField
                  label="Phone"
                  type="tel"
                  fullWidth
                  size="small"
                  placeholder="+359 88 888 8888"
                  {...register('phone')}
                />
              </Box>
            </SectionCard>

            {/* Search Criteria */}
            <SectionCard icon={<HomeOutlinedIcon fontSize="small" color="primary" />} title="Search Criteria">

              {/* Property Type */}
              <Typography variant="caption" className={styles.fieldLabel}>
                Property Type *
              </Typography>
              <Controller
                name="propertyType"
                control={control}
                render={({ field }) => (
                  <ToggleButtonGroup
                    value={field.value}
                    exclusive
                    onChange={(_, v) => v && field.onChange(v)}
                    size="small"
                    sx={{ flexWrap: 'wrap', gap: 0.5, mb: 3 }}
                  >
                    {PROPERTY_TYPES.map(pt => (
                      <ToggleButton key={pt.value} value={pt.value} sx={{ borderRadius: '20px !important', px: 2 }}>
                        {pt.label}
                      </ToggleButton>
                    ))}
                  </ToggleButtonGroup>
                )}
              />

              {/* Budget Range */}
              <Typography variant="caption" className={styles.fieldLabel}>
                Budget Range *
              </Typography>
              <Box display="flex" alignItems="center" gap={1} mb={1}>
                <TextField
                  fullWidth
                  size="small"
                  type="number"
                  placeholder="Min (optional)"
                  InputProps={{ startAdornment: <InputAdornment position="start">€</InputAdornment> }}
                  {...register('budgetMin')}
                />
                <Typography className={styles.dash}>–</Typography>
                <TextField
                  fullWidth
                  size="small"
                  type="number"
                  placeholder="Max budget"
                  error={!!errors.budgetMax}
                  helperText={errors.budgetMax?.message}
                  InputProps={{ startAdornment: <InputAdornment position="start">€</InputAdornment> }}
                  {...register('budgetMax', { required: 'Max budget is required' })}
                />
              </Box>
              <Box display="flex" flexWrap="wrap" gap={0.75} mb={3}>
                {BUDGET_PRESETS.map(p => (
                  <Chip
                    key={p.label}
                    label={p.label}
                    size="small"
                    variant="outlined"
                    color="primary"
                    onClick={() => {
                      setValue('budgetMin', p.min !== undefined ? String(p.min) : '')
                      setValue('budgetMax', String(p.max))
                    }}
                    sx={{ cursor: 'pointer' }}
                  />
                ))}
              </Box>

              {/* Size + Bedrooms */}
              <Box display="grid" gridTemplateColumns="1fr 1fr" gap={2} mb={3}>
                <TextField
                  label="Min Size"
                  size="small"
                  type="number"
                  placeholder="e.g. 65"
                  InputProps={{ endAdornment: <InputAdornment position="end">m²</InputAdornment> }}
                  {...register('minSqm')}
                />
                <Box>
                  <Typography variant="caption" className={styles.fieldLabel}>
                    Min Bedrooms
                  </Typography>
                  <Controller
                    name="minBedrooms"
                    control={control}
                    render={({ field }) => (
                      <ToggleButtonGroup
                        value={field.value}
                        exclusive
                        onChange={(_, v) => v && field.onChange(v)}
                        size="small"
                        fullWidth
                      >
                        {BEDROOM_OPTIONS.map(opt => (
                          <ToggleButton key={opt.value} value={opt.value} sx={{ flex: 1 }}>
                            {opt.label}
                          </ToggleButton>
                        ))}
                      </ToggleButtonGroup>
                    )}
                  />
                </Box>
              </Box>

              {/* Preferred Locations */}
              <Typography variant="caption" className={styles.fieldLabel}>
                Preferred Locations *
              </Typography>
              <Controller
                name="preferredLocations"
                control={control}
                rules={{ validate: v => v.length > 0 || 'Add at least one location' }}
                render={({ field }) => (
                  <LocationTagInput
                    value={field.value}
                    onChange={field.onChange}
                    error={errors.preferredLocations?.message}
                  />
                )}
              />
            </SectionCard>

            {/* Requirements & Preferences */}
            <SectionCard icon={<CheckBoxOutlinedIcon fontSize="small" color="primary" />} title="Requirements & Preferences">
              <Box display="grid" gridTemplateColumns="1fr 1fr" gap={1.5}>
                {REQUIREMENTS.map(req => (
                  <Controller
                    key={req.field}
                    name={req.field}
                    control={control}
                    render={({ field }) => {
                      const activeCls = field.value
                        ? (req.positive ? styles.optionCardActivePositive : styles.optionCardActiveNegative)
                        : ''
                      const labelCls = field.value
                        ? (req.positive ? styles.optionLabelActivePositive : styles.optionLabelActiveNegative)
                        : ''
                      const subCls = field.value
                        ? (req.positive ? styles.optionSubActivePositive : styles.optionSubActiveNegative)
                        : ''
                      return (
                        <Paper
                          variant="outlined"
                          onClick={() => field.onChange(!field.value)}
                          className={`${styles.optionCard} ${activeCls}`}
                        >
                          <Typography variant="body2" className={`${styles.optionLabel} ${labelCls}`}>
                            {req.label}
                          </Typography>
                          <Typography variant="caption" className={`${styles.optionSub} ${subCls}`}>
                            {req.sub}
                          </Typography>
                        </Paper>
                      )
                    }}
                  />
                ))}
              </Box>
            </SectionCard>

            {/* Agent Notes */}
            <SectionCard icon={<NotesOutlinedIcon fontSize="small" color="primary" />} title="Agent Notes">
              <TextField
                label="Internal Notes"
                fullWidth
                multiline
                rows={4}
                placeholder="Any extra context about this buyer — motivation, timeline urgency, specific building requirements…"
                {...register('notes')}
              />
              <Typography variant="caption" className={styles.helperText}>
                Visible only to agents in your agency, not shared with the buyer.
              </Typography>
            </SectionCard>
          </Box>

          {/* Right column (sticky) */}
          <Box className={styles.rightColumn}>

            {/* Purchase Timeline */}
            <Card variant="outlined">
              <Box className={styles.sectionHeader}>
                <BoltOutlinedIcon fontSize="small" color="primary" />
                <Typography variant="body2" className={styles.sectionTitle}>Purchase Timeline</Typography>
              </Box>
              <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 1, p: 2, '&:last-child': { pb: 2 } }}>
                {TIMELINE_OPTIONS.map(opt => (
                  <Controller
                    key={opt.value}
                    name="timeline"
                    control={control}
                    render={({ field }) => {
                      const active = watchTimeline === opt.value
                      return (
                        <Paper
                          variant="outlined"
                          onClick={() => field.onChange(opt.value)}
                          className={`${styles.timelineCard} ${active ? styles.timelineCardActive : ''}`}
                        >
                          <Box>
                            <Typography
                              variant="body2"
                              className={active ? styles.optionLabelActivePositive : styles.optionLabel}
                            >
                              {opt.label}
                            </Typography>
                            <Typography
                              variant="caption"
                              className={active ? styles.optionSubActivePositive : styles.optionSub}
                            >
                              {opt.sub}
                            </Typography>
                          </Box>
                          <Chip
                            label={opt.badge}
                            size="small"
                            color={active ? 'primary' : 'default'}
                            sx={{ fontSize: '0.65rem', fontWeight: 700 }}
                          />
                        </Paper>
                      )
                    }}
                  />
                ))}
              </CardContent>
            </Card>

            {/* Match Preview */}
            <Paper className={styles.previewCard}>
              <Box display="flex" alignItems="center" gap={1} mb={1.5}>
                <BoltOutlinedIcon sx={{ fontSize: 14, color: 'primary.light' }} />
                <Typography variant="caption" className={styles.previewLabel}>
                  Match Preview
                </Typography>
              </Box>
              <Typography variant="body2" className={styles.previewTitle} mb={0.5}>
                Save to run the matching engine
              </Typography>
              <Typography variant="caption" className={styles.previewText}>
                After saving, the engine will instantly scan all active listings and notify you of compatible matches.
              </Typography>
              <Button type="submit" variant="contained" fullWidth disabled={isPending} sx={{ mt: 2 }}>
                {isPending ? 'Saving…' : 'Save Buyer & Run Matching'}
              </Button>
            </Paper>

            {/* Tips */}
            <Paper variant="outlined" className={styles.tipsCard}>
              <Box display="flex" alignItems="center" gap={1} mb={1.5}>
                <TipsAndUpdatesOutlinedIcon fontSize="small" className={styles.tipsIcon} sx={{ fontSize: 14 }} />
                <Typography variant="caption" className={styles.tipsLabel}>
                  Matching Tips
                </Typography>
              </Box>
              <Box component="ul" className={styles.tipsList}>
                {[
                  'Add multiple locations to widen the match pool.',
                  'A realistic max budget yields better match quality.',
                  "Toggle requirements only if they're truly non-negotiable.",
                ].map(tip => (
                  <Box component="li" key={tip} className={styles.tipsItem}>
                    <Typography variant="caption" className={styles.tipsText}>{tip}</Typography>
                  </Box>
                ))}
              </Box>
            </Paper>

          </Box>
        </Box>
      </Box>
    </Box>
  )
}
