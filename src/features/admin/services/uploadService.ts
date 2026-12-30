import { auth } from '../../../shared/services/firebase'

export async function uploadProductImage(file: File): Promise<string> {
  const token = await auth.currentUser?.getIdToken()
  if (!token) throw new Error('No session')

  const res = await fetch('/api/upload-url', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ contentType: file.type }),
  })
  if (!res.ok) throw new Error('Could not get upload URL')
  const { uploadUrl, publicUrl } = (await res.json()) as { uploadUrl: string; publicUrl: string }

  const put = await fetch(uploadUrl, {
    method: 'PUT',
    headers: { 'Content-Type': file.type },
    body: file,
  })
  if (!put.ok) throw new Error('Upload failed')

  return publicUrl
}