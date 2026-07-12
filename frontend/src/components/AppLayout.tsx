import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import {
  Avatar,
  Box,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Tooltip,
  Typography,
} from '@mui/material'
import GridViewOutlinedIcon from '@mui/icons-material/GridViewOutlined'
import ListAltOutlinedIcon from '@mui/icons-material/ListAltOutlined'
import PersonAddOutlinedIcon from '@mui/icons-material/PersonAddOutlined'
import StyleOutlinedIcon from '@mui/icons-material/StyleOutlined'
import BarChartOutlinedIcon from '@mui/icons-material/BarChartOutlined'
import HistoryOutlinedIcon from '@mui/icons-material/HistoryOutlined'
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined'
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined'
import { useAuth } from '@/context/AuthContext'
import styles from './AppLayout.module.scss'

const DRAWER_WIDTH = 260

interface NavItem {
  to: string
  icon: React.ReactNode
  label: string
  badge?: number
  badgeColor?: 'primary' | 'success'
}

const MAIN_NAV: NavItem[] = [
  { to: '/dashboard', icon: <GridViewOutlinedIcon fontSize="small" />, label: 'Dashboard' },
  { to: '/listings', icon: <ListAltOutlinedIcon fontSize="small" />, label: 'Listings' },
  { to: '/buyers', icon: <PersonAddOutlinedIcon fontSize="small" />, label: 'Buyers', badge: 0, badgeColor: 'primary' },
  { to: '/matches', icon: <StyleOutlinedIcon fontSize="small" />, label: 'Matches', badge: 0, badgeColor: 'success' },
]

const REPORT_NAV: NavItem[] = [
  { to: '/analytics', icon: <BarChartOutlinedIcon fontSize="small" />, label: 'Analytics' },
  { to: '/activity', icon: <HistoryOutlinedIcon fontSize="small" />, label: 'Activity' },
]

function NavSection({ items, label }: { items: NavItem[]; label?: string }) {
  const navigate = useNavigate()
  const location = useLocation()

  return (
    <Box sx={{ mb: 1 }}>
      {label && <span className={styles.sectionLabel}>{label}</span>}
      <List disablePadding sx={{ px: 1 }}>
        {items.map(item => {
          const active = location.pathname.startsWith(item.to)
          return (
            <ListItemButton
              key={item.to}
              onClick={() => navigate(item.to)}
              className={`${styles.navItem} ${active ? styles.navItemActive : ''}`}
            >
              <ListItemIcon className={active ? styles.navIconActive : styles.navIcon} sx={{ minWidth: 34 }}>
                {item.icon}
              </ListItemIcon>
              <ListItemText
                disableTypography
                primary={
                  <span className={active ? styles.navLabelActive : styles.navLabel}>
                    {item.label}
                  </span>
                }
              />
              {item.badge !== undefined && item.badge > 0 && (
                <span
                  className={`${styles.navBadge} ${item.badgeColor === 'success' ? styles.navBadgeSuccess : styles.navBadgePrimary}`}
                >
                  {item.badge}
                </span>
              )}
            </ListItemButton>
          )
        })}
      </List>
    </Box>
  )
}

export default function AppLayout() {
  const { user, signOut } = useAuth()

  const initials = user?.fullName
    ? user.fullName.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
    : 'U'

  return (
    <Box sx={{ display: 'flex', height: '100vh' }}>
      <Drawer
        variant="permanent"
        classes={{ paper: styles.drawerPaper }}
        sx={{
          width: DRAWER_WIDTH,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: DRAWER_WIDTH,
            boxSizing: 'border-box',
          },
        }}
      >
        <Box className={styles.logoRow}>
          <Box className={styles.logoMark}>
            <HomeOutlinedIcon sx={{ color: '#fff', fontSize: 18 }} />
          </Box>
          <Box>
            <Typography className={styles.logoText}>PropMatch</Typography>
            <Typography className={styles.logoSubtext}>Agency CRM</Typography>
          </Box>
        </Box>

        <Box className={styles.navScroll}>
          <NavSection items={MAIN_NAV} label="Main" />
          <NavSection items={REPORT_NAV} label="Reports" />
        </Box>

        <Box className={styles.userRow}>
          <Avatar className={styles.userAvatar}>{initials}</Avatar>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography noWrap className={styles.userName}>
              {user?.fullName ?? 'Agent'}
            </Typography>
            <Typography className={styles.userRole}>
              {user?.role ? user.role.charAt(0) + user.role.slice(1).toLowerCase() : ''}
            </Typography>
          </Box>
          <Tooltip title="Sign out">
            <IconButton onClick={signOut} size="small" className={styles.signOutButton}>
              <LogoutOutlinedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      </Drawer>

      <Box component="main" className={styles.mainContent}>
        <Outlet />
      </Box>
    </Box>
  )
}
