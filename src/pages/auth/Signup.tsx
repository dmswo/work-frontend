import { useState, type SubmitEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import './Signup.css'

const USER_ID_REGEX = /^[a-zA-Z0-9]{4,16}$/
const PASSWORD_REGEX = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]{8,20}$/
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_REGEX = /^01[0-9]{8,9}$/

function Signup() {
  const navigate = useNavigate()
  const [userId, setUserId] = useState('')
  const [password, setPassword] = useState('')
  const [passwordCheck, setPasswordCheck] = useState('')
  const [nickname, setNickname] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [formError, setFormError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const userIdValid = USER_ID_REGEX.test(userId)
  const passwordValid = PASSWORD_REGEX.test(password)
  const passwordCheckValid = passwordCheck.length > 0 && password === passwordCheck
  const emailValid = EMAIL_REGEX.test(email)
  const phoneValid = PHONE_REGEX.test(phone)

  const isValid = userIdValid && passwordValid && passwordCheckValid && emailValid && phoneValid

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()

    if (!isValid) {
      return
    }
    setFormError('')
    setIsSubmitting(true)

    try {
      const res = await fetch('http://localhost:8080/user/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          password,
          passwordCheck,
          nickname,
          email,
          phone,
          address,
          userRole: 'ROLE_USER',
        }),
      })

      const result = await res.json()

      if (!res.ok || result.code !== 'OK') {
        throw new Error(result.message ?? '회원가입에 실패했습니다.')
      }

      navigate('/')
    } catch (err) {
      setFormError(err instanceof Error ? err.message : '회원가입에 실패했습니다.')
    } finally {
      setIsSubmitting(false)
    }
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
          <p className={`signup-hint ${userIdValid ? 'valid' : 'invalid'}`}>
            {userIdValid ? '사용 가능한 아이디입니다.' : '아이디는 영문, 숫자 조합 4~16자로 입력해주세요.'}
          </p>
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
          <p className={`signup-hint ${passwordValid ? 'valid' : 'invalid'}`}>
            {passwordValid ? '사용 가능한 비밀번호입니다.' : '비밀번호는 영문, 숫자를 포함해 8~20자로 입력해주세요.'}
          </p>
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
          <p className={`signup-hint ${passwordCheckValid ? 'valid' : 'invalid'}`}>
            {passwordCheckValid ? '비밀번호가 일치합니다.' : '비밀번호가 일치하지 않습니다.'}
          </p>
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
          <p className={`signup-hint ${emailValid ? 'valid' : 'invalid'}`}>
            {emailValid ? '사용 가능한 이메일입니다.' : '올바른 이메일 형식이 아닙니다.'}
          </p>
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
          <p className={`signup-hint ${phoneValid ? 'valid' : 'invalid'}`}>
            {phoneValid ? '사용 가능한 전화번호입니다.' : '전화번호는 숫자만 입력해주세요. (예: 01012345678)'}
          </p>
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

        {formError && <p className="signup-error">{formError}</p>}

        <button type="submit" className="signup-button" disabled={isSubmitting}>
          {isSubmitting ? '가입 중...' : '회원가입'}
        </button>

        <div className="signup-links">
          <span>이미 계정이 있으신가요?</span>
          <Link to="/auth/login">로그인</Link>
        </div>
      </form>
    </div>
  )
}

export default Signup
