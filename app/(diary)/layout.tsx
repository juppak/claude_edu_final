import { TabBar } from '@/components/tab-bar'

export default function DiaryLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-5 px-5 pt-8 pb-10">
        {children}
      </main>
      <TabBar />
    </>
  )
}
