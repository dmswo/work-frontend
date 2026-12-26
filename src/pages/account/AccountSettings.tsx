import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import './AccountSettings.css'

const API_BASE = 'http://localhost:8080'

interface UserInfo {
  userId: string
  nickname: string
  email: string
  phone: string
  address: string
  profileImageUrl: string
}

function authHeaders() {
  const grantType = localStorage.getItem('grantType') ?? 'Bearer'
  const token = localStorage.getItem('accessToken')
  return { Authorization: `${grantType} ${token}` }
}

function AccountSettings() {
  const navigate = useNavigate()
  const profileInputRef = useRef<HTMLInputElement>(null)
  const [userId, setUserId] = useState('')
  const [nickname, setNickname] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [profileImageUrl, setProfileImageUrl] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false)
  const [photoError, setPhotoError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [saveNotice, setSaveNotice] = useState('')

  useEffect(() => {
    const token = localStorage.getItem('accessToken')
    if (!token) {
      navigate('/auth/login')
      return
    }

    const fetchMyInfo = async () => {
      setIsLoading(true)
      setLoadError('')

      try {
        const res = await fetch(`${API_BASE}/user/me`, { headers: authHeaders() })
        const result = await res.json()

        if (!res.ok || result.code !== 'OK') {
          throw new Error(result.message ?? '내 정보를 불러오지 못했습니다.')
        }

        const user: UserInfo = result.data
        setUserId(user.userId)
        setNickname(user.nickname)
        setEmail(user.email)
        setPhone(user.phone)
        setAddress(user.address)
        setProfileImageUrl(user.profileImageUrl ?? '')
      } catch (err) {
        setLoadError(err instanceof Error ? err.message : '내 정보를 불러오지 못했습니다.')
      } finally {
        setIsLoading(false)
      }
    }

    fetchMyInfo()
  }, [navigate])

  const handlePhotoChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    setPhotoError('')
    setIsUploadingPhoto(true)

    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('type', 'PROFILE')

      const res = await fetch(`${API_BASE}/files`, {
        method: 'POST',
        headers: authHeaders(),
        body: formData,
      })

      const result = await res.json()

      if (!res.ok || result.code !== 'OK') {
        throw new Error(result.message ?? '프로필 사진 업로드에 실패했습니다.')
      }

      setProfileImageUrl(result.data.url)
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : '프로필 사진 업로드에 실패했습니다.')
    } finally {
      setIsUploadingPhoto(false)
    }
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSaveNotice('')

    if (!nickname.trim() || !email.trim() || !phone.trim() || !address.trim()) {
      setSaveNotice('닉네임, 이메일, 전화번호, 주소를 모두 입력해주세요.')
      return
    }

    setIsSaving(true)

    try {
      const res = await fetch(`${API_BASE}/user/me`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify({ nickname, email, phone, address, profileImageUrl }),
      })

      const result = await res.json()

      if (!res.ok || result.code !== 'OK') {
        throw new Error(result.message ?? '정보 수정에 실패했습니다.')
      }

      setSaveNotice('저장되었습니다.')
    } catch (err) {
      setSaveNotice(err instanceof Error ? err.message : '정보 수정에 실패했습니다.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="account-wrap">
      <form className="account-card" onSubmit={handleSubmit}>
        <button type="button" className="account-back" onClick={() => navigate('/main')}>
          ← 메인으로
        </button>

        <h1 className="account-title">계정 설정</h1>

        {isLoading && <p className="account-notice">불러오는 중...</p>}
        {!isLoading && loadError && <p className="account-error">{loadError}</p>}

        {!isLoading && !loadError && (
          <>
            <div className="account-avatar-row">
              <button
                type="button"
                className="account-avatar"
                onClick={() => profileInputRef.current?.click()}
                disabled={isUploadingPhoto}
                aria-label="프로필 사진 변경"
                title="프로필 사진 변경"
              >
                {profileImageUrl ? (
                  <img className="account-avatar-image" src={profileImageUrl} alt="프로필 사진" />
                ) : (
                  (nickname ? nickname[0] : 'U')
                )}
              </button>
              <input
                ref={profileInputRef}
                type="file"
                accept="image/*"
                className="account-avatar-input"
                onChange={handlePhotoChange}
              />
            </div>
            {isUploadingPhoto && <p className="account-notice">사진 업로드 중...</p>}
            {photoError && <p className="account-error">{photoError}</p>}

            <div className="account-field">
              <label htmlFor="userId">아이디</label>
              <input id="userId" type="text" value={userId} readOnly disabled />
            </div>

            <div className="account-field">
              <label htmlFor="nickname">닉네임</label>
              <input
                id="nickname"
                type="text"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="닉네임을 입력하세요"
              />
            </div>

            <div className="account-field">
              <label htmlFor="email">이메일</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="이메일을 입력하세요"
              />
            </div>

            <div className="account-field">
              <label htmlFor="phone">전화번호</label>
              <input
                id="phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="전화번호를 입력하세요"
              />
            </div>

            <div className="account-field">
              <label htmlFor="address">주소</label>
              <input
                id="address"
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="주소를 입력하세요"
              />
            </div>

            {saveNotice && <p className="account-notice">{saveNotice}</p>}

            <button type="submit" className="account-save-button" disabled={isSaving}>
              {isSaving ? '저장 중...' : '저장'}
            </button>
          </>
        )}
      </form>
    </div>
  )
}

export default AccountSettings
