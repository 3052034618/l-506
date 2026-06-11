import { Card, Typography } from 'antd'

const { Title, Paragraph } = Typography

const SystemManagement = () => {
  return (
    <Card>
      <Title level={3}>系统管理</Title>
      <Paragraph>
        系统管理模块用于用户管理、角色权限管理、系统配置等功能。
      </Paragraph>
    </Card>
  )
}

export default SystemManagement
