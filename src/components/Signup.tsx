import React, { useState } from "react";
import { motion } from "motion/react";
import { Lock, Mail, User, Eye, EyeOff, ArrowRight, ShieldCheck } from "lucide-react";

interface SignupProps {
  onNavigate: (page: "landing" | "login" | "pricing") => void;
  onSuccess: () => void;
}

export default function Signup({ onNavigate, onSuccess }: SignupProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password) {
      setError("Please fill in all input fields.");
      return;
    }
    if (!agreeTerms) {
      setError("You must agree to our Terms and Spatial Privacy standards.");
      return;
    }
    setError("");
    setIsLoading(true);

    // Simulate luxury account setup transition
    setTimeout(() => {
      setIsLoading(false);
      onSuccess();
    }, 1400);
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md space-y-8 bg-white border border-brand-brown/15 p-8 sm:p-10 shadow-sm rounded-3xl"
      >
        {/* Branding & Header */}
        <div className="text-center">
          <span className="font-mono text-[9px] tracking-[0.2em] text-brand-gold uppercase font-bold">
            Create Luxury Account Access
          </span>
          <h2 className="mt-2 font-serif text-3xl font-normal text-brand-heading uppercase tracking-wide">
            Register Key
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-brand-body">
            Begin designing real state spaces with full CAD export licenses.
          </p>
        </div>

        {/* Validation Alert */}
        {error && (
          <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl text-center">
            {error}
          </div>
        )}

        {/* Input Form */}
        <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
          <div className="space-y-4">
            {/* Full Name field */}
            <div>
              <label htmlFor="signup-name" className="block text-[10px] font-mono uppercase tracking-widest text-brand-body mb-2">
                Full Legal Name
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-brand-body/60">
                  <User className="w-4 h-4" />
                </div>
                <input
                  id="signup-name"
                  name="name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="block w-full pl-10 pr-4 py-3 bg-[#FAFAF8] border border-brand-brown/15 rounded-xl text-xs sm:text-sm text-brand-heading focus:ring-1 focus:ring-brand-gold focus:border-brand-gold outline-none transition-all placeholder:text-brand-body/40"
                  placeholder="Alexander Wright"
                />
              </div>
            </div>

            {/* Email field */}
            <div>
              <label htmlFor="signup-email" className="block text-[10px] font-mono uppercase tracking-widest text-brand-body mb-2">
                Work Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-brand-body/60">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  id="signup-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-10 pr-4 py-3 bg-[#FAFAF8] border border-brand-brown/15 rounded-xl text-xs sm:text-sm text-brand-heading focus:ring-1 focus:ring-brand-gold focus:border-brand-gold outline-none transition-all placeholder:text-brand-body/40"
                  placeholder="alex@atelier-studios.com"
                />
              </div>
            </div>

            {/* Password field */}
            <div>
              <label htmlFor="signup-password" className="block text-[10px] font-mono uppercase tracking-widest text-brand-body mb-2">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-brand-body/60">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  id="signup-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-10 pr-10 py-3 bg-[#FAFAF8] border border-brand-brown/15 rounded-xl text-xs sm:text-sm text-brand-heading focus:ring-1 focus:ring-brand-gold focus:border-brand-gold outline-none transition-all placeholder:text-brand-body/40"
                  placeholder="••••••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-brand-body/60 hover:text-brand-heading"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          {/* Privacy & Terms Checkbox */}
          <div className="flex items-start">
            <div className="flex items-center h-5">
              <input
                id="agree-terms"
                name="agree-terms"
                type="checkbox"
                checked={agreeTerms}
                onChange={(e) => setAgreeTerms(e.target.checked)}
                className="h-4 w-4 rounded border-brand-brown/15 text-brand-brown focus:ring-brand-gold bg-[#FAFAF8]"
              />
            </div>
            <div className="ml-2 text-xs">
              <label htmlFor="agree-terms" className="font-medium text-brand-body leading-tight select-none">
                I agree to the{" "}
                <a href="#" onClick={(e) => { e.preventDefault(); alert("Simplifying demo experience: Service terms displayed!"); }} className="text-brand-brown underline hover:text-brand-gold transition-colors">
                  Terms of Service
                </a>{" "}
                and acknowledge the strict spatial encryption standards.
              </label>
            </div>
          </div>

          {/* Action Button */}
          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="group relative w-full flex justify-center items-center gap-2 py-3.5 px-4 bg-brand-brown hover:bg-brand-gold text-white hover:text-brand-brown text-xs font-bold tracking-widest uppercase transition-all duration-300 disabled:opacity-75 disabled:cursor-wait rounded-xl"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Configuring Account...</span>
                </>
              ) : (
                <>
                  <span>Create Account</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </>
              )}
            </button>
          </div>
        </form>

        {/* Bottom Switch Trigger */}
        <div className="text-center pt-4 border-t border-brand-brown/10">
          <p className="text-xs text-brand-body">
            Already registered?{" "}
            <button
              onClick={() => onNavigate("login")}
              className="font-bold text-brand-brown hover:text-brand-gold transition-colors hover:underline"
            >
              Log In
            </button>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
