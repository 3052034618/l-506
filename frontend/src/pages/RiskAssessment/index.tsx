import { Card, Typography } from 'antd'

const { Title, Paragraph } = Typography

const RiskAssessment = () => {
  return (
    <Card>
      <Title level={3}>风险评估</Title>
      <Paragraph>
        风险评估模块用于识别、分析和评估企业面临的各种风险，帮助审计人员制定合理的审计计划。
      </Paragraph>
    </Card>
  )
}

export default RiskAssessment
