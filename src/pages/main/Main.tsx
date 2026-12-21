import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import './Main.css'

const NAV_ITEMS = [
  { label: '홈', icon: '🏠' },
  { label: '쇼츠', icon: '⚡' },
  { label: '구독', icon: '📺' },
  { label: '보관함', icon: '🗂️' },
  { label: '시청 기록', icon: '🕒' },
]

const VIDEOS = Array.from({ length: 12 }, (_, i) => ({
  id: i + 1,
  title: `샘플 영상 제목 ${i + 1}`,
  channel: `채널 ${((i % 5) + 1)}`,
  views: `조회수 ${(i + 1) * 12}만회`,
  uploadedAt: `${(i % 7) + 1}일 전`,
}))

function Main() {
  const navigate = useNavigate()

  useEffect(() => {
    const token = localStorage.getItem('accessToken')
    if (!token) {
      navigate('/')
    }
  }, [navigate])

  const handleLogout = () => {
    localStorage.removeItem('grantType')
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
    navigate('/')
  }

  return (
    <div className="main-wrap">
      <header className="main-header">
        <div className="main-header-left">
          <button type="button" className="icon-button" aria-label="메뉴">
            ☰
          </button>
          <span className="main-logo">Tube</span>
        </div>

        <div className="main-header-center">
          <input type="text" className="main-search" placeholder="검색" />
          <button type="button" className="icon-button main-search-button" aria-label="검색">
            🔍
          </button>
        </div>

        <div className="main-header-right">
          <button type="button" className="icon-button" aria-label="업로드">
            📤
          </button>
          <button type="button" className="icon-button" aria-label="알림">
            🔔
          </button>
          <button type="button" className="main-avatar" aria-label="로그아웃" title="로그아웃" onClick={handleLogout}>
            U
          </button>
        </div>
      </header>

      <div className="main-body">
        <aside className="main-sidebar">
          {NAV_ITEMS.map((item) => (
            <button type="button" key={item.label} className="main-nav-item">
              <span className="main-nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </aside>

        <main className="main-content">
          <div className="video-grid">
            {VIDEOS.map((video) => (
              <article className="video-card" key={video.id}>
                <div className="video-thumbnail" />
                <div className="video-info">
                  <div className="video-channel-avatar" />
                  <div className="video-meta">
                    <h3 className="video-title">{video.title}</h3>
                    <p className="video-channel">{video.channel}</p>
                    <p className="video-stats">
                      {video.views} · {video.uploadedAt}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </main>
      </div>
    </div>
  )
}

export default Main
