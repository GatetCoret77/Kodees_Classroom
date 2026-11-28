export default function HomeHeader() {
  return (
    <header className="mx-auto flex max-w-6xl items-center px-6 py-5">
      <a href="/" aria-label="Kodee’s Classroom, inici" className="flex items-center gap-3">
        <span aria-hidden="true" className="grid size-10 place-items-center rounded-xl bg-[#8059e8] font-mono text-sm font-bold text-white">
          &lt;/&gt;
        </span>
        <span className="flex flex-col leading-tight">
          <span className="text-[17px] font-black tracking-tight">Kodee’s</span>
          <span className="text-xs font-bold text-[#665d73]">Classroom</span>
        </span>
      </a>
    </header>
  )
}