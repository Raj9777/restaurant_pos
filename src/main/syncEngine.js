import { getUnsyncedOrders, markAsSynced } from './database'

// Replace this with your actual deployed cloud server API URL later
const CLOUD_API_ENDPOINT = 'https://api.yourposdomain.com/v1/sync'

async function syncDataWithCloud() {
  const unsynced = getUnsyncedOrders()
  
  if (unsynced.length === 0) {
    return // Nothing to sync, sleep quietly
  }

  console.log(`[Sync Engine] Found ${unsynced.length} pending orders. Attempting cloud push...`)

  for (const order of unsynced) {
    try {
      // In production, you would use a real network request like:
      /*
      const response = await fetch(CLOUD_API_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          store_id: 'STORE_LOCATION_ABC', // Identifies which outlet this is
          order_data: order
        })
      })
      if (response.ok) markAsSynced(order.id)
      */

      // --- SIMULATION MODE ---
      // Let's simulate a successful network response to see our architecture work
      await new Promise(resolve => setTimeout(resolve, 800)) // Fake network delay
      
      markAsSynced(order.id)
      console.log(`[Sync Engine] Order UUID ${order.uuid} securely synced and reconciled on cloud.`)
      // -----------------------

    } catch (error) {
      console.error(`[Sync Engine] Cloud connection unavailable or rejected payload:`, error.message)
      break // Stop trying the loop if the network drops entirely
    }
  }
}

// Start a persistent loop that runs every 10 seconds
export function startSyncEngine() {
  console.log('[Sync Engine] Background sync worker initialized.')
  setInterval(() => {
    syncDataWithCloud()
  }, 10000) // 10000ms = 10 seconds
}