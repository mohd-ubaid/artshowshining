import { request } from './http';

function buildQuery(params = {}) {
  const q = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v == null || v === '') return;
    if (typeof v === 'object' && !Array.isArray(v)) {
      q.set(k, JSON.stringify(v));
    } else if (Array.isArray(v)) {
      v.forEach((vv) => q.append(k, String(vv)));
    } else {
      q.set(k, String(v));
    }
  });
  const s = q.toString();
  return s ? `?${s}` : '';
}

export const api = {
  list(resource, params) {
    return request({
      url: `/${resource}${buildQuery(params)}`,
      method: 'GET',
    });
  },

  getById(resource, id) {
    return request({ url: `/${resource}/${id}`, method: 'GET' });
  },

  post(resource, data) {
    return request({ url: `/${resource}`, method: 'POST', data });
  },

  update(resource, id, data) {
    return request({ url: `/${resource}/${id}`, method: 'PUT', data });
  },

  remove(resource, id) {
    return request({ url: `/${resource}/${id}`, method: 'DELETE' });
  },

  save(resource, data) {
    const id = data._id || data.id;
    if (id) return this.update(resource, id, data);
    return this.create(resource, data);
  },

  upload(resource, formData, onProgress) {
    return request({
      url: `/${resource}`,
      method: 'POST',
      data: formData,
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (e) => {
        if (!onProgress || !e.total) return;
        onProgress(Math.round((e.loaded * 100) / e.total));
      },
    });
  },
};
