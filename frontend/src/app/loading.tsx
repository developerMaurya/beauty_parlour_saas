export default function Loading() {
  return (
    <div className="min-h-[60vh] bg-[#F8FAFC] py-8">
      <div className="kashi-container space-y-5 animate-pulse">
        <div className="h-36 rounded-3xl bg-[#E5E7EB]/70" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="h-44 rounded-2xl bg-white border border-[#E5E7EB]" />
          <div className="h-44 rounded-2xl bg-white border border-[#E5E7EB]" />
          <div className="h-44 rounded-2xl bg-white border border-[#E5E7EB] hidden lg:block" />
        </div>
      </div>
    </div>
  );
}
