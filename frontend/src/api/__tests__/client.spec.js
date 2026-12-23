import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { request, TOKEN_KEY, resolveAssetUrl, uploadFile } from '../client';

function mockResponse({ status = 200, body = {} } = {}) {
  return {
    status,
    ok: status >= 200 && status < 300,
    json: vi.fn().mockResolvedValue(body),
  };
}

describe('API client request wrapper', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.stubGlobal('fetch', vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('mengirim GET tanpa token dan unwrap properti data', async () => {
    fetch.mockResolvedValueOnce(mockResponse({ body: { data: [{ id: 1 }] } }));

    const result = await request('/members');

    expect(fetch).toHaveBeenCalledWith(
      expect.stringMatching(/\/members$/),
      expect.objectContaining({
        method: 'GET',
        body: undefined,
        headers: expect.objectContaining({ 'Content-Type': 'application/json' }),
      })
    );
    const [, options] = fetch.mock.calls[0];
    expect(options.headers.Authorization).toBeUndefined();
    expect(result).toEqual([{ id: 1 }]);
  });

  it('menyisipkan Bearer token dari localStorage dan mengirim body JSON', async () => {
    localStorage.setItem(TOKEN_KEY, 'jwt-secret');
    fetch.mockResolvedValueOnce(mockResponse({ status: 201, body: { data: { id: 9 } } }));

    const payload = { owner: 'dito', name: 'Node.js' };
    const result = await request('/skills', { method: 'POST', body: payload });

    const [, options] = fetch.mock.calls[0];
    expect(options.method).toBe('POST');
    expect(options.headers.Authorization).toBe('Bearer jwt-secret');
    expect(options.body).toBe(JSON.stringify(payload));
    expect(result).toEqual({ id: 9 });
  });

  it('mengembalikan null untuk response 204 tanpa membaca JSON', async () => {
    const res = mockResponse({ status: 204 });
    fetch.mockResolvedValueOnce(res);

    const result = await request('/experiences/3', { method: 'DELETE' });

    expect(result).toBeNull();
    expect(res.json).not.toHaveBeenCalled();
  });

  it('melempar Error dengan pesan server dan status saat response gagal', async () => {
    fetch.mockResolvedValueOnce(
      mockResponse({ status: 401, body: { message: 'Token tidak valid' } })
    );

    await expect(request('/dito/projects', { method: 'POST', body: {} })).rejects.toMatchObject({
      message: 'Token tidak valid',
      status: 401,
    });
  });

  it('memakai pesan fallback bila body error bukan JSON', async () => {
    fetch.mockResolvedValueOnce({
      status: 500,
      ok: false,
      json: vi.fn().mockRejectedValue(new Error('invalid json')),
    });

    await expect(request('/projects')).rejects.toMatchObject({
      message: 'Request gagal (500)',
      status: 500,
    });
  });

  it('resolveAssetUrl mengarahkan /uploads ke origin backend dan membiarkan URL lain', () => {
    expect(resolveAssetUrl('/uploads/foto.jpg')).toMatch(/^https?:\/\/.+\/uploads\/foto\.jpg$/);
    expect(resolveAssetUrl('/assets/members/alif.jpg')).toBe('/assets/members/alif.jpg');
    expect(resolveAssetUrl('https://example.com/a.png')).toBe('https://example.com/a.png');
    expect(resolveAssetUrl('')).toBe('');
    expect(resolveAssetUrl(null)).toBe('');
  });

  it('uploadFile mengirim multipart FormData dengan Bearer token tanpa Content-Type JSON', async () => {
    localStorage.setItem(TOKEN_KEY, 'jwt-upload');
    fetch.mockResolvedValueOnce(mockResponse({ status: 201, body: { data: { url: '/uploads/new.jpg' } } }));
    const file = new File(['x'], 'foto.jpg', { type: 'image/jpeg' });

    const result = await uploadFile(file);

    const [url, options] = fetch.mock.calls[0];
    expect(url).toMatch(/\/uploads$/);
    expect(options.method).toBe('POST');
    expect(options.headers.Authorization).toBe('Bearer jwt-upload');
    expect(options.headers['Content-Type']).toBeUndefined();
    expect(options.body).toBeInstanceOf(FormData);
    expect(options.body.get('file')).toBe(file);
    expect(result).toEqual({ url: '/uploads/new.jpg' });
  });

  it('uploadFile melempar error dengan pesan server saat upload gagal', async () => {
    fetch.mockResolvedValueOnce(mockResponse({ status: 400, body: { message: 'Format file harus JPG' } }));
    const file = new File(['x'], 'foto.txt', { type: 'text/plain' });

    await expect(uploadFile(file)).rejects.toMatchObject({
      message: 'Format file harus JPG',
      status: 400,
    });
  });
});
