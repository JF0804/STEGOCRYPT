import axios from 'axios';

// In production (Vercel), use VITE_API_URL env variable.
// In local dev, Vite proxy forwards /api → localhost:3001
const baseURL = import.meta.env.VITE_API_URL
  ? import.meta.env.VITE_API_URL
  : '/api';

const api = axios.create({
  baseURL,
  timeout: 120000,
});

export async function encodeRequest(params) {
  const form = new FormData();
  form.append('coverImage',    params.coverImage);
  form.append('payloadType',   params.payloadType);
  form.append('useEncryption', String(params.useEncryption));

  if (params.password)    form.append('password',     params.password);
  if (params.textPayload) form.append('textPayload',  params.textPayload);
  if (params.payloadFile) form.append('payloadFile',  params.payloadFile);

  const response = await api.post('/encode', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: params.onProgress,
  });
  return response.data;
}

export async function decodeRequest(stegoImage, password) {
  const form = new FormData();
  form.append('stegoImage', stegoImage);
  if (password) form.append('password', password);

  const response = await api.post('/decode', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
}

export default api;
