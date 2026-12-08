export function AnimatedBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-gradient-to-br from-slate-50 via-emerald-50/30 to-sky-50/50"
    >
      {/* Subtle drifting architectural dot matrix */}
      <div className="animate-grid-drift absolute inset-0 opacity-60" />

      {/* Animated ambient aurora orbs */}
      <div className="animate-aurora-a absolute -left-24 -top-24 h-[460px] w-[460px] rounded-full bg-gradient-to-br from-emerald-300/30 via-teal-200/20 to-transparent blur-3xl" />
      <div className="animate-aurora-b absolute -right-24 top-1/4 h-[520px] w-[520px] rounded-full bg-gradient-to-bl from-sky-300/30 via-indigo-200/20 to-transparent blur-3xl" />
      <div className="animate-aurora-c absolute -bottom-32 left-1/3 h-[440px] w-[440px] rounded-full bg-gradient-to-tr from-emerald-200/35 via-cyan-200/20 to-transparent blur-3xl" />
    </div>
  );
}
