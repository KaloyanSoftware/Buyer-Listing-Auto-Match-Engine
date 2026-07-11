import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import {
  Box,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  Divider,
} from '@mui/material'
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined'
import PeopleOutlinedIcon from '@mui/icons-material/PeopleOutlined'
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined'

const DRAWER_WIDTH = 240

const navItems = [
  { to: '/dashboard', icon: <DashboardOutlinedIcon fontSize="small" />, label: 'Dashboard' },
  { to: '/buyers', icon: <PeopleOutlinedIcon fontSize="small" />, label: 'Buyers' },
  { to: '/listings', icon: <HomeOutlinedIcon fontSize="small" />, label: 'Listings' },
]

export default function AppLayout() {
  const navigate = useNavigate()
  const location = useLocation()

  return (
    <Box sx={{ display: 'flex', height: '100vh' }}>
      <Drawer
        variant="permanent"
        sx={{
          width: DRAWER_WIDTH,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: DRAWER_WIDTH,
            boxSizing: 'border-box',
          },
        }}
      >
        <Box sx={{ px: 3, py: 2.5 }}>
          <Typography variant="subtitle1" fontWeight={700} color="primary">PropMatch</Typography>
          <Typography variant="caption" color="text.secondary">Auto-Match Engine</Typography>
        </Box>
        <Divider />
        <List sx={{ px: 1, pt: 1 }}>
          {navItems.map(item => {
            const active = location.pathname.startsWith(item.to)
            return (
              <ListItemButton
                key={item.to}
                selected={active}
                onClick={() => navigate(item.to)}
                sx={{ borderRadius: 2, mb: 0.5 }}
              >
                <ListItemIcon sx={{ minWidth: 36, color: active ? 'primary.main' : 'text.secondary' }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={item.label}
                  primaryTypographyProps={{ variant: 'body2', fontWeight: active ? 600 : 400 }}
                />
              </ListItemButton>
            )
          })}
        </List>
      </Drawer>

      <Box component="main" sx={{ flexGrow: 1, overflow: 'auto', bgcolor: 'background.default' }}>
        <Outlet />
      </Box>
    </Box>
  )
}
