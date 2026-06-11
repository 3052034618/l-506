import { Card, Typography } from 'antd'

const { Title, Paragraph } = Typography

const ProjectExecution = () => {
  return (
    <Card>
      <Title level={3}>项目执行</Title>
      <Paragraph>
        项目执行模块用于管理审计项目的执行过程，包括工作底稿、审计证据、问题发现等。
      </Paragraph>
    </Card>
  )
}

export default ProjectExecution
