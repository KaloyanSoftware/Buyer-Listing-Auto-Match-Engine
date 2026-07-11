import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import DashboardPage from '@/pages/DashboardPage'
import BuyersPage from '@/pages/BuyersPage'
import AddBuyerPage from '@/pages/AddBuyerPage'
import AppLayout from '@/components/AppLayout'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AppLayout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="buyers" element={<BuyersPage />} />
          <Route path="buyers/new" element={<AddBuyerPage />} />
          <Route path="listings" element={<div className="p-6 text-muted-foreground">Listings — coming soon</div>} />
        </Route>
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
