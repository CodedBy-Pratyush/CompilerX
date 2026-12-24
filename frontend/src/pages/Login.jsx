import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { apiFetch } from "../helper";
import { useAuth } from "../context/AuthContext";
import AuthLayout, { AuthField } from "../components/AuthLayout";

const Login = () => {
  const [email, setEmail] = useState("");
  const [pwd, setPwd] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const { refreshUser } = useAuth();

  const submitForm = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      const { data } = await apiFetch("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, pwd }),
      });
      if (data.success) {
        await refreshUser();
        navigate("/");
      } else {
        toast.error(data.msg);
      }
    } catch {
      toast.error("Could not reach the server. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout title="Sign in" subtitle="Sign in to your workspace to continue." onSubmit={submitForm}>
      <AuthField label="Email" id="email" type="email" value={email} onChange={setEmail} placeholder="you@example.com" first />
      <AuthField label="Password" id="password" type="password" value={pwd} onChange={setPwd} placeholder="Password" />

      <button disabled={isSubmitting} className="btnNormal btn-dark mt-6 h-11 disabled:opacity-60">
        {isSubmitting ? "Logging in..." : "Log in"}
      </button>

      <p className="mt-5 text-center text-sm text-[#777777]">
        Don&apos;t have an account?{" "}
        <Link to="/signUp" className="font-semibold text-[#17181a]">Sign up</Link>
      </p>
    </AuthLayout>
  );
};

export default Login;
