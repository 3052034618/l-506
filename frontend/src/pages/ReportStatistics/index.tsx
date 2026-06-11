import { Card, Typography } from 'antd'

const { Title, Paragraph } = Typography

const ReportStatistics = () => {
  return (
    <Card>
      <Title level={3}>报表统计</Title>
      <Paragraph>
        报表统计模块用于生成各种审计报告和统计报表，支持数据可视化展示。
      </Paragraph>
    </Card>
  )
}

export default ReportStatistics
