import { useState, useEffect } from 'react'

function App() {
  const [activeTab, setActiveTab] = useState('order_entry')
  const [menuItems, setMenuItems] = useState([])
  const [cart, setCart] = useState([])
  const [recentOrders, setRecentOrders] = useState([])
  const [editingCartIndex, setEditingCartIndex] = useState(null)

  const [tableNumber, setTableNumber] = useState('Table 12')
  const [isEditingTable, setIsEditingTable] = useState(false)
  const [taxRate, setTaxRate] = useState(8.5) 
  const [serviceCharge, setServiceCharge] = useState(0.00)
  const [isEditingFees, setIsEditingFees] = useState(false)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setMenuItems(await window.api.getItems())
      setRecentOrders(await window.api.getRecentOrders())
    } catch (error) {
      console.error("Failed to load data:", error)
    }
  }

  const handleSeedMenu = async () => {
    await window.api.addItem({ name: 'Wagyu Burger', price: 26.00, category: 'Mains' })
    await window.api.addItem({ name: 'Mushroom Risotto', price: 22.00, category: 'Mains' })
    await window.api.addItem({ name: 'Diet Cola', price: 6.00, category: 'Drinks' })
    loadData()
  }

  const addToCart = (item) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === item.id)
      if (existing) return prev.map((i) => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i)
      return [...prev, { ...item, quantity: 1, note: '' }]
    })
    setEditingCartIndex(null)
  }

  const updateQuantity = (index, delta) => {
    setCart(prev => {
      const newCart = [...prev]
      newCart[index].quantity += delta
      if (newCart[index].quantity <= 0) newCart.splice(index, 1)
      return newCart
    })
  }

  const updateNote = (index, noteText) => {
    setCart(prev => {
      const newCart = [...prev]
      newCart[index].note = noteText
      return newCart
    })
  }

  const cartSubtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const taxAmount = cartSubtotal * (taxRate / 100)
  const total = cartSubtotal + taxAmount + Number(serviceCharge)

  const handleSendToKitchen = async () => {
    if (cart.length === 0) return
    try {
      await window.api.saveOrder({ 
        tableNumber: tableNumber,
        subtotal: cartSubtotal,
        taxRate: taxRate,
        taxAmount: taxAmount,
        serviceCharge: Number(serviceCharge),
        totalAmount: total, 
        cartItems: cart 
      })
      
      setCart([])
      setTableNumber('Walk-in') 
      setServiceCharge(0)
      setIsEditingFees(false)
      loadData() // Refreshes KDS automatically
    } catch (error) {
      console.error("Checkout failed:", error)
      alert("Error saving order. Check console.")
    }
  }

  // --- NEW: KDS BUTTON LOGIC ---
  const handleUpdateOrderStatus = async (id, newStatus) => {
    try {
      await window.api.updateOrderStatus(id, newStatus)
      loadData() // Refresh the board instantly
    } catch (error) {
      console.error("Failed to update status:", error)
    }
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden text-on-surface bg-[#F5E7B2]">
      
      {/* LEFT SIDEBAR */}
      <nav className="flex-shrink-0 w-[320px] bg-surface-container-lowest shadow-sm border-r border-outline-variant flex flex-col h-full py-base z-50">
        <div className="px-6 py-4 border-b border-outline-variant mb-4">
          <h1 className="text-headline-lg font-headline-lg font-bold text-primary">The Red Grill</h1>
          <p className="text-body-md font-body-md text-on-surface-variant">Terminal 01</p>
        </div>
        <div className="flex-1 px-4 space-y-2">
          {['order_entry', 'kds', 'payment', 'dashboard'].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} className={`w-full flex items-center gap-4 px-6 py-4 rounded-lg transition-all capitalize ${activeTab === tab ? 'bg-primary-container text-on-primary-container font-bold shadow-md' : 'text-on-surface-variant hover:bg-surface-container-high'}`}>
              <span className="material-symbols-outlined" style={{ fontVariationSettings: activeTab === tab ? "'FILL' 1" : "'FILL' 0" }}>
                {tab === 'order_entry' ? 'restaurant_menu' : tab === 'kds' ? 'skillet' : tab === 'payment' ? 'payments' : 'dashboard'}
              </span>
              <span className="text-headline-md font-headline-md">{tab.replace('_', ' ')}</span>
            </button>
          ))}
        </div>
      </nav>

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 flex overflow-hidden">

        {/* --- ORDER ENTRY SCREEN --- */}
        {activeTab === 'order_entry' && (
          <>
            <div className="flex-1 flex flex-col h-full overflow-hidden relative border-r border-outline-variant">
              <header className="bg-surface-container-low border-b border-outline-variant h-[64px] flex justify-between items-center px-gutter flex-shrink-0">
                <div className="text-headline-md font-headline-md font-black tracking-tighter text-primary">HEARTH POS</div>
              </header>
              <main className="flex-1 overflow-y-auto p-margin-page">
                {menuItems.length === 0 && <button onClick={handleSeedMenu} className="mb-8 p-4 bg-primary text-on-primary rounded-lg font-bold">Seed Hearth Menu Items</button>}
                <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {menuItems.map(item => (
                    <button key={item.id} onClick={() => addToCart(item)} className="bg-surface-container-lowest rounded-xl p-4 flex flex-col justify-between h-40 border border-[#E0A75E] shadow-sm hover:shadow-md transition-all hover:-translate-y-1 text-left">
                      <div className="flex justify-between items-start w-full">
                        <span className="text-headline-md font-headline-md text-on-surface pr-2">{item.name}</span>
                        <span className="text-mono-data font-mono-data text-primary-container bg-surface-container px-2 py-1 rounded">${item.price.toFixed(2)}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </main>
            </div>

            {/* CART SIDEBAR */}
            <aside className="w-[320px] bg-surface-container-lowest flex flex-col z-40 flex-shrink-0">
              <div className="p-4 border-b border-outline-variant bg-surface-bright flex justify-between items-center group">
                <div>
                  {isEditingTable ? (
                    <input type="text" value={tableNumber} onChange={(e) => setTableNumber(e.target.value)} onBlur={() => setIsEditingTable(false)} autoFocus className="text-table-number font-table-number text-on-surface bg-surface-variant border-2 border-primary outline-none px-2 py-1 rounded w-32"/>
                  ) : (
                    <div onClick={() => setIsEditingTable(true)} className="text-table-number font-table-number text-on-surface cursor-pointer hover:bg-surface-variant px-2 -ml-2 rounded flex items-center gap-1">
                      {tableNumber} <span className="material-symbols-outlined text-[16px] opacity-0 group-hover:opacity-100">edit</span>
                    </div>
                  )}
                  <div className="text-label-caps font-label-caps text-on-surface-variant mt-1 px-2 -ml-2">Cashier: System</div>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto bg-surface-container-lowest">
                {cart.length === 0 && <div className="p-6 text-center text-on-surface-variant">Cart is empty</div>}
                {cart.map((item, idx) => (
                  <div key={idx} className="p-4 border-b border-surface-container-high hover:bg-surface-variant transition-colors select-none">
                    <div className="flex justify-between items-start cursor-pointer" onClick={() => setEditingCartIndex(editingCartIndex === idx ? null : idx)}>
                      <div className="flex gap-2">
                        <span className="text-body-md font-body-md font-bold text-on-surface w-6">{item.quantity}</span>
                        <div>
                          <div className="text-body-lg font-body-lg font-bold text-on-surface">{item.name}</div>
                          {item.note && (
                            <div className="text-body-md font-body-md text-error mt-1 flex items-center gap-1">
                              <span className="material-symbols-outlined text-[16px]">remove</span> {item.note}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="text-mono-data font-mono-data text-on-surface">${(item.price * item.quantity).toFixed(2)}</div>
                    </div>
                    {editingCartIndex === idx && (
                      <div className="mt-3 pt-3 border-t border-outline-variant flex flex-col gap-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3 bg-surface rounded-lg border border-outline-variant p-1">
                            <button onClick={(e) => { e.stopPropagation(); updateQuantity(idx, -1) }} className="w-8 h-8 flex items-center justify-center rounded hover:bg-surface-variant font-bold">-</button>
                            <span className="font-bold w-4 text-center">{item.quantity}</span>
                            <button onClick={(e) => { e.stopPropagation(); updateQuantity(idx, 1) }} className="w-8 h-8 flex items-center justify-center rounded hover:bg-surface-variant font-bold">+</button>
                          </div>
                          <button onClick={(e) => { e.stopPropagation(); setCart(cart.filter((_, i) => i !== idx)); setEditingCartIndex(null) }} className="text-error text-sm font-bold px-3 py-2 hover:bg-error-container rounded-lg">Remove</button>
                        </div>
                        <input type="text" placeholder="Kitchen note..." value={item.note} onChange={(e) => updateNote(idx, e.target.value)} className="w-full p-2 rounded border border-outline-variant bg-surface-container-lowest text-sm outline-none focus:border-primary" />
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="p-4 bg-surface-bright border-t border-outline-variant shadow-sm">
                <div className="flex justify-between text-body-md font-body-md text-on-surface-variant mb-1">
                  <span>Subtotal</span><span className="font-mono-data">${cartSubtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center text-body-md font-body-md text-on-surface-variant mb-1 group">
                  <div className="flex items-center gap-1 cursor-pointer hover:text-primary" onClick={() => setIsEditingFees(!isEditingFees)}>
                    Tax ({taxRate}%) <span className="material-symbols-outlined text-[14px]">edit</span>
                  </div>
                  <span className="font-mono-data">${taxAmount.toFixed(2)}</span>
                </div>
                {serviceCharge > 0 && (
                  <div className="flex justify-between text-body-md font-body-md text-on-surface-variant mb-1">
                    <span>Service Charge</span><span className="font-mono-data">${Number(serviceCharge).toFixed(2)}</span>
                  </div>
                )}
                {isEditingFees && (
                  <div className="mt-2 mb-3 p-3 bg-surface rounded-lg border border-outline-variant flex flex-col gap-2">
                    <div className="flex justify-between items-center">
                      <label className="text-sm">Tax Rate %</label>
                      <input type="number" value={taxRate} onChange={(e) => setTaxRate(Number(e.target.value))} className="w-20 p-1 rounded border outline-none text-right" />
                    </div>
                    <div className="flex justify-between items-center">
                      <label className="text-sm">Extra Charge $</label>
                      <input type="number" value={serviceCharge} onChange={(e) => setServiceCharge(e.target.value)} className="w-20 p-1 rounded border outline-none text-right" />
                    </div>
                  </div>
                )}
                <div className="flex justify-between items-end border-t border-outline-variant pt-3 mb-4">
                  <span className="text-headline-md font-headline-md font-bold text-on-surface">Total</span>
                  <span className="text-display-price font-display-price text-on-surface">${total.toFixed(2)}</span>
                </div>
                <button onClick={handleSendToKitchen} disabled={cart.length === 0} className={`w-full h-16 text-headline-md font-headline-md font-bold rounded-xl flex items-center justify-center gap-2 transition-all ${cart.length === 0 ? 'bg-surface-variant text-on-surface-variant' : 'bg-primary-container text-on-primary-container shadow-[0_4px_0_#77191d] hover:brightness-110 active:translate-y-1 active:shadow-none'}`}>
                  <span className="material-symbols-outlined text-[28px]">send</span> SEND
                </button>
              </div>
            </aside>
          </>
        )}

        {/* --- KITCHEN DISPLAY SYSTEM (KDS) --- */}
        {activeTab === 'kds' && (
          <div className="flex-1 flex flex-col h-full bg-surface-dim overflow-hidden">
            <header className="flex justify-between items-center w-full px-gutter bg-surface border-b border-outline-variant h-[64px] flex-shrink-0 z-10">
              <div className="flex items-center gap-4">
                <span className="text-headline-md font-headline-md font-black tracking-tighter text-primary">HEARTH KDS</span>
              </div>
            </header>
            <div className="flex-1 overflow-x-auto overflow-y-hidden p-gutter flex gap-gutter items-start">
              
              {recentOrders.length === 0 && (
                <div className="w-full h-full flex items-center justify-center text-headline-md text-on-surface-variant opacity-50">
                  Kitchen is clear.
                </div>
              )}

              {recentOrders.map((order) => {
                const diffMinutes = Math.floor((new Date() - new Date(order.timestamp)) / 60000)
                
                // Change UI color based on status or wait time
                let statusColor = "bg-surface-container text-on-surface"
                if (order.status === 'partial') statusColor = "bg-secondary text-on-secondary"
                else if (diffMinutes > 15) statusColor = "bg-error text-on-error"
                else if (diffMinutes > 10) statusColor = "bg-secondary text-on-secondary"
                
                return (
                  <article key={order.id} className="flex-shrink-0 w-[350px] bg-surface-container-lowest border shadow-sm rounded-lg flex flex-col h-[calc(100vh-120px)]">
                    <header className={`p-4 rounded-t-lg flex justify-between items-start ${statusColor}`}>
                      <div>
                        <h2 className="text-table-number font-table-number m-0">{order.table_number}</h2>
                        <p className="text-label-caps mt-1 opacity-90">Order #{order.id}</p>
                      </div>
                      <div className="text-right">
                        <span className="text-headline-md block">{new Date(order.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                        <span className="text-label-caps opacity-90 uppercase">{order.status === 'partial' ? 'Cooking / Partial' : diffMinutes > 15 ? 'Critical' : diffMinutes > 10 ? 'Warning' : 'New'}</span>
                      </div>
                    </header>
                    <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
                      {order.items && order.items.map((item, idx) => (
                        <div key={idx} className="p-3 bg-surface border-l-4 border-primary rounded shadow-sm">
                          <span className="text-body-lg font-bold">{item.quantity}x {item.name}</span>
                          {item.note && <ul className="list-disc pl-5"><li className="text-error font-bold uppercase">{item.note}</li></ul>}
                        </div>
                      ))}
                    </div>
                    <footer className="p-4 border-t border-outline-variant bg-surface-bright rounded-b-lg flex gap-2">
                      <button onClick={() => handleUpdateOrderStatus(order.id, 'ready')} className="flex-1 h-touch-target-min bg-primary-container text-on-primary-container font-bold rounded shadow-sm hover:brightness-110 active:scale-[0.98] transition-all text-body-md">
                        Mark as Ready
                      </button>
                      {order.status !== 'partial' && (
                        <button onClick={() => handleUpdateOrderStatus(order.id, 'partial')} className="flex-1 h-touch-target-min border-2 border-secondary text-secondary font-bold rounded hover:bg-secondary-container hover:text-on-secondary-container active:scale-[0.98] transition-all text-body-md">
                          Partial
                        </button>
                      )}
                    </footer>
                  </article>
                )
              })}
            </div>
          </div>
        )}

      </div>
    </div>
  )
}

export default App