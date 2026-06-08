import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

// Custom APIs for renderer
const api = {
  getItems: () => ipcRenderer.invoke('get-items'),
  addItem: (item) => ipcRenderer.invoke('add-item', item),
  saveOrder: (payload) => ipcRenderer.invoke('save-order', payload),
  getRecentOrders: () => ipcRenderer.invoke('get-recent-orders'),
  updateOrderStatus: (id, status) => ipcRenderer.invoke('update-order-status', id, status),
  printReceipt: () => ipcRenderer.invoke('print-receipt')
}

// Use `contextBridge` to expose APIs securely to React.
if (process.contextIsolated) {
  try {
    // Exposes standard electron stuff to window.electron
    contextBridge.exposeInMainWorld('electron', electronAPI)
    // Exposes our custom database functions to window.api
    contextBridge.exposeInMainWorld('api', api) 
  } catch (error) {
    console.error("Context bridge failed:", error)
  }
} else {
  window.electron = electronAPI
  window.api = api
}