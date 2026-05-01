import { Header } from '@/components/layout/Header'
import { SourceDiscovery } from '@/components/sources/SourceDiscovery'

export default function DiscoverSourcesPage() {
  return (
    <div>
      <Header
        title="Découvrir des sources"
        description="Laissez l'IA trouver les meilleurs flux et sites pour votre veille"
      />
      <SourceDiscovery />
    </div>
  )
}
