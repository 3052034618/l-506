import { Card, Typography } from 'antd'

const { Title, Paragraph } = Typography

const AuditPlan = () => {
  return (
    <Card>
      <Title level={3}>审计计划</Title>
      <Paragraph>
        审计计划模块用于制定和管理年度审计计划、项目计划，分配审计资源和人员。
      </Paragraph>
    </Card>
  )
}

export default AuditPlan
