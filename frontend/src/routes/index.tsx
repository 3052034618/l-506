import { Navigate, RouteObject } from 'react-router-dom'
import PrivateRoute from '@/components/PrivateRoute'
import MainLayout from '@/layouts/MainLayout'
import Login from '@/pages/Login'
import RiskAssessment from '@/pages/RiskAssessment'
import AuditPlan from '@/pages/AuditPlan'
import ProjectExecution from '@/pages/ProjectExecution'
import RectificationTracking from '@/pages/RectificationTracking'
import ReportStatistics from '@/pages/ReportStatistics'
import SystemManagement from '@/pages/SystemManagement'

const routes: RouteObject[] = [
  {
    path: '/login',
    element: <Login />
  },
  {
    path: '/',
    element: (
      <PrivateRoute>
        <MainLayout />
      </PrivateRoute>
    ),
    children: [
      {
        index: true,
        element: <Navigate to="/risk-assessment" replace />
      },
      {
        path: 'risk-assessment',
        element: <RiskAssessment />
      },
      {
        path: 'audit-plan',
        element: <AuditPlan />
      },
      {
        path: 'project-execution',
        element: <ProjectExecution />
      },
      {
        path: 'rectification-tracking',
        element: <RectificationTracking />
      },
      {
        path: 'report-statistics',
        element: <ReportStatistics />
      },
      {
        path: 'system-management',
        element: <SystemManagement />
      }
    ]
  },
  {
    path: '*',
    element: <Navigate to="/" replace />
  }
]

export default routes
