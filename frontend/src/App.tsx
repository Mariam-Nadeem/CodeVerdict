import './App.css'
import './workspace.css'
import { AppRoutes } from './routes'
import { SessionProvider } from './auth/SessionProvider'

function App() {
  return <SessionProvider><AppRoutes /></SessionProvider>
}

export default App
