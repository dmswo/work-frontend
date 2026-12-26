import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './Main.css'

const NAV_ITEMS = [
  { label: '홈', icon: '🏠' },
  { label: '쇼츠', icon: '⚡' },
  { label: '구독', icon: '📺' },
  { label: '보관함', icon: '🗂️' },
  { label: '시청 기록', icon: '🕒' },
]

interface PostListItem {
  seq: number
  title: string
  content: string
  thumbnailUrl: string
  viewCnt: number
  nickname: string
  authorProfileImageUrl: string
  createdUser: string
  likeCount: number
  liked: boolean
  createdAt: string
  commentCount: number
}

interface PageResponse<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

function Main() {
  const navigate = useNavigate()
  const [posts, setPosts] = useState<PostListItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    const token = localStorage.getItem('accessToken')
    if (!token) {
      navigate('/auth/login')
      return
    }

    const grantType = localStorage.getItem('grantType') ?? 'Bearer'

    const fetchPosts = async () => {
      setIsLoading(true)
      setLoadError('')

      try {
        const res = await fetch('http://localhost:8080/post?size=12&sort=seq,DESC', {
          headers: { Authorization: `${grantType} ${token}` },
        })

        const result = await res.json()

        if (!res.ok || result.code !== 'OK') {
          throw new Error(result.message ?? '게시글을 불러오지 못했습니다.')
        }

        const page: PageResponse<PostListItem> = result.data
        setPosts(page.content)
      } catch (err) {
        setLoadError(err instanceof Error ? err.message : '게시글을 불러오지 못했습니다.')
      } finally {
        setIsLoading(false)
      }
    }

    fetchPosts()
  }, [navigate])

  const handleLogout = () => {
    localStorage.removeItem('grantType')
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
    navigate('/auth/login')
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
          <button
            type="button"
            className="icon-button"
            aria-label="업로드"
            title="업로드"
            onClick={() => navigate('/main/upload')}
          >
            ➕
          </button>
          <button type="button" className="icon-button" aria-label="알림">
            🔔
          </button>
          <button
            type="button"
            className="icon-button"
            aria-label="계정 설정"
            title="계정 설정"
            onClick={() => navigate('/main/account')}
          >
            ⚙️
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
          {isLoading && <p className="main-status">게시글을 불러오는 중...</p>}
          {!isLoading && loadError && <p className="main-status main-status-error">{loadError}</p>}
          {!isLoading && !loadError && posts.length === 0 && (
            <p className="main-status">게시글이 없습니다.</p>
          )}

          {!isLoading && !loadError && posts.length > 0 && (
            <div className="video-grid">
              {posts.map((post) => (
                <article
                  className="video-card"
                  key={post.seq}
                  role="button"
                  tabIndex={0}
                  onClick={() => navigate(`/main/post/${post.seq}`)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') navigate(`/main/post/${post.seq}`)
                  }}
                >
                  {post.thumbnailUrl ? (
                    <img className="video-thumbnail" src={post.thumbnailUrl} alt={post.title} />
                  ) : (
                    <div className="video-thumbnail" />
                  )}
                  <div className="video-info">
                    {post.authorProfileImageUrl ? (
                      <img
                        className="video-channel-avatar"
                        src={post.authorProfileImageUrl}
                        alt={post.nickname}
                      />
                    ) : (
                      <div className="video-channel-avatar" />
                    )}
                    <div className="video-meta">
                      <h3 className="video-title">{post.title}</h3>
                      <p className="video-channel">{post.nickname}</p>
                      <p className="video-stats">
                        조회수 {post.viewCnt} · 좋아요 {post.likeCount} · {post.createdAt}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

export default Main
