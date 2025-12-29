import {
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Chip,
  IconButton,
} from '@mui/material'
import VisibilityIcon from '@mui/icons-material/Visibility'
import type { Donor } from './types'

interface Props {
  donors: Donor[]
}

export default function DonorTable({ donors }: Props) {
  return (
    <Table>
      <TableHead>
        <TableRow>
          <TableCell>Name</TableCell>
          <TableCell>Blood Group</TableCell>
          <TableCell>Phone</TableCell>
          <TableCell>Location</TableCell>
          <TableCell>Last Donated</TableCell>
          <TableCell>Status</TableCell>
          <TableCell align="right">Actions</TableCell>
        </TableRow>
      </TableHead>

      <TableBody>
        {donors.map((donor) => (
          <TableRow key={donor.id}>
            <TableCell>{donor.name}</TableCell>
            <TableCell>
              <Chip label={donor.bloodGroup} color="error" />
            </TableCell>
            <TableCell>{donor.phone}</TableCell>
            <TableCell>{donor.location}</TableCell>
            <TableCell>{donor.lastDonated || 'N/A'}</TableCell>
            <TableCell>
              <Chip
                label={donor.status}
                color={donor.status === 'Available' ? 'success' : 'default'}
              />
            </TableCell>
            <TableCell align="right">
              <IconButton>
                <VisibilityIcon />
              </IconButton>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}