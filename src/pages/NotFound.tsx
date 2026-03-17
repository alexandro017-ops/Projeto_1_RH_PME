import { useLocation, Link } from 'react-router-dom'
import { useEffect } from 'react'
import { Button } from '@/components/ui/button'

const NotFound = () => {
  const location = useLocation()

  useEffect(() => {
    console.error('Erro 404: Rota não encontrada:', location.pathname)
  }, [location.pathname])

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4 animate-fade-in">
      <h1 className="text-6xl font-bold text-primary mb-4">404</h1>
      <h2 className="text-2xl font-semibold mb-2">Página não encontrada</h2>
      <p className="text-muted-foreground mb-6 max-w-md">
        A página que você está procurando pode ter sido removida, renomeada ou está temporariamente
        indisponível.
      </p>
      <Button asChild>
        <Link to="/">Voltar para o Dashboard</Link>
      </Button>
    </div>
  )
}

export default NotFound
