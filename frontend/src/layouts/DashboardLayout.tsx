import { Outlet, useNavigate } from 'react-router-dom'
import {
  Paper,
  Toolbar,
  Typography,
  Button,
  Box,
} from '@mui/material'
// Removed FavoriteIcon import - using blood drop emoji instead
import DashboardIcon from '@mui/icons-material/Dashboard'
import PeopleIcon from '@mui/icons-material/People'
import InventoryIcon from '@mui/icons-material/Inventory'
import LogoutIcon from '@mui/icons-material/Logout'
import { useBloodBankStore } from '../store/bloodbank.store'
import { useEffect } from 'react'

const DashboardLayout = () => {
  const navigate = useNavigate()
  const { bloodBank, token, logout } = useBloodBankStore()

  useEffect(() => {
    if (!token) {
      navigate('/')
    }
  }, [token, navigate])

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <>
      <Paper 
        elevation={8} 
        sx={{ 
          borderRadius: 0,
          background: 'linear-gradient(145deg, #ffffff 0%, #f8f9fa 100%)',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.8)',
          borderBottom: '1px solid rgba(0, 0, 0, 0.08)',
          position: 'sticky',
          top: 0,
          zIndex: 1100,
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '1px',
            background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.8), transparent)',
          },
          '&::after': {
            content: '""',
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: '1px',
            background: 'linear-gradient(90deg, transparent, rgba(0, 0, 0, 0.1), transparent)',
          }
        }}
      >
        <Toolbar>
          <Box sx={{ fontSize: '24px', mr: 1 }}>🩸</Box>
          <Typography variant="h6" ml={1} flexGrow={1} color="error.main" fontWeight="bold">
            Blood Dot - {bloodBank?.name}
          </Typography>

          <Button 
            onClick={() => navigate('/app/dashboard')}
            startIcon={<DashboardIcon />}
          >
            Dashboard
          </Button>
          <Button 
            onClick={() => navigate('/app/donors')}
            startIcon={<PeopleIcon />}
          >
            Donors
          </Button>
          <Button 
            onClick={() => navigate('/app/inventory')}
            startIcon={<InventoryIcon />}
          >
            Inventory
          </Button>
          <Button
            color="inherit"
            startIcon={<LogoutIcon />}
            onClick={handleLogout}
          >
            Logout
          </Button>
        </Toolbar>
      </Paper>

      <Box sx={{ 
        p: 3, 
        minHeight: 'calc(100vh - 64px)',
        background: '#ffffff',
        position: 'relative',
        '&::before': {
          content: '"🩸"',
          position: 'fixed',
          fontSize: '300px',
          opacity: 0.05,
          top: '30%',
          left: '20%',
          zIndex: 0,
          pointerEvents: 'none',
        },
        '&::after': {
          content: '"🩸"',
          position: 'fixed',
          fontSize: '200px',
          opacity: 0.03,
          bottom: '10%',
          right: '10%',
          zIndex: 0,
          pointerEvents: 'none',
        }
      }}>
        <Box sx={{ position: 'relative', zIndex: 1 }}>
          <Outlet />
        </Box>
      </Box>
    </>
  )
}

export default DashboardLayout
