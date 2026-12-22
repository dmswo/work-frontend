import { useState, type SubmitEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import './Login.css'

function Login() {
  const navigate = useNavigate()
  const [userId, setUserId] = useState('')
  const [password, setPassword] = useState('')
  const [formError, setFormError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()
    setFormError('')
    setIsSubmitting(true)

    try {
      const res = await fetch('http://localhost:8080/user/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, password }),
      })

      const result = await res.json()

      if (!res.ok || result.code !== 'OK') {
        throw new Error(result.message ?? '아이디 또는 비밀번호가 올바르지 않습니다.')
      }

      const tokenInfo = result.data
      if (tokenInfo?.accessToken) {
        localStorage.setItem('grantType', tokenInfo.grantType)
        localStorage.setItem('accessToken', tokenInfo.accessToken)
        localStorage.setItem('refreshToken', tokenInfo.refreshToken)
      }

      navigate('/main')
    } catch (err) {
      setFormError(err instanceof Error ? err.message : '로그인에 실패했습니다.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="login-wrap">
      <form className="login-card" onSubmit={handleSubmit}>
        <h1 className="login-title">로그인</h1>

        <div className="login-field">
          <label htmlFor="userId">아이디</label>
          <input
            id="userId"
            type="text"
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            placeholder="아이디를 입력하세요"
          />
        </div>

        <div className="login-field">
          <label htmlFor="password">비밀번호</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="비밀번호를 입력하세요"
          />
        </div>

        {formError && <p className="login-error">{formError}</p>}

        <button type="submit" className="login-button" disabled={isSubmitting}>
          {isSubmitting ? '로그인 중...' : '로그인'}
        </button>

        <div className="login-links">
          <a href="#">아이디 찾기</a>
          <span>|</span>
          <a href="#">비밀번호 찾기</a>
          <span>|</span>
          <Link to="/auth/signup">회원가입</Link>
        </div>
      </form>
    </div>
  )
}

export default Login
