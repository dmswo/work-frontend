import { useState, type SubmitEvent } from 'react'
import { Link } from 'react-router-dom'
import './Signup.css'

function Signup() {
  const [userId, setUserId] = useState('')
  const [password, setPassword] = useState('')
  const [passwordCheck, setPasswordCheck] = useState('')
  const [nickname, setNickname] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [passwordError, setPasswordError] = useState('')

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()

    if (password !== passwordCheck) {
      setPasswordError('비밀번호가 일치하지 않습니다.')
      return
    }
    setPasswordError('')

    // TODO: 회원가입 API 연동 (POST /user/signup)
    console.log({ userId, password, passwordCheck, nickname, email, phone, address })
  }

  return (
    <div className="signup-wrap">
      <form className="signup-card" onSubmit={handleSubmit}>
        <h1 className="signup-title">회원가입</h1>

        <div className="signup-field">
          <label htmlFor="userId">아이디</label>
          <input
            id="userId"
            type="text"
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            placeholder="아이디를 입력하세요"
            required
          />
        </div>

        <div className="signup-field">
          <label htmlFor="password">비밀번호</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="비밀번호를 입력하세요"
            required
          />
        </div>

        <div className="signup-field">
          <label htmlFor="passwordCheck">비밀번호 확인</label>
          <input
            id="passwordCheck"
            type="password"
            value={passwordCheck}
            onChange={(e) => setPasswordCheck(e.target.value)}
            placeholder="비밀번호를 다시 입력하세요"
            required
          />
          {passwordError && <p className="signup-error">{passwordError}</p>}
        </div>

        <div className="signup-field">
          <label htmlFor="nickname">닉네임</label>
          <input
            id="nickname"
            type="text"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            placeholder="닉네임을 입력하세요"
            required
          />
        </div>

        <div className="signup-field">
          <label htmlFor="email">이메일</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="이메일을 입력하세요"
            required
          />
        </div>

        <div className="signup-field">
          <label htmlFor="phone">전화번호</label>
          <input
            id="phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="전화번호를 입력하세요"
            required
          />
        </div>

        <div className="signup-field">
          <label htmlFor="address">주소</label>
          <input
            id="address"
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="주소를 입력하세요"
            required
          />
        </div>

        <button type="submit" className="signup-button">
          회원가입
        </button>

        <div className="signup-links">
          <span>이미 계정이 있으신가요?</span>
          <Link to="/">로그인</Link>
        </div>
      </form>
    </div>
  )
}

export default Signup
