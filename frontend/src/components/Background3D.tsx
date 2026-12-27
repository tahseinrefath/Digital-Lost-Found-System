export function Background3D() {
  return (
    <div
      aria-hidden="true"
      className="bg-3d-stage pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      {/* Ambient radial light sources */}
      <div className="animate-pulse-glow absolute -top-36 left-1/4 h-[30rem] w-[30rem] -translate-x-1/2 rounded-full bg-cyan-500/15 blur-[130px]" />
      <div className="animate-pulse-glow absolute top-1/3 -right-24 h-[28rem] w-[28rem] rounded-full bg-indigo-600/20 blur-[140px]" />
      <div className="animate-pulse-glow absolute -bottom-32 left-1/3 h-[26rem] w-[26rem] rounded-full bg-emerald-500/10 blur-[130px]" />

      {/* 3D Perspective floor grid */}
      <div className="bg-3d-grid" />

      {/* Floating 3D geometric glass prisms */}
      <div className="animate-float-3d absolute top-28 right-[10%] hidden h-36 w-36 rounded-3xl border border-cyan-400/20 bg-gradient-to-br from-cyan-400/10 to-indigo-500/5 shadow-[0_0_50px_rgba(34,211,238,0.12)] backdrop-blur-xs md:block" />
      <div className="animate-float-3d-reverse absolute bottom-28 left-[8%] hidden h-28 w-28 rounded-2xl border border-indigo-400/20 bg-gradient-to-tr from-indigo-500/10 to-purple-500/5 shadow-[0_0_45px_rgba(99,102,241,0.14)] backdrop-blur-xs md:block" />
      <div className="animate-float-3d absolute top-[55%] right-[16%] hidden h-20 w-20 rounded-xl border border-emerald-400/20 bg-gradient-to-br from-emerald-400/10 to-transparent shadow-[0_0_35px_rgba(16,185,129,0.12)] lg:block" />
    </div>
  );
}
