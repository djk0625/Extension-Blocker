import React, { useEffect, useState, useCallback, useRef } from 'react';
import { fetchFixed, updateFixed, fetchCustom, addCustom, deleteCustom, uploadFile } from '../api';

const FIXED_ORDER = ['bat', 'cmd', 'com', 'cpl', 'exe', 'scr', 'js'];

function sortFixed(arr){
  return [...arr].sort((a, b) => {
    const idxA = FIXED_ORDER.indexOf(a.ext);
    const idxB = FIXED_ORDER.indexOf(b.ext);
    if(idxA === -1 && idxB === -1) return 0;
    if(idxA === -1) return 1;
    if(idxB === -1) return -1;
    return idxA - idxB;
  });
}

export default function ExtensionManager(){
  const [fixed, setFixed] = useState([]);
  const [custom, setCustom] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [modalMessage, setModalMessage] = useState('');
  const [adding, setAdding] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef(null);
  const fileInputRef = useRef(null);
  const dropRef = useRef(null);

  function showErrorModal(message){
    setModalMessage(message);
    setShowModal(true);
  }

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [fx, cu] = await Promise.all([fetchFixed(), fetchCustom()]);
      setFixed(sortFixed(fx));
      setCustom(cu);
    } catch(e) {
      console.error(e);
      showErrorModal('데이터 로드 실패: ' + e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useEffect(() => {
    if(msg) {
      const timer = setTimeout(() => {
        setMsg('');
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [msg]);

  const handleFile = useCallback(async (file) => {
    setUploading(true);
    try {
      await uploadFile(file);
      setMsg(`파일 업로드 성공: ${file.name}`);
    } catch(e) {
      showErrorModal(e.message || '파일 업로드 실패');
    } finally {
      setUploading(false);
    }
  }, []);

  // 드래그 앤 드롭 핸들러
  useEffect(() => {
    const dropArea = dropRef.current;
    if (!dropArea) return;

    const handleDrag = (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.type === "dragenter" || e.type === "dragover") {
        setDragActive(true);
      } else if (e.type === "dragleave") {
        setDragActive(false);
      }
    };

    const handleDrop = (e) => {
      e.preventDefault();
      e.stopPropagation();
      setDragActive(false);
      
      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        handleFile(e.dataTransfer.files[0]);
      }
    };

    dropArea.addEventListener("dragenter", handleDrag);
    dropArea.addEventListener("dragover", handleDrag);
    dropArea.addEventListener("dragleave", handleDrag);
    dropArea.addEventListener("drop", handleDrop);

    return () => {
      dropArea.removeEventListener("dragenter", handleDrag);
      dropArea.removeEventListener("dragover", handleDrag);
      dropArea.removeEventListener("dragleave", handleDrag);
      dropArea.removeEventListener("drop", handleDrop);
    };
  }, [handleFile]);

  function handleFileSelect(e) {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  }

  async function toggleFixed(ext){
    const item = fixed.find(f => f.ext === ext);
    if(!item) return;
    try {
      const updated = await updateFixed(ext, !item.blocked);
      setFixed(sortFixed(fixed.map(f => f.ext === updated.ext ? updated : f)));
    } catch(e){ showErrorModal('업데이트 실패: '+e.message) }
  }

  function validateInput(raw){
    const txt = raw.trim().toLowerCase();
    if(txt.length === 0) return '값을 입력하세요';
    if(txt.length > 20) return '최대 20자까지 가능합니다';
    if(!/^[a-z0-9._-]+$/.test(txt)) return '허용 문자: 영문소문자, 숫자, ., _, -';
    if(custom.some(c => c.ext === txt)) return '이미 추가된 확장자입니다';
    if(fixed.some(f => f.ext === txt)) return '고정 확장자와 중복됩니다';
    if(custom.length >= 200) return '커스텀 확장자는 최대 200개까지 가능합니다';
    return null;
  }

  async function onAdd(){
    const err = validateInput(input);
    if(err){ 
      showErrorModal(err);
      return; 
    }
    setAdding(true);
    try {
      const created = await addCustom(input.trim());
      setCustom(prev => [...prev, created]);
      setInput('');
      setMsg('추가되었습니다');
      inputRef.current?.focus();
    } catch(e){ 
      showErrorModal('추가 실패: ' + e.message); 
    } finally {
      setAdding(false);
    }
  }

  async function onDelete(id){
    try {
      await deleteCustom(id);
      setCustom(prev => prev.filter(c => c.id !== id));
    } catch(e){ showErrorModal('삭제 실패: ' + e.message); }
  }

  return (
    <div>
      {showModal && (
        <div 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000
          }}
          onClick={() => setShowModal(false)}
        >
          <div 
            style={{
              backgroundColor: 'white',
              padding: '24px',
              borderRadius: '8px',
              maxWidth: '400px',
              width: '90%',
              boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 style={{marginTop: 0, marginBottom: '16px'}}>알림</h3>
            <p style={{marginBottom: '20px'}}>{modalMessage}</p>
            <button 
              onClick={() => setShowModal(false)}
              style={{
                padding: '8px 16px',
                backgroundColor: '#007bff',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              확인
            </button>
          </div>
        </div>
      )}
      {msg && <div style={{marginBottom:10, color:'green'}}>{msg}</div>}
      
      {/* 파일 업로드 섹션 */}
      <section style={{marginBottom:20, padding: '20px', border: '2px dashed #ddd', borderRadius: '8px', backgroundColor: dragActive ? '#f0f8ff' : '#fafafa'}}>
        <h2>파일 업로드</h2>
        <div 
          ref={dropRef}
          style={{
            padding: '40px',
            textAlign: 'center',
            cursor: uploading ? 'not-allowed' : 'pointer',
            opacity: uploading ? 0.6 : 1
          }}
          onClick={() => !uploading && fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            style={{ display: 'none' }}
            onChange={handleFileSelect}
            disabled={uploading}
          />
          {uploading ? (
            <div>
              <div>업로드 중...</div>
            </div>
          ) : (
            <>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>📁</div>
              <div style={{ marginBottom: '8px', fontSize: '16px', fontWeight: 'bold' }}>
                파일을 드래그하거나 클릭하여 업로드
              </div>
              <div style={{ color: '#666', fontSize: '14px' }}>
                차단된 확장자의 파일은 업로드할 수 없습니다
              </div>
            </>
          )}
        </div>
      </section>

      <section style={{marginBottom:20}}>
        <h2>고정 확장자</h2>
        {loading ? <div>로딩...</div> : (
          <div style={{display:'flex', gap:12, flexWrap:'wrap'}}>
            {fixed.map(f => (
              <label key={f.ext} style={{display:'flex', alignItems:'center', gap:6, border:'1px solid #ddd', padding:8, borderRadius:6}}>
                <input type="checkbox" checked={f.blocked} onChange={() => toggleFixed(f.ext)} />
                <span>{f.ext}</span>
              </label>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2>커스텀 확장자 추가</h2>
        <div style={{display:'flex', gap:8, alignItems:'center'}}>
          <input 
            ref={inputRef}
            value={input} 
            onChange={e=>{
              const val = e.target.value;
              if(val.length > 20) {
                showErrorModal('최대 20자까지 입력 가능합니다.');
                setInput(val.slice(0, 20));
              } else {
                // 허용되지 않은 문자 체크
                const filtered = val.split('').filter(c => /^[a-z0-9._-]$/i.test(c)).join('');
                if(filtered !== val) {
                  showErrorModal('허용 문자: 영문소문자, 숫자, ., _, -');
                  setInput(filtered);
                } else {
                  setInput(val);
                }
              }
            }} 
            placeholder="확장자 입력 (예: sh)" 
          />
          <button 
            onClick={onAdd} 
            disabled={adding}
            style={{
              opacity: adding ? 0.6 : 1,
              cursor: adding ? 'not-allowed' : 'pointer'
            }}
          >
            + 추가
          </button>
        </div>
        <div style={{marginTop:12}}>
          <div style={{minHeight:80, border:'1px solid #ccc', padding:10, borderRadius:6}}>
            {custom.length === 0 ? <div style={{color:'#666'}}>추가된 확장자가 없습니다</div> :
              custom.map(c => (
                <span key={c.id} style={{display:'inline-flex', alignItems:'center', gap:6, padding:'6px 8px', border:'1px solid #ddd', borderRadius:14, marginRight:8, marginBottom:8}}>
                  <span>{c.ext}</span>
                  <button onClick={() => onDelete(c.id)} style={{border:'none', background:'none', cursor:'pointer'}}>✕</button>
                </span>
              ))
            }
          </div>
          <div style={{marginTop:8, color:'#555', fontSize:13}}>
            {custom.length}/200
          </div>
        </div>
      </section>
    </div>
  )
}
