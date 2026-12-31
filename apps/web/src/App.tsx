import { Button } from '@/components/ui/button'

function App() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4">
      <h1 className="text-4xl font-bold">
        Project Foundation
      </h1>

      <p className="text-muted-foreground">
        Our P2P network starts here.
      </p>

      <Button>Get Started</Button>
    </main>
  )
}

export default App