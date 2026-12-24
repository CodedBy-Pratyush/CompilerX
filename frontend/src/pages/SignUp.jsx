import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { apiFetch } from "../helper";
import AuthLayout, { AuthField } from "../components/AuthLayout";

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
    } catch {
      toast.error("Could not reach the server. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout title="Sign up" subtitle="Create an account to get started." onSubmit={submitForm}>
      <AuthField label="Full Name" id="fullName" type="text" value={fullName} onChange={setFullName} placeholder="Full Name" first />
      <AuthField label="Email" id="email" type="email" value={email} onChange={setEmail} placeholder="you@example.com" />
      <AuthField label="Password" id="password" type="password" value={pwd} onChange={setPwd} placeholder="Password" minLength={6} />

      <button disabled={isSubmitting} className="btnNormal btn-dark mt-6 h-11 disabled:opacity-60">
        {isSubmitting ? "Signing up..." : "Sign up"}
      </button>

      <p className="mt-5 text-center text-sm text-[#777777]">
        Already have an account?{" "}
        <Link to="/login" className="font-semibold text-[#17181a]">Log in</Link>
      </p>
    </AuthLayout>
  );
};

export default SignUp;
