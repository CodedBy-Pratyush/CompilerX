import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiFetch } from '../helper';
import { toast } from 'react-toastify';
import Logo from '../components/Logo';

const SignUp = () => {

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [pwd, setPwd] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const navigate = useNavigate();

  const submitForm = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      const { data } = await apiFetch("/auth/signUp", {
        method: "POST",
        body: JSON.stringify({ fullName, email, pwd }),
      });
      if (data.success) {
        toast.success(data.msg);
        navigate("/login");
      } else {
        toast.error(data.msg);
      }
    } catch (err) {
      toast.error("Could not reach the server. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass =
    "h-11 w-full rounded-md border border-[#dedede] bg-white px-3 text-sm text-[#17181a] outline-none placeholder:text-[#9a9a9d] focus:border-[#17181a]";

  return (
    <div className="grid min-h-screen bg-[#090a0c] md:grid-cols-2">
      {/* Left: white sign-up panel */}
      <section className="bg-white px-6 py-5 text-[#17181a]">
        <Logo size="text-base" color="text-black" />

        <form
          onSubmit={submitForm}
          className="mx-auto flex min-h-[calc(100vh-88px)] w-full max-w-[420px] flex-col justify-center py-10"
        >
          <h1 className="text-[32px] font-bold tracking-tight">Sign up</h1>
          <p className="mb-8 mt-2 text-sm text-[#777777]">
            Create an account to get started.
          </p>

          <label htmlFor="fullName" className="mb-2 text-sm font-medium">
            Full Name
          </label>
          <input
            id="fullName"
            onChange={(e) => { setFullName(e.target.value) }}
            value={fullName}
            type="text"
            placeholder="Full Name"
            required
            className={inputClass}
          />

          <label htmlFor="email" className="mb-2 mt-5 text-sm font-medium">
            Email
          </label>
          <input
            id="email"
            onChange={(e) => { setEmail(e.target.value) }}
            value={email}
            type="email"
            placeholder="you@example.com"
            required
            className={inputClass}
          />

          <label htmlFor="password" className="mb-2 mt-5 text-sm font-medium">
            Password
          </label>
          <input
            id="password"
            onChange={(e) => { setPwd(e.target.value) }}
            value={pwd}
            type="password"
            placeholder="Password"
            required
            minLength={6}
            className={inputClass}
          />

          <button
            disabled={isSubmitting}
            className="btnNormal btn-dark mt-6 h-11 disabled:opacity-60"
          >
            {isSubmitting ? "Signing up..." : "Sign up"}
          </button>

          <p className="mt-5 text-center text-sm text-[#777777]">
            Already have an account?{" "}
            <Link to="/login" className="font-semibold text-[#17181a]">
              Log in
            </Link>
          </p>
        </form>
      </section>

      {/* Right: black welcome panel */}
      <section className="hidden place-items-center px-8 text-center text-white md:grid">
        <div>
          <span className="inline-block rounded-full border border-[#292a2c] px-3 py-1.5 text-xs text-[#dddddd]">
            CompileX Cloud
          </span>
          <h2 className="mt-6 text-[34px] font-bold tracking-tight">
            Where ideas become code.
          </h2>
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
  )
}

export default SignUp
