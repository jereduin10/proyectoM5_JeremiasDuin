import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { uploadProductImage } from './uploadService'

vi.mock('../../../shared/services/firebase', () => ({
  auth: { currentUser: { getIdToken: vi.fn().mockResolvedValue('fake-token') } },
}))

const file = new File(['img'], 'foto.png', { type: 'image/png' })

describe('uploadProductImage', () => {
  const fetchMock = vi.fn()

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock)
  })
  afterEach(() => {
    fetchMock.mockReset()
    vi.unstubAllGlobals()
  })

  it('requests a presigned URL, uploads to S3 and returns the public URL', async () => {
    fetchMock
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ uploadUrl: 'https://s3.fake/upload', publicUrl: 'https://s3.fake/img.png' }),
      })
      .mockResolvedValueOnce({ ok: true })

    const url = await uploadProductImage(file)

    expect(url).toBe('https://s3.fake/img.png')
    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      '/api/upload-url',
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: 'Bearer fake-token' }),
      }),
    )
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      'https://s3.fake/upload',
      expect.objectContaining({ method: 'PUT', body: file }),
    )
  })

  it('throws when the function rejects the request', async () => {
    fetchMock.mockResolvedValueOnce({ ok: false })
    await expect(uploadProductImage(file)).rejects.toThrow('Could not get upload URL')
  })

  it('throws when the S3 upload fails', async () => {
    fetchMock
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ uploadUrl: 'https://s3.fake/upload', publicUrl: 'https://s3.fake/img.png' }),
      })
      .mockResolvedValueOnce({ ok: false })
    await expect(uploadProductImage(file)).rejects.toThrow('Upload failed')
  })
})