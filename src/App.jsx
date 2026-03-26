import { useState } from 'react'
import './App.css'
import CalculatorPage from './pages/CalculatorPage'
import HistoryPage from './pages/HistoryPage'
import BottomNav from './components/BottomNav'

function App() {
  const [page, setPage] = useState('calc')
  const [recordToLoad, setRecordToLoad] = useState(null)

  const handleLoadRecord = (record) => {
    setRecordToLoad(record)
    setPage('calc')
  }

  const handleRecordLoaded = () => {
    setRecordToLoad(null)
  }

  return (
    <div style={{ background: '#f5f2ed', minHeight: '100vh' }}>
      <div style={{ display: page === 'calc' ? 'block' : 'none' }}>
        <CalculatorPage
          recordToLoad={recordToLoad}
          onRecordLoaded={handleRecordLoaded}
        />
      </div>
      <div style={{ display: page === 'history' ? 'block' : 'none' }}>
        <HistoryPage onLoadRecord={handleLoadRecord} isVisible={page === 'history'} />
      </div>
      <BottomNav activePage={page} onChange={setPage} />
    </div>
  )
}

export default App
