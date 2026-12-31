import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { supabase } from '@/services/supabase'

function App() {
  const [status, setStatus] = useState('Not tested')

  const testConnection = async () => {
    setStatus('Connecting...')

    try {
      const { error } = await supabase.auth.getUser()

      if (error && error.name !== 'AuthSessionMissingError') {
        setStatus(error.message)
        return
      }

      setStatus('Client initialized. No login required yet.')
    } catch (error) {
      setStatus(
        error instanceof Error ? error.message : 'Unexpected error'
      )
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4">
      <h1 className="text-3xl font-bold">Project P2P</h1>

      <Button onClick={testConnection}>
        Test Supabase
      </Button>

      <p>{status}</p>
    </main>
  )
}

export default App