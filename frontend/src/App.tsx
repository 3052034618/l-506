import { useRoutes } from 'react-router-dom'
import { App as AntdApp } from 'antd'
import routes from '@/routes'

const App = () => {
  const element = useRoutes(routes)

  return (
    <AntdApp>
      {element}
    </AntdApp>
  )
}

export default App
