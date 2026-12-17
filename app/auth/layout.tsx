export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-5 px-5 pt-12 pb-10 lg:has-data-[slot=introduction]:max-w-6xl">
      <div className="flex flex-col gap-1">
        <h1>하루 세 줄</h1>
        <p className="text-sm text-muted-foreground">
          자기 전에 짧게 남기면, 한 주를 그림으로 돌려드려요.
        </p>
      </div>
      {children}
    </main>
  )
}
