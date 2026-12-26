import { Navigate, Route, Routes } from 'react-router-dom'
import Login from './pages/auth/Login'
import Signup from './pages/auth/Signup'
import Main from './pages/main/Main'
import Upload from './pages/upload/Upload'
import PostDetail from './pages/post/PostDetail'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/auth/login" replace />} />
      <Route path="/auth/login" element={<Login />} />
      <Route path="/auth/signup" element={<Signup />} />
      <Route path="/main" element={<Main />} />
      <Route path="/main/upload" element={<Upload />} />
      <Route path="/main/post/:postId" element={<PostDetail />} />
    </Routes>
  )
}

export default App
