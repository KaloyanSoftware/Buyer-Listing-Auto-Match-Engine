import { useForm, Controller } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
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
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 3, py: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
        {icon}
        <Typography variant="body2" fontWeight={600}>{title}</Typography>
      </Box>
      <CardContent sx={{ px: 3, py: 2.5 }}>{children}</CardContent>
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
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <Box component="form" onSubmit={handleSubmit(onSubmit)}>

        {/* Page header */}
        <Paper elevation={0} square sx={{ px: 4, py: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
          <Typography variant="caption" color="text.disabled" sx={{ display: 'flex', gap: 0.5, mb: 1 }}>
            <Box
              component="span"
              sx={{ cursor: 'pointer', '&:hover': { color: 'text.primary' } }}
              onClick={() => navigate('/buyers')}
            >
              Buyers
            </Box>
            <span>/</span>
            <Box component="span" color="text.secondary">Add New Buyer</Box>
          </Typography>
          <Box display="flex" alignItems="center" justifyContent="space-between">
            <Box display="flex" alignItems="center" gap={1.5}>
              <Button
                type="button"
                variant="outlined"
                size="small"
                sx={{ minWidth: 0, p: 0.75 }}
                onClick={() => navigate('/buyers')}
              >
                <ArrowBackIcon fontSize="small" />
              </Button>
              <Box>
                <Typography variant="h6" fontWeight={700}>Add New Buyer</Typography>
                <Typography variant="caption" color="text.secondary">
                  Fill in the buyer's criteria — the engine will match listings automatically.
                </Typography>
              </Box>
            </Box>
            <Box display="flex" gap={1}>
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
        <Box sx={{ px: 4, py: 3, display: 'grid', gridTemplateColumns: '1fr 280px', gap: 2.5, alignItems: 'start' }}>

          {/* Left column */}
          <Box display="flex" flexDirection="column" gap={2.5}>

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
              <Typography variant="caption" fontWeight={600} color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', mb: 1 }}>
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
              <Typography variant="caption" fontWeight={600} color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', mb: 1 }}>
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
                <Typography color="text.disabled">–</Typography>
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
                  <Typography variant="caption" fontWeight={600} color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', mb: 1 }}>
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
              <Typography variant="caption" fontWeight={600} color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', mb: 1 }}>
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
                    render={({ field }) => (
                      <Paper
                        variant="outlined"
                        onClick={() => field.onChange(!field.value)}
                        sx={{
                          p: 1.5,
                          cursor: 'pointer',
                          borderWidth: 2,
                          borderColor: field.value
                            ? req.positive ? 'primary.main' : 'error.main'
                            : 'divider',
                          bgcolor: field.value
                            ? req.positive ? 'primary.50' : 'error.50'
                            : 'background.paper',
                          transition: 'all 0.15s',
                          '&:hover': { borderColor: req.positive ? 'primary.light' : 'error.light' },
                        }}
                      >
                        <Typography variant="body2" fontWeight={600}
                          color={field.value ? (req.positive ? 'primary.dark' : 'error.dark') : 'text.primary'}
                        >
                          {req.label}
                        </Typography>
                        <Typography variant="caption"
                          color={field.value ? (req.positive ? 'primary.main' : 'error.main') : 'text.secondary'}
                        >
                          {req.sub}
                        </Typography>
                      </Paper>
                    )}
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
              <Typography variant="caption" color="text.secondary" mt={1} display="block">
                Visible only to agents in your agency, not shared with the buyer.
              </Typography>
            </SectionCard>
          </Box>

          {/* Right column (sticky) */}
          <Box display="flex" flexDirection="column" gap={2} sx={{ position: 'sticky', top: 24 }}>

            {/* Purchase Timeline */}
            <Card variant="outlined">
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 2.5, py: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
                <BoltOutlinedIcon fontSize="small" color="primary" />
                <Typography variant="body2" fontWeight={600}>Purchase Timeline</Typography>
              </Box>
              <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 1, p: 2, '&:last-child': { pb: 2 } }}>
                {TIMELINE_OPTIONS.map(opt => (
                  <Controller
                    key={opt.value}
                    name="timeline"
                    control={control}
                    render={({ field }) => (
                      <Paper
                        variant="outlined"
                        onClick={() => field.onChange(opt.value)}
                        sx={{
                          p: 1.5,
                          cursor: 'pointer',
                          borderWidth: 2,
                          borderColor: watchTimeline === opt.value ? 'primary.main' : 'divider',
                          bgcolor: watchTimeline === opt.value ? 'primary.50' : 'background.paper',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          transition: 'all 0.15s',
                        }}
                      >
                        <Box>
                          <Typography variant="body2" fontWeight={600}
                            color={watchTimeline === opt.value ? 'primary.dark' : 'text.primary'}
                          >
                            {opt.label}
                          </Typography>
                          <Typography variant="caption"
                            color={watchTimeline === opt.value ? 'primary.main' : 'text.secondary'}
                          >
                            {opt.sub}
                          </Typography>
                        </Box>
                        <Chip
                          label={opt.badge}
                          size="small"
                          color={watchTimeline === opt.value ? 'primary' : 'default'}
                          sx={{ fontSize: '0.65rem', fontWeight: 700 }}
                        />
                      </Paper>
                    )}
                  />
                ))}
              </CardContent>
            </Card>

            {/* Match Preview */}
            <Paper
              sx={{
                p: 2.5,
                background: 'linear-gradient(135deg, #0F2040, #0D1A30)',
                borderRadius: 2,
              }}
            >
              <Box display="flex" alignItems="center" gap={1} mb={1.5}>
                <BoltOutlinedIcon sx={{ fontSize: 14, color: 'primary.light' }} />
                <Typography variant="caption" fontWeight={700} sx={{ color: 'primary.light', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Match Preview
                </Typography>
              </Box>
              <Typography variant="body2" fontWeight={600} color="white" mb={0.5}>
                Save to run the matching engine
              </Typography>
              <Typography variant="caption" sx={{ color: '#9ca3af', lineHeight: 1.6, display: 'block' }}>
                After saving, the engine will instantly scan all active listings and notify you of compatible matches.
              </Typography>
              <Button
                type="submit"
                variant="contained"
                fullWidth
                disabled={isPending}
                sx={{ mt: 2 }}
              >
                {isPending ? 'Saving…' : 'Save Buyer & Run Matching'}
              </Button>
            </Paper>

            {/* Tips */}
            <Paper variant="outlined" sx={{ p: 2.5, bgcolor: '#fffbeb', borderColor: '#fde68a' }}>
              <Box display="flex" alignItems="center" gap={1} mb={1.5}>
                <TipsAndUpdatesOutlinedIcon sx={{ fontSize: 14, color: '#d97706' }} />
                <Typography variant="caption" fontWeight={700} sx={{ color: '#92400e', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Matching Tips
                </Typography>
              </Box>
              <Box component="ul" sx={{ m: 0, pl: 2 }}>
                {[
                  'Add multiple locations to widen the match pool.',
                  'A realistic max budget yields better match quality.',
                  "Toggle requirements only if they're truly non-negotiable.",
                ].map(tip => (
                  <Box component="li" key={tip} sx={{ mb: 0.75 }}>
                    <Typography variant="caption" sx={{ color: '#92400e' }}>{tip}</Typography>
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
