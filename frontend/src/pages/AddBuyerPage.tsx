import { useForm, Controller } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  User,
  Home,
  CheckSquare,
  FileText,
  Zap,
  Lightbulb,
  AlertCircle,
} from 'lucide-react'
import { useCreateBuyer } from '@/hooks/useBuyer'
import { LocationTagInput } from '@/components/buyers/LocationTagInput'
import type { PropertyType, BuyerTimeline, CreateBuyerRequest } from '@/model/buyer'

// ── form shape ────────────────────────────────────────────────────────────────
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

// ── static data ───────────────────────────────────────────────────────────────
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

const TIMELINE_OPTIONS: {
  value: BuyerTimeline
  label: string
  sub: string
  badge: string
  badgeCls: string
}[] = [
  {
    value: 'IMMEDIATE',
    label: 'Immediate',
    sub: 'Ready to buy now',
    badge: 'HIGH',
    badgeCls: 'bg-teal-600 text-white',
  },
  {
    value: 'THREE_TO_SIX_MONTHS',
    label: '3 – 6 Months',
    sub: 'Actively looking',
    badge: 'MED',
    badgeCls: 'bg-yellow-100 text-yellow-700',
  },
  {
    value: 'SIX_PLUS_MONTHS',
    label: '6+ Months',
    sub: 'Early exploration',
    badge: 'LOW',
    badgeCls: 'bg-gray-100 text-gray-500',
  },
]

const REQUIREMENTS: {
  field: keyof Pick<
    BuyerFormData,
    'requiresElevator' | 'requiresParking' | 'requiresGarden' | 'avoidGroundFloor' | 'avoidTopFloor'
  >
  label: string
  sub: string
  positive: boolean
}[] = [
  { field: 'requiresElevator', label: 'Elevator', sub: 'Building must have one', positive: true },
  { field: 'requiresParking', label: 'Parking', sub: 'Dedicated parking space', positive: true },
  { field: 'requiresGarden', label: 'Garden / Yard', sub: 'Private outdoor space', positive: true },
  {
    field: 'avoidGroundFloor',
    label: 'No Ground Floor',
    sub: 'Exclude ground-floor units',
    positive: false,
  },
  {
    field: 'avoidTopFloor',
    label: 'No Top Floor',
    sub: 'Exclude top-floor units',
    positive: false,
  },
]

// ── helpers ────────────────────────────────────────────────────────────────────
function SectionCard({
  icon,
  iconBg,
  title,
  children,
}: {
  icon: React.ReactNode
  iconBg: string
  title: string
  children: React.ReactNode
}) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
      <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-100">
        <div className={`flex items-center justify-center w-8 h-8 rounded-lg ${iconBg}`}>{icon}</div>
        <h3 className="text-sm font-semibold text-gray-800">{title}</h3>
      </div>
      <div className="px-6 py-5">{children}</div>
    </div>
  )
}

function FieldLabel({ children, required }: { children: React.ReactNode; required?: boolean }) {
  return (
    <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1.5">
      {children}
      {required && <span className="text-red-400 ml-0.5">*</span>}
    </label>
  )
}

function FieldError({ message }: { message?: string }) {
  return message ? (
    <p className="mt-1 flex items-center gap-1 text-xs text-red-500">
      <AlertCircle size={11} />
      {message}
    </p>
  ) : null
}

const inputCls =
  'w-full px-3 py-2 text-sm text-gray-800 bg-white border border-gray-200 rounded-lg outline-none transition-colors focus:border-teal-500 focus:ring-2 focus:ring-teal-100 placeholder-gray-400'

