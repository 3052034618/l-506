import { Card, Typography } from 'antd'

const { Title, Paragraph } = Typography

const RectificationTracking = () => {
  return (
    <Card>
      <Title level={3}>整改跟踪</Title>
      <Paragraph>
        整改跟踪模块用于跟踪审计发现问题的整改情况，确保问题得到及时有效的解决。
      </Paragraph>
    </Card>
  )
}

export default RectificationTracking
