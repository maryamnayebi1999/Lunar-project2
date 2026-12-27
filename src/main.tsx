import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { Boundary } from './ui'
import '@fontsource/vazirmatn/400.css'
import '@fontsource/vazirmatn/700.css'
import { initStore } from './store'
import { initCloudSync } from './cloudSync'
import { installTouchFx } from './fx'
installTouchFx()
import './styles.css'
initStore()
  .catch(() => {})
  .finally(() => {
    createRoot(document.getElementById('root')!).render(
      <Boundary name="root">
        <App />
      </Boundary>
    )
    initCloudSync()
  })
if('serviceWorker' in navigator){window.addEventListener('load',()=>{navigator.serviceWorker.register('./sw.js').catch(()=>{})})}
