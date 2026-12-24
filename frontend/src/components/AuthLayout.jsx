import Logo from "./Logo";

// Shared layout for Login and SignUp: white form panel on the left,
// black welcome panel on the right. Each page passes its title,
// subtitle, submit handler, and its own fields as children
// (children = whatever JSX is written inside <AuthLayout>...</AuthLayout>).
const inputClass =
  "h-11 w-full rounded-md border border-[#dedede] bg-white px-3 text-sm text-[#17181a] outline-none placeholder:text-[#9a9a9d] focus:border-[#17181a]";

// One labelled input, so Login/SignUp do not repeat label + input code.
export function AuthField({ label, id, type, value, onChange, placeholder, minLength, first }) {
  return (
    <>
      <label htmlFor={id} className={`mb-2 text-sm font-medium ${first ? "" : "mt-5"}`}>
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        required
        minLength={minLength}
        className={inputClass}
      />
    </>
  );
}

const AuthLayout = ({ title, subtitle, onSubmit, children }) => (
  <div className="grid min-h-screen bg-[#090a0c] md:grid-cols-2">
    {/* Left: white form panel */}
    <section className="bg-white px-6 py-5 text-[#17181a]">
      <Logo size="text-base" color="text-black" />
      <form
        onSubmit={onSubmit}
        className="mx-auto flex min-h-[calc(100vh-88px)] w-full max-w-[420px] flex-col justify-center py-10"
      >
        <h1 className="text-[32px] font-bold tracking-tight">{title}</h1>
        <p className="mb-8 mt-2 text-sm text-[#777777]">{subtitle}</p>
        {children}
      </form>
    </section>

    {/* Right: black welcome panel */}
    <section className="hidden place-items-center px-8 text-center text-white md:grid">
      <div>
        <span className="inline-block rounded-full border border-[#292a2c] px-3 py-1.5 text-xs text-[#dddddd]">
          CompileX Cloud
        </span>
        <h2 className="mt-6 text-[34px] font-bold tracking-tight">Where ideas become code.</h2>
        <p className="mt-3 text-sm text-[#89898c]">
          A fast, collaborative workspace for modern developers.
        </p>
        <div aria-hidden="true" className="mx-auto mt-10 grid max-w-[420px] grid-cols-8 gap-5 text-[22px]">
          <span>🌐</span><span>📦</span><span>⚙️</span><span>🟦</span>
          <span>🐍</span><span>🚀</span><span>🪶</span><span>🔧</span>
          <span>📄</span><span>🔵</span><span>🛠️</span><span>TS</span>
          <span>∞</span><span>🔴</span><span>🌐</span><span>📁</span>
          <span>🗂️</span><span>🧩</span><span>🔗</span><span>🖌️</span>
        </div>
      </div>
    </section>
  </div>
);

export default AuthLayout;
