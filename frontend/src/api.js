// 프로덕션에서는 같은 도메인 사용, 개발 환경에서는 localhost 사용
const BASE = import.meta.env.VITE_API_URL || 
  (import.meta.env.PROD ? '/api/extensions' : 'http://localhost:8080/api/extensions');

export async function fetchFixed(){
  const r = await fetch(`${BASE}/fixed`);
  if(!r.ok) throw new Error('failed fetch fixed');
  return r.json();
}

export async function updateFixed(ext, blocked){
  const r = await fetch(`${BASE}/fixed/${encodeURIComponent(ext)}?blocked=${blocked}`, { method: 'PUT' });
  if(!r.ok) throw new Error('failed update fixed');
  return r.json();
}

export async function fetchCustom(){
  const r = await fetch(`${BASE}/custom`);
  if(!r.ok) throw new Error('failed fetch custom');
  return r.json();
}

export async function addCustom(ext){
  const r = await fetch(`${BASE}/custom`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ext })
  });
  if(r.status === 409) {
    throw new Error('duplicate or conflicts with fixed extension');
  }
  if(!r.ok) {
    const text = await r.text();
    throw new Error(text || 'failed add custom');
  }
  return r.json();
}

export async function deleteCustom(id){
  const r = await fetch(`${BASE}/custom/${id}`, { method: 'DELETE' });
  if(!r.ok && r.status !== 204) throw new Error('failed delete custom');
  return;
}

export async function uploadFile(file){
  const formData = new FormData();
  formData.append('file', file);
  
  const r = await fetch(`${BASE}/upload`, {
    method: 'POST',
    body: formData
  });
  
  if(r.status === 403) {
    const data = await r.json();
    throw new Error(data.error || '차단된 확장자입니다');
  }
  
  if(!r.ok) {
    const data = await r.json();
    throw new Error(data.error || '파일 업로드 실패');
  }
  
  return r.json();
}
