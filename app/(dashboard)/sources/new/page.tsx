import Link from 'next/link'
import { Header } from '@/components/layout/Header'
import { SourceForm } from '@/components/sources/SourceForm'
import { Card } from '@/components/ui/Card'

export default function NewSourcePage() {
  return (
    <div>
      <Header
        title="Nouvelle source"
        description="Configurez une URL et des mots-clés à surveiller"
      />

      <Link href="/sources/discover" className="block mb-6 max-w-2xl group">
        <Card className="border-dashed border-blue-600/30 bg-blue-600/5 hover:bg-blue-600/10 hover:border-blue-600/50 transition-all duration-200">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-blue-600/10 border border-blue-600/30 flex items-center justify-center shrink-0">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#60a5fa" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
              </svg>
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-[#e5e5e5]">
                Laisser l&apos;IA trouver des sources pour vous
              </p>
              <p className="text-xs text-[#9ca3af] mt-0.5">
                Décrivez votre besoin, recevez 6-10 suggestions de flux RSS et sites pertinents
              </p>
            </div>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" className="group-hover:translate-x-0.5 transition-transform" aria-hidden="true">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </div>
        </Card>
      </Link>

      <SourceForm />
    </div>
  )
}
