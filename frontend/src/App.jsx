import React from 'react'
import ExtensionManager from './components/ExtensionManager'

export default function App(){
  return (
    <div style={{padding:20, fontFamily:'Arial, sans-serif'}}>
      <h1>파일 확장자 차단</h1>
      <ExtensionManager />
    </div>
  )
}
