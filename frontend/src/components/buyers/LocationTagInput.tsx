import { useState } from 'react'
import { Box, Chip, InputBase } from '@mui/material'
import RoomOutlinedIcon from '@mui/icons-material/RoomOutlined'

interface LocationTagInputProps {
  value: string[]
  onChange: (value: string[]) => void
  error?: string
}

export function LocationTagInput({ value, onChange, error }: LocationTagInputProps) {
  const [input, setInput] = useState('')

  const addTag = () => {
    const trimmed = input.trim()
    if (trimmed && !value.includes(trimmed)) {
      onChange([...value, trimmed])
    }
    setInput('')
  }

  const removeTag = (tag: string) => onChange(value.filter(t => t !== tag))

  return (
    <Box>
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 0.75,
          p: 1,
          minHeight: 44,
          border: '1px solid',
          borderColor: error ? 'error.main' : 'divider',
          borderRadius: 1,
          bgcolor: 'background.paper',
          '&:focus-within': {
            borderColor: error ? 'error.main' : 'primary.main',
            boxShadow: t => `0 0 0 2px ${t.palette.primary.light}40`,
          },
        }}
      >
        {value.map(tag => (
          <Chip
            key={tag}
            label={tag}
            icon={<RoomOutlinedIcon />}
            onDelete={() => removeTag(tag)}
            size="small"
            color="primary"
            variant="outlined"
          />
        ))}
        <InputBase
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter') { e.preventDefault(); addTag() }
          }}
          placeholder={value.length === 0 ? '+ Type a district and press Enter…' : '+ Add another…'}
          sx={{ flex: 1, minWidth: 160, fontSize: '0.875rem' }}
        />
      </Box>
      {error && (
        <Box sx={{ mt: 0.5, fontSize: '0.75rem', color: 'error.main' }}>{error}</Box>
      )}
    </Box>
  )
}
