import { Card, CardContent, Typography } from '@mui/material'

interface StatCardProps {
  title: string
  value: string
  subtitle: string
}

export default function StatCard({ title, value, subtitle }: StatCardProps) {
  return (
    <Card>
      <CardContent>
        <Typography variant="h6" color="text.secondary">
          {title}
        </Typography>
        <Typography variant="h3" fontWeight={600}>
          {value}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {subtitle}
        </Typography>
      </CardContent>
    </Card>
  )
}