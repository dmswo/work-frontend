import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import './PostDetail.css'

const API_BASE = 'http://localhost:8080'

interface PostDetailItem {
  seq: number
  title: string
  content: string
  thumbnailUrl: string
  videoUrl: string
  viewCnt: number
  commentCnt: number
}

interface CommentItem {
  commentId: number
  content: string
  nickname: string
  replyCount: number
  createdAt: string
}

interface PageResponse<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

function authHeaders() {
  const grantType = localStorage.getItem('grantType') ?? 'Bearer'
  const token = localStorage.getItem('accessToken')
  return { Authorization: `${grantType} ${token}` }
}

function PostDetail() {
  const { postId } = useParams()
  const navigate = useNavigate()
  const [post, setPost] = useState<PostDetailItem | null>(null)
  const [comments, setComments] = useState<CommentItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [newComment, setNewComment] = useState('')
  const [isPosting, setIsPosting] = useState(false)
  const [commentError, setCommentError] = useState('')

  const fetchComments = useCallback(async () => {
    const res = await fetch(`${API_BASE}/posts/${postId}/comments?size=20&sort=seq,DESC`, {
      headers: authHeaders(),
    })
    const result = await res.json()

    if (!res.ok || result.code !== 'OK') {
      throw new Error(result.message ?? '댓글을 불러오지 못했습니다.')
    }

    const page: PageResponse<CommentItem> = result.data
    setComments(page.content)
  }, [postId])

  useEffect(() => {
    const token = localStorage.getItem('accessToken')
    if (!token) {
      navigate('/auth/login')
      return
    }

    const fetchDetail = async () => {
      setIsLoading(true)
      setLoadError('')

      try {
        const postRes = await fetch(`${API_BASE}/post/${postId}`, { headers: authHeaders() })
        const postResult = await postRes.json()

        if (!postRes.ok || postResult.code !== 'OK') {
          throw new Error(postResult.message ?? '게시글을 불러오지 못했습니다.')
        }

        setPost(postResult.data)
        await fetchComments()
      } catch (err) {
        setLoadError(err instanceof Error ? err.message : '게시글을 불러오지 못했습니다.')
      } finally {
        setIsLoading(false)
      }
    }

    fetchDetail()
  }, [postId, navigate, fetchComments])

  const handleCommentSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setCommentError('')

    if (!newComment.trim()) {
      setCommentError('댓글 내용을 입력해주세요.')
      return
    }

    setIsPosting(true)

    try {
      const res = await fetch(`${API_BASE}/posts/${postId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify({ content: newComment }),
      })

      const result = await res.json()

      if (!res.ok || result.code !== 'OK') {
        throw new Error(result.message ?? '댓글 등록에 실패했습니다.')
      }

      setNewComment('')
      await fetchComments()
      setPost((prev) => (prev ? { ...prev, commentCnt: prev.commentCnt + 1 } : prev))
    } catch (err) {
      setCommentError(err instanceof Error ? err.message : '댓글 등록에 실패했습니다.')
    } finally {
      setIsPosting(false)
    }
  }

  return (
    <div className="post-detail-wrap">
      <button type="button" className="post-detail-back" onClick={() => navigate('/main')}>
        ← 목록으로
      </button>

      {isLoading && <p className="post-detail-status">불러오는 중...</p>}
      {!isLoading && loadError && <p className="post-detail-status post-detail-status-error">{loadError}</p>}

      {!isLoading && !loadError && post && (
        <>
          <video className="post-detail-video" src={post.videoUrl} controls autoPlay />

          <h1 className="post-detail-title">{post.title}</h1>
          <p className="post-detail-stats">조회수 {post.viewCnt} · 댓글 {post.commentCnt}</p>
          <p className="post-detail-content">{post.content}</p>

          <div className="post-detail-comments">
            <h2 className="post-detail-comments-title">댓글 {post.commentCnt}개</h2>

            <form className="comment-form" onSubmit={handleCommentSubmit}>
              <textarea
                className="comment-input"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="댓글을 입력하세요"
                rows={2}
              />
              <button type="submit" className="comment-submit-button" disabled={isPosting}>
                {isPosting ? '등록 중...' : '등록'}
              </button>
            </form>
            {commentError && <p className="comment-form-error">{commentError}</p>}

            {comments.length === 0 && <p className="post-detail-status">댓글이 없습니다.</p>}

            {comments.length > 0 && (
              <ul className="comment-list">
                {comments.map((comment) => (
                  <li className="comment-item" key={comment.commentId}>
                    <div className="comment-avatar" />
                    <div className="comment-body">
                      <div className="comment-meta">
                        <span className="comment-nickname">{comment.nickname}</span>
                        <span className="comment-date">{comment.createdAt}</span>
                      </div>
                      <p className="comment-content">{comment.content}</p>
                      {comment.replyCount > 0 && (
                        <p className="comment-reply-count">답글 {comment.replyCount}개</p>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </div>
  )
}

export default PostDetail
