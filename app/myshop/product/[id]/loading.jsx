import { Skeleton } from "@/components/ui/skeleton"

export default function ProductDetailLoading() {
  return (
    <main className="mx-auto grid w-full max-w-7xl gap-8 px-4 pb-16 pt-8 sm:px-6 md:grid-cols-2 lg:gap-14 lg:px-8 lg:pt-12" role="status" aria-label="Loading">
      <Skeleton className="aspect-square rounded-2xl" />
      <div className="space-y-4">
        <Skeleton className="h-10 w-3/4" />
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-12 w-full" />
      </div>
    </main>
  )
}
