import { useState } from 'react'
import { Box, Chip, InputBase } from '@mui/material'
import RoomOutlinedIcon from '@mui/icons-material/RoomOutlined'
import styles from './LocationTagInput.module.scss'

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
      <Box className={`${styles.field} ${error ? styles.fieldError : ''}`}>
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
          className={styles.input}
        />
      </Box>
      {error && <Box className={styles.errorText}>{error}</Box>}
    </Box>
  )
}
