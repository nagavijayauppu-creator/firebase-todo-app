import { useState } from "react";
import { auth } from "./firebase";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  sendPasswordResetEmail,
} from "firebase/auth";

function Auth() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [isSignup, setIsSignup] = useState(false);
  const [error, setError] = useState("");
  const [passwordStrength, setPasswordStrength] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // 🔹 Email validation
  const isValidEmail = (email) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  // 🔹 Password strength checker
  const checkPasswordStrength = (value) => {
    if (value.length < 6) return "Weak";
    if (/[A-Z]/.test(value) && /[0-9]/.test(value)) return "Strong";
    return "Medium";
  };

  // 🔹 Signup
  const signup = async () => {
    setError("");

    if (!name.trim()) return setError("Name is required");
    if (name.length < 3)
      return setError("Name must be at least 3 characters");
    if (!email.trim()) return setError("Email is required");
    if (!isValidEmail(email))
      return setError("Enter a valid email address");
    if (!password) return setError("Password is required");
    if (password.length < 6)
      return setError("Password must be at least 6 characters");

    try {
      setLoading(true);
      const userCred = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );
      await updateProfile(userCred.user, {
        displayName: name,
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Login
  const login = async () => {
    setError("");

    if (!email.trim()) return setError("Email is required");
    if (!isValidEmail(email))
      return setError("Enter a valid email address");
    if (!password) return setError("Password is required");

    try {
      setLoading(true);
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err) {
      if (err.code === "auth/user-not-found") {
        setError("No account found with this email");
      } else if (err.code === "auth/wrong-password") {
        setError("Incorrect password");
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Reset password
  const resetPassword = async () => {
    setError("");

    if (!email.trim()) return setError("Enter your email first");
    if (!isValidEmail(email))
      return setError("Enter a valid email address");

    try {
      await sendPasswordResetEmail(auth, email);
      setError("Password reset link sent to your email");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-6 rounded-lg shadow-md w-80">
        <h2 className="text-2xl font-bold text-center mb-3">
          {isSignup ? "Create Account" : "Login"}
        </h2>

        {/* 🔴 Inline Error Message */}
        {error && (
          <p className="text-red-500 text-sm mb-2 text-center">
            {error}
          </p>
        )}

        {/* 🔹 Name (Signup only) */}
        {isSignup && (
          <input
            type="text"
            placeholder="Full Name"
            className="w-full border p-2 rounded mb-3 focus:outline-none focus:ring-2 focus:ring-blue-400"
            onChange={(e) => setName(e.target.value)}
          />
        )}

        {/* 🔹 Email */}
        <input
          type="email"
          placeholder="Email"
          className="w-full border p-2 rounded mb-3 focus:outline-none focus:ring-2 focus:ring-blue-400"
          onChange={(e) => setEmail(e.target.value)}
        />

        {/* 🔹 Password with Show/Hide */}
        <div className="relative mb-1">
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Password"
            className="w-full border p-2 rounded pr-10 focus:outline-none focus:ring-2 focus:ring-blue-400"
            onChange={(e) => {
              setPassword(e.target.value);
              setPasswordStrength(
                checkPasswordStrength(e.target.value)
              );
            }}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-2 top-2 text-sm text-blue-500"
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>

        {/* 🔹 Password strength (Signup only) */}
        {isSignup && password && (
          <p
            className={`text-sm mb-2 ${
              passwordStrength === "Strong"
                ? "text-green-600"
                : passwordStrength === "Medium"
                ? "text-yellow-600"
                : "text-red-600"
            }`}
          >
            Password strength: {passwordStrength}
          </p>
        )}

        {/* 🔹 Login / Signup Button */}
        <button
          onClick={isSignup ? signup : login}
          disabled={loading}
          className="w-full bg-blue-500 text-white py-2 rounded mb-2 hover:bg-blue-600 disabled:opacity-50 flex items-center justify-center"
        >
          {loading ? (
            <span className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full"></span>
          ) : isSignup ? (
            "Signup"
          ) : (
            "Login"
          )}
        </button>

        {/* 🔹 Forgot password */}
        {!isSignup && (
          <button
            onClick={resetPassword}
            className="text-sm text-blue-500 underline mt-1 block mx-auto"
          >
            Forgot password?
          </button>
        )}

        {/* 🔹 Toggle login/signup */}
        <p className="text-sm text-center mt-2">
          {isSignup ? "Already have an account?" : "New user?"}{" "}
          <button
            className="text-blue-500 underline"
            onClick={() => {
              setIsSignup(!isSignup);
              setError("");
            }}
          >
            {isSignup ? "Login" : "Signup"}
          </button>
        </p>
      </div>
    </div>
  );
}

export default Auth;
