import { Box, Button, MenuItem, TextField } from '@mui/material'
import { useState } from 'react'
import type { BloodGroup, Donor } from './types'
import { apiClient } from '../../api/apiClient'

interface Props {
  onAdd: (donor: Donor) => void
  onDone: () => void
}

export default function RegisterDonor({ onAdd, onDone }: Props) {
  const [form, setForm] = useState({
    name: '',
    phone: '',
    bloodGroup: '' as BloodGroup,
    location: '',
    email: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const submit = async () => {
    if (!form.name || !form.phone || !form.bloodGroup || !form.location) {
      setError('Please fill all fields')
      return
    }

    try {
      setLoading(true)
      setError('')
      const response = await apiClient.donor.create({
        name: form.name,
        phone: form.phone,
        blood_group: form.bloodGroup,
        location: form.location,
        email: form.email || 'noemail@example.com',
      })

      onAdd({
        id: response.data.id?.toString(),
        name: response.data.name,
        phone: response.data.phone,
        bloodGroup: response.data.blood_group,
        location: response.data.location,
        status: 'Available',
      })
      onDone()
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to register donor')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Box display="grid" gap={2} maxWidth={500}>
      <TextField
        label="Full Name"
        value={form.name}
        onChange={(e) => setForm({ ...form, name: e.target.value })}
        disabled={loading}
      />

      <TextField
        label="Phone Number"
        value={form.phone}
        onChange={(e) => setForm({ ...form, phone: e.target.value })}
        disabled={loading}
      />

      <TextField
        select
        label="Blood Group"
        value={form.bloodGroup}
        onChange={(e) =>
          setForm({ ...form, bloodGroup: e.target.value as BloodGroup })
        }
        disabled={loading}
      >
        {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map((bg) => (
          <MenuItem key={bg} value={bg}>
            {bg}
          </MenuItem>
        ))}
      </TextField>

      <TextField
        label="Location"
        value={form.location}
        onChange={(e) => setForm({ ...form, location: e.target.value })}
        disabled={loading}
      />

      <TextField
        label="Email (Optional)"
        type="email"
        value={form.email}
        onChange={(e) => setForm({ ...form, email: e.target.value })}
        disabled={loading}
      />

      {error && (
        <Box sx={{ color: 'error.main', fontSize: '0.875rem' }}>
          {error}
        </Box>
      )}

      <Button 
        variant="contained" 
        color="error" 
        onClick={submit}
        disabled={loading}
      >
        {loading ? 'Registering...' : 'Register Donor'}
      </Button>
    </Box>
  )
}