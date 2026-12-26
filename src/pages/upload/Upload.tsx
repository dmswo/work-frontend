import { useState, type ChangeEvent, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import './Upload.css'

const API_BASE = 'http://localhost:8080'

function authHeaders() {
  const grantType = localStorage.getItem('grantType') ?? 'Bearer'
  const token = localStorage.getItem('accessToken')
  return { Authorization: `${grantType} ${token}` }
}

async function uploadFile(file: File, type: 'THUMBNAIL' | 'VIDEO'): Promise<string> {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('type', type)

  const res = await fetch(`${API_BASE}/files`, {
    method: 'POST',
    headers: authHeaders(),
    body: formData,
  })

  const result = await res.json()

  if (!res.ok || result.code !== 'OK') {
    throw new Error(result.message ?? '파일 업로드에 실패했습니다.')
  }

  return result.data.url
}

function Upload() {
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null)
  const [videoFile, setVideoFile] = useState<File | null>(null)
  const [thumbnailPreview, setThumbnailPreview] = useState('')
  const [formError, setFormError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleThumbnailChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null
    setThumbnailFile(file)
    setThumbnailPreview(file ? URL.createObjectURL(file) : '')
  }

  const handleVideoChange = (e: ChangeEvent<HTMLInputElement>) => {
    setVideoFile(e.target.files?.[0] ?? null)
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setFormError('')

    if (!title.trim() || !content.trim() || !thumbnailFile || !videoFile) {
      setFormError('제목, 내용, 썸네일, 영상을 모두 입력해주세요.')
      return
    }

    setIsSubmitting(true)

    try {
      const [thumbnailUrl, videoUrl] = await Promise.all([
        uploadFile(thumbnailFile, 'THUMBNAIL'),
        uploadFile(videoFile, 'VIDEO'),
      ])

      const res = await fetch(`${API_BASE}/post`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify({ title, content, thumbnailUrl, videoUrl }),
      })

      const result = await res.json()

      if (!res.ok || result.code !== 'OK') {
        throw new Error(result.message ?? '게시글 업로드에 실패했습니다.')
      }

      navigate('/main')
    } catch (err) {
      setFormError(err instanceof Error ? err.message : '게시글 업로드에 실패했습니다.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="upload-wrap">
      <form className="upload-card" onSubmit={handleSubmit}>
        <h1 className="upload-title">게시물 업로드</h1>

        <div className="upload-field">
          <label htmlFor="title">제목</label>
          <input
            id="title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="제목을 입력하세요"
          />
        </div>

        <div className="upload-field">
          <label htmlFor="content">내용</label>
          <textarea
            id="content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="내용을 입력하세요"
            rows={5}
          />
        </div>

        <div className="upload-field">
          <label htmlFor="thumbnail">썸네일 이미지</label>
          <input id="thumbnail" type="file" accept="image/*" onChange={handleThumbnailChange} />
          {thumbnailPreview && (
            <img className="upload-thumbnail-preview" src={thumbnailPreview} alt="썸네일 미리보기" />
          )}
        </div>

        <div className="upload-field">
          <label htmlFor="video">영상 파일</label>
          <input id="video" type="file" accept="video/*" onChange={handleVideoChange} />
          {videoFile && <p className="upload-file-name">{videoFile.name}</p>}
        </div>

        {formError && <p className="upload-error">{formError}</p>}

        <div className="upload-actions">
          <button type="button" className="upload-cancel-button" onClick={() => navigate('/main')}>
            취소
          </button>
          <button type="submit" className="upload-submit-button" disabled={isSubmitting}>
            {isSubmitting ? '업로드 중...' : '업로드'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default Upload
