import { useState, useEffect } from 'react'
import { Box, Typography, Button, Card, CardContent, CircularProgress, Alert } from '@mui/material'

import EmailIcon from '@mui/icons-material/Email'
import DashboardIcon from '@mui/icons-material/Dashboard'
import StatCard from '../../components/common/StatCard'
import PieChartCard from '../../components/charts/PieChartCard'
import BarChartCard from '../../components/charts/BarChartCard'
import LineChartCard from '../../components/charts/LineChartCard'
import { apiClient } from '../../api/apiClient'


const Dashboard = () => {
  const [stats, setStats] = useState<any>(null)
  const [recentEmails, setRecentEmails] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  


  useEffect(() => {
    fetchDashboardData()
    
    // Auto-refresh every 30 seconds
    const interval = setInterval(fetchDashboardData, 30000)
    return () => clearInterval(interval)
  }, [])

  const fetchDashboardData = async () => {
    try {
      setError(null)
      const response = await apiClient.dashboard.getStats()
      const data = response.data
      
      setStats(data)
      setRecentEmails(data.recent_emails || [])
    } catch (error: any) {
      console.error('Failed to fetch dashboard data:', error)
      setError('Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }



  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress />
      </Box>
    )
  }

  return (
    <>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}
      
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box display="flex" alignItems="center" gap={1}>
          <DashboardIcon color="primary" />
          <Typography variant="h4">
            My Blood Bank Dashboard
          </Typography>
        </Box>

      </Box>

      {/* Stat cards */}
      <Box display="flex" gap={3} flexWrap="wrap" mb={4}>
        <Box flex="1" minWidth={300}>
          <StatCard
            title="Total Requests Processed"
            value={stats?.service_stats?.total_requests_processed?.toString() || '0'}
            subtitle="Blood requests handled by AI"
          />
        </Box>

        <Box flex="1" minWidth={300}>
          <StatCard
            title="Today's Requests"
            value={stats?.service_stats?.today_processed?.toString() || '0'}
            subtitle="Requests processed today"
          />
        </Box>

        <Box flex="1" minWidth={300}>
          <StatCard
            title="Weekly Requests"
            value={stats?.service_stats?.weekly_processed?.toString() || '0'}
            subtitle="Last 7 days"
          />
        </Box>

        <Box flex="1" minWidth={300}>
          <StatCard
            title="Unique Requesters"
            value={stats?.service_stats?.unique_requesters?.toString() || '0'}
            subtitle="Different people helped"
          />
        </Box>
      </Box>

      {/* Recent Emails */}
      <Box mb={4}>
        <Card sx={{ backgroundColor: '#ffffff', backdropFilter: 'blur(10px)' }}>
          <CardContent>
            <Box display="flex" alignItems="center" gap={1} mb={2}>
              <EmailIcon color="primary" />
              <Typography variant="h6">Recent Email Responses</Typography>
            </Box>
            {recentEmails.length > 0 ? (
              recentEmails.map((email, idx) => (
                <Box key={idx} p={2} mb={1} bgcolor="grey.50" borderRadius={1}>
                  <Typography variant="body2" fontWeight="bold">
                    From: {email.sender}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Subject: {email.subject}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Processed: {new Date(email.processed_at).toLocaleString()}
                  </Typography>
                </Box>
              ))
            ) : (
              <Typography color="text.secondary">No emails processed yet</Typography>
            )}
          </CardContent>
        </Card>
      </Box>

      {/* Charts */}
      <Box display="flex" flexDirection="column" gap={3}>
        <Box display="flex" gap={3} flexWrap="wrap">
          <Box flex="1" minWidth={400}>
            <PieChartCard
              title="Request Processing Timeline"
              data={[
                { name: 'Today', value: stats?.service_stats?.today_processed || 0 },
                { name: 'This Week', value: (stats?.service_stats?.weekly_processed || 0) - (stats?.service_stats?.today_processed || 0) },
                { name: 'This Month', value: (stats?.service_stats?.monthly_processed || 0) - (stats?.service_stats?.weekly_processed || 0) },
              ]}
            />
          </Box>

          <Box flex="1" minWidth={400}>
            <BarChartCard
              title="Top Requesters"
              data={stats?.top_requesters?.map((req: any) => ({
                name: req.sender.split('@')[0],
                parsed: req.request_count,
                missed: 0
              })) || []}
            />
          </Box>
        </Box>

        <Box>
          <LineChartCard
            title="Service Performance Metrics"
            data={[
              { day: 'Avg Daily', time: stats?.service_stats?.avg_daily_requests || 0 },
              { day: 'Today', time: stats?.service_stats?.today_processed || 0 },
              { day: 'Weekly', time: stats?.service_stats?.weekly_processed || 0 },
              { day: 'Monthly', time: stats?.service_stats?.monthly_processed || 0 },
              { day: 'Total', time: stats?.service_stats?.total_requests_processed || 0 },
            ]}
          />
        </Box>
      </Box>
    </>
  )
}

export default Dashboard