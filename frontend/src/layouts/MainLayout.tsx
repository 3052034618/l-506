import { useState } from 'react'
import { Layout, Menu, Avatar, Dropdown, Badge } from 'antd'
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  UserOutlined,
  BellOutlined,
  LogoutOutlined,
  SettingOutlined,
  RiskOutlined,
  CalendarOutlined,
  ProjectOutlined,
  ToolOutlined,
  BarChartOutlined,
  SettingFilled
} from '@ant-design/icons'
import { useNavigate, useLocation, Outlet } from 'react-router-dom'
import { useAppSelector, useAppDispatch } from '@/store'
import { logout } from '@/store/slices/auth.slice'
import { toggleSidebar } from '@/store/slices/ui.slice'
import type { MenuItem } from '@/types'

const { Header, Sider, Content } = Layout

const MainLayout = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const dispatch = useAppDispatch()
  const { sidebarCollapsed } = useAppSelector(state => state.ui)
  const { user } = useAppSelector(state => state.user)
  const { notifications } = useAppSelector(state => state.notification)

  const menuItems: MenuItem[] = [
    {
      key: '/risk-assessment',
      label: '风险评估',
      icon: <RiskOutlined />
    },
    {
      key: '/audit-plan',
      label: '审计计划',
      icon: <CalendarOutlined />
    },
    {
      key: '/project-execution',
      label: '项目执行',
      icon: <ProjectOutlined />
    },
    {
      key: '/rectification-tracking',
      label: '整改跟踪',
      icon: <ToolOutlined />
    },
    {
      key: '/report-statistics',
      label: '报表统计',
      icon: <BarChartOutlined />
    },
    {
      key: '/system-management',
      label: '系统管理',
      icon: <SettingFilled />
    }
  ]

  const handleMenuClick = ({ key }: { key: string }) => {
    navigate(key)
  }

  const handleLogout = () => {
    dispatch(logout())
    navigate('/login')
  }

  const userMenuItems = [
    {
      key: 'profile',
      label: '个人中心',
      icon: <UserOutlined />
    },
    {
      key: 'settings',
      label: '系统设置',
      icon: <SettingOutlined />
    },
    {
      type: 'divider' as const
    },
    {
      key: 'logout',
      label: '退出登录',
      icon: <LogoutOutlined />,
      onClick: handleLogout
    }
  ]

  const unreadCount = notifications.filter(n => !n.read).length

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider trigger={null} collapsible collapsed={sidebarCollapsed} theme="dark">
        <div style={{ height: 64, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: 18, fontWeight: 'bold' }}>
          {sidebarCollapsed ? 'IAS' : '内部审计系统'}
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={handleMenuClick}
        />
      </Sider>
      <Layout>
        <Header style={{ padding: '0 16px', background: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div onClick={() => dispatch(toggleSidebar())} style={{ cursor: 'pointer', fontSize: 18 }}>
            {sidebarCollapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <Badge count={unreadCount} size="small">
              <BellOutlined style={{ fontSize: 18, cursor: 'pointer' }} />
            </Badge>
            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                <Avatar icon={<UserOutlined />} src={user?.avatar} />
                <span>{user?.name || user?.username}</span>
              </div>
            </Dropdown>
          </div>
        </Header>
        <Content style={{ margin: '16px', padding: 24, background: '#fff', borderRadius: 8 }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  )
}

export default MainLayout
