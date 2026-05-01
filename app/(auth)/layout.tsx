export const dynamic = 'force-dynamic'

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#0f0f0f] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white tracking-tight">
            Veille<span className="text-blue-500">AI</span>
          </h1>
          <p className="text-sm text-[#9ca3af] mt-2">
            Surveillance web automatique et intelligente
          </p>
        </div>
        {children}
      </div>
    </div>
  )
}