// ── page ──────────────────────────────────────────────────────────────────────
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

  const watchPropertyType = watch('propertyType')
  const watchBedrooms = watch('minBedrooms')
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
    <div className="min-h-screen bg-gray-50">
      <form onSubmit={handleSubmit(onSubmit)}>
        {/* ── page header ─────────────────────────────────────── */}
        <div className="bg-white border-b border-gray-200 px-8 py-4">
          <div className="flex items-center gap-2 text-xs text-gray-400 mb-3">
            <button
              type="button"
              onClick={() => navigate('/buyers')}
              className="hover:text-gray-600 transition-colors"
            >
              Buyers
            </button>
            <span>/</span>
            <span className="text-gray-600 font-medium">Add New Buyer</span>
          </div>
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => navigate('/buyers')}
                className="flex items-center justify-center w-8 h-8 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
              >
                <ArrowLeft size={15} className="text-gray-500" />
              </button>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Add New Buyer</h1>
                <p className="text-sm text-gray-500 mt-0.5">
                  Fill in the buyer's criteria — the engine will match listings automatically.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => navigate('/buyers')}
                className="px-4 py-2 text-sm font-medium text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isPending}
                className="px-5 py-2 text-sm font-semibold text-white rounded-lg transition-opacity disabled:opacity-60"
                style={{ background: 'linear-gradient(135deg, #0D9488, #0891B2)' }}
              >
                {isPending ? 'Saving…' : 'Save Buyer & Run Matching'}
              </button>
            </div>
          </div>
        </div>

        {isError && (
          <div className="mx-8 mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600 flex items-center gap-2">
            <AlertCircle size={14} />
            Failed to save buyer. Please check the form and try again.
          </div>
        )}

        {/* ── two-column body ─────────────────────────────────── */}
        <div className="px-8 py-6 grid grid-cols-[1fr_300px] gap-5 items-start">
          {/* ── LEFT COLUMN ─────────────────────────────────────── */}
          <div className="flex flex-col gap-5">
            {/* Contact Information */}
            <SectionCard
              icon={<User size={15} className="text-blue-600" />}
              iconBg="bg-blue-50"
              title="Contact Information"
            >
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <FieldLabel required>Full Name</FieldLabel>
                  <input
                    {...register('fullName', { required: 'Full name is required' })}
                    type="text"
                    placeholder="e.g. Maria Georgieva"
                    className={inputCls}
                  />
                  <FieldError message={errors.fullName?.message} />
                </div>
                <div>
                  <FieldLabel>Email</FieldLabel>
                  <input
                    {...register('email')}
                    type="email"
                    placeholder="buyer@email.com"
                    className={inputCls}
                  />
                </div>
                <div>
                  <FieldLabel>Phone</FieldLabel>
                  <input
                    {...register('phone')}
                    type="tel"
                    placeholder="+359 88 888 8888"
                    className={inputCls}
                  />
                </div>
              </div>
            </SectionCard>

            {/* Search Criteria */}
            <SectionCard
              icon={<Home size={15} className="text-teal-600" />}
              iconBg="bg-teal-50"
              title="Search Criteria"
            >
              {/* Property Type */}
              <div className="mb-5">
                <FieldLabel required>Property Type</FieldLabel>
                <Controller
                  name="propertyType"
                  control={control}
                  render={({ field }) => (
                    <div className="flex flex-wrap gap-2">
                      {PROPERTY_TYPES.map(pt => (
                        <button
                          key={pt.value}
                          type="button"
                          onClick={() => field.onChange(pt.value)}
                          className={`px-4 py-1.5 text-sm font-medium rounded-full border transition-colors ${
                            watchPropertyType === pt.value
                              ? 'bg-teal-600 text-white border-teal-600'
                              : 'bg-white text-gray-600 border-gray-200 hover:border-teal-400'
                          }`}
                        >
                          {pt.label}
                        </button>
                      ))}
                    </div>
                  )}
                />
              </div>

              {/* Budget Range */}
              <div className="mb-5">
                <FieldLabel required>Budget Range</FieldLabel>
                <div className="flex items-center gap-2 mb-2">
                  <div className="relative flex-1">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">€</span>
                    <input
                      {...register('budgetMin')}
                      type="number"
                      min={0}
                      placeholder="Min (optional)"
                      className={`${inputCls} pl-7`}
                    />
                  </div>
                  <span className="text-gray-400 text-sm">–</span>
                  <div className="relative flex-1">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">€</span>
                    <input
                      {...register('budgetMax', { required: 'Max budget is required' })}
                      type="number"
                      min={0}
                      placeholder="Max budget"
                      className={`${inputCls} pl-7`}
                    />
                  </div>
                </div>
                <FieldError message={errors.budgetMax?.message} />
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {BUDGET_PRESETS.map(p => (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => {
                        setValue('budgetMin', p.min !== undefined ? String(p.min) : '')
                        setValue('budgetMax', String(p.max))
                      }}
                      className="px-2.5 py-1 text-xs font-medium text-teal-700 bg-teal-50 border border-teal-200 rounded-md hover:bg-teal-100 transition-colors"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Size + Bedrooms */}
              <div className="grid grid-cols-2 gap-4 mb-5">
                <div>
                  <FieldLabel>Min Size</FieldLabel>
                  <div className="relative">
                    <input
                      {...register('minSqm')}
                      type="number"
                      min={0}
                      placeholder="e.g. 65"
                      className={`${inputCls} pr-10`}
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs">
                      m²
                    </span>
                  </div>
                </div>
                <div>
                  <FieldLabel>Min Bedrooms</FieldLabel>
                  <Controller
                    name="minBedrooms"
                    control={control}
                    render={({ field }) => (
                      <div className="flex gap-1.5">
                        {BEDROOM_OPTIONS.map(opt => (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => field.onChange(opt.value)}
                            className={`flex-1 py-2 text-xs font-semibold rounded-lg border transition-colors ${
                              watchBedrooms === opt.value
                                ? 'bg-teal-600 text-white border-teal-600'
                                : 'bg-white text-gray-600 border-gray-200 hover:border-teal-400'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    )}
                  />
                </div>
              </div>

              {/* Preferred Locations */}
              <div>
                <FieldLabel required>Preferred Locations</FieldLabel>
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
              </div>
            </SectionCard>

            {/* Requirements & Preferences */}
            <SectionCard
              icon={<CheckSquare size={15} className="text-purple-600" />}
              iconBg="bg-purple-50"
              title="Requirements & Preferences"
            >
              <div className="grid grid-cols-2 gap-3">
                {REQUIREMENTS.map(req => (
                  <Controller
                    key={req.field}
                    name={req.field}
                    control={control}
                    render={({ field }) => (
                      <button
                        type="button"
                        onClick={() => field.onChange(!field.value)}
                        className={`flex items-start gap-3 p-3 rounded-xl border-2 text-left transition-all ${
                          field.value
                            ? req.positive
                              ? 'border-teal-500 bg-teal-50'
                              : 'border-red-400 bg-red-50'
                            : 'border-gray-200 bg-white hover:border-gray-300'
                        }`}
                      >
                        <div
                          className={`mt-0.5 w-4 h-4 rounded border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
                            field.value
                              ? req.positive
                                ? 'bg-teal-500 border-teal-500'
                                : 'bg-red-400 border-red-400'
                              : 'border-gray-300 bg-white'
                          }`}
                        >
                          {field.value && (
                            <svg viewBox="0 0 10 8" className="w-2.5 h-2 fill-white">
                              <path d="M1 4l3 3 5-6" stroke="white" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          )}
                        </div>
                        <div>
                          <p
                            className={`text-sm font-semibold ${
                              field.value
                                ? req.positive
                                  ? 'text-teal-800'
                                  : 'text-red-700'
                                : 'text-gray-700'
                            }`}
                          >
                            {req.label}
                          </p>
                          <p
                            className={`text-xs mt-0.5 ${
                              field.value
                                ? req.positive
                                  ? 'text-teal-600'
                                  : 'text-red-500'
                                : 'text-gray-400'
                            }`}
                          >
                            {req.sub}
                          </p>
                        </div>
                      </button>
                    )}
                  />
                ))}
              </div>
            </SectionCard>

            {/* Agent Notes */}
            <SectionCard
              icon={<FileText size={15} className="text-orange-500" />}
              iconBg="bg-orange-50"
              title="Agent Notes"
            >
              <FieldLabel>Internal Notes</FieldLabel>
              <textarea
                {...register('notes')}
                rows={4}
                placeholder="Any extra context about this buyer — motivation, timeline urgency, specific building requirements…"
                className={`${inputCls} resize-none`}
              />
              <p className="mt-1.5 text-xs text-gray-400">
                Visible only to agents in your agency, not shared with the buyer.
              </p>
            </SectionCard>
          </div>

          {/* ── RIGHT COLUMN (sticky) ─────────────────────────────── */}
          <div className="flex flex-col gap-4 sticky top-6">
            {/* Purchase Timeline */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="flex items-center gap-3 px-5 py-4 border-b border-gray-100">
                <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-indigo-50">
                  <Zap size={15} className="text-indigo-600" />
                </div>
                <h3 className="text-sm font-semibold text-gray-800">Purchase Timeline</h3>
              </div>
              <div className="px-5 py-4 flex flex-col gap-2">
                {TIMELINE_OPTIONS.map(opt => (
                  <Controller
                    key={opt.value}
                    name="timeline"
                    control={control}
                    render={({ field }) => (
                      <button
                        type="button"
                        onClick={() => field.onChange(opt.value)}
                        className={`flex items-center justify-between p-3 rounded-xl border-2 text-left transition-all ${
                          watchTimeline === opt.value
                            ? 'border-teal-500 bg-teal-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div>
                          <p
                            className={`text-sm font-semibold ${
                              watchTimeline === opt.value ? 'text-teal-800' : 'text-gray-700'
                            }`}
                          >
                            {opt.label}
                          </p>
                          <p
                            className={`text-xs mt-0.5 ${
                              watchTimeline === opt.value ? 'text-teal-600' : 'text-gray-400'
                            }`}
                          >
                            {opt.sub}
                          </p>
                        </div>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${opt.badgeCls}`}
                        >
                          {opt.badge}
                        </span>
                      </button>
                    )}
                  />
                ))}
              </div>
            </div>

            {/* Match Preview card */}
            <div
              className="rounded-2xl overflow-hidden shadow-sm"
              style={{ background: 'linear-gradient(135deg, #0F2040, #0D1A30)' }}
            >
              <div className="px-5 py-5">
                <div className="flex items-center gap-2 mb-3">
                  <Zap size={14} className="text-teal-400" />
                  <span className="text-xs font-semibold text-teal-400 uppercase tracking-wide">
                    Match Preview
                  </span>
                </div>
                <p className="text-white text-sm font-medium mb-1">
                  Save to run the matching engine
                </p>
                <p className="text-gray-400 text-xs leading-relaxed">
                  After saving, the engine will instantly scan all active listings and notify you of
                  compatible matches.
                </p>
                <button
                  type="submit"
                  disabled={isPending}
                  className="mt-4 w-full py-2.5 text-sm font-semibold text-white rounded-xl transition-opacity disabled:opacity-60"
                  style={{ background: 'linear-gradient(135deg, #0D9488, #0891B2)' }}
                >
                  {isPending ? 'Saving…' : 'Save Buyer & Run Matching'}
                </button>
              </div>
            </div>

            {/* Tips card */}
            <div className="bg-amber-50 border border-amber-200 rounded-2xl px-5 py-4">
              <div className="flex items-center gap-2 mb-3">
                <Lightbulb size={14} className="text-amber-600" />
                <span className="text-xs font-semibold text-amber-700 uppercase tracking-wide">
                  Matching Tips
                </span>
              </div>
              <ul className="space-y-2">
                {[
                  'Add multiple locations to widen the match pool.',
                  'A realistic max budget yields better match quality.',
                  'Toggle requirements only if they\'re truly non-negotiable.',
                ].map(tip => (
                  <li key={tip} className="flex items-start gap-2 text-xs text-amber-800">
                    <span className="mt-0.5 text-amber-500 flex-shrink-0">•</span>
                    {tip}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </form>
    </div>
  )
}
