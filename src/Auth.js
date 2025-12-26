import { useState } from "react";
import { auth } from "./firebase";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  sendPasswordResetEmail,
  sendEmailVerification,
  signOut,
  GoogleAuthProvider,
  signInWithPopup,
  fetchSignInMethodsForEmail,
  signInWithCredential,
  EmailAuthProvider,
  linkWithCredential,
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

  // ✅ NEW STATES (added safely)
  const [verificationSent, setVerificationSent] = useState(false);
  const [checkingVerification, setCheckingVerification] = useState(false);
  const googleProvider = new GoogleAuthProvider();

  // 🔹 Email validation
  const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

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
    if (name.length < 3) return setError("Name must be at least 3 characters");
    if (!email.trim()) return setError("Email is required");
    if (!isValidEmail(email)) return setError("Enter a valid email address");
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

      // ✅ SEND VERIFICATION EMAIL
      await sendEmailVerification(userCred.user);

      // ✅ SHOW VERIFICATION UI
      setVerificationSent(true);

      // ✅ LOGOUT UNTIL VERIFIED
      await signOut(auth);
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
    if (!isValidEmail(email)) return setError("Enter a valid email address");
    if (!password) return setError("Password is required");

    try {
      setLoading(true);

      const userCred = await signInWithEmailAndPassword(auth, email, password);

      await userCred.user.reload();

      // 🚫 BLOCK UNVERIFIED USERS
      if (!userCred.user.emailVerified) {
        await signOut(auth);
        setError("Please verify your email before logging in.");
        return;
      }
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
    if (!isValidEmail(email)) return setError("Enter a valid email address");

    try {
      await sendPasswordResetEmail(auth, email);
      setError("Password reset link sent to your email");
    } catch (err) {
      setError(err.message);
    }
  };

  // 🔁 Resend verification
  const resendVerification = async () => {
    try {
      setLoading(true);
      const user = auth.currentUser;
      if (!user) return setError("Please login again");
      await sendEmailVerification(user);
      setError("Verification email resent");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // ⏱ Check verification
  const checkVerification = async () => {
    try {
      setCheckingVerification(true);
      const user = auth.currentUser;
      if (!user) return;

      await user.reload();

      if (user.emailVerified) {
        setVerificationSent(false);
        setIsSignup(false);
        setError("");
      } else {
        setError("Email not verified yet");
      }
    } finally {
      setCheckingVerification(false);
    }
  };

  const loginWithGoogle = async () => {
  try {
    await signInWithPopup(auth, googleProvider);
  } catch (error) {
    if (error.code === "auth/account-exists-with-different-credential") {
      const email = error.customData.email;
      const pendingCred = GoogleAuthProvider.credentialFromError(error);

      const methods = await fetchSignInMethodsForEmail(auth, email);

      if (methods.includes("password")) {
        const password = prompt(
          "This email already exists. Enter your password to merge accounts:"
        );

        const userCred = await signInWithCredential(
          auth,
          EmailAuthProvider.credential(email, password)
        );

        await linkWithCredential(userCred.user, pendingCred);

        alert("Accounts merged successfully ✅");
      }
    } else {
      alert(error.message);
    }
  }
};


  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-6 rounded-lg shadow-md w-80">
        <h2 className="text-2xl font-bold text-center mb-3">
          {isSignup ? "Create Account" : "Login"}
        </h2>

        {/* 📨 VERIFICATION PENDING UI (NEW, minimal) */}
        {verificationSent && (
          <div className="bg-yellow-50 border border-yellow-300 p-3 rounded mb-3 text-sm">
            <p className="font-medium mb-1">📧 Verification email sent</p>
            <div className="flex gap-2">
              <button
                onClick={resendVerification}
                className="text-blue-500 underline"
              >
                Resend
              </button>
              <button
                onClick={checkVerification}
                className="text-green-600 underline"
              >
                {checkingVerification ? "Checking..." : "I have verified"}
              </button>
            </div>
          </div>
        )}

        {/* 🔴 Inline Error Message */}
        {error && (
          <p className="text-red-500 text-sm mb-2 text-center">{error}</p>
        )}

        {isSignup && (
          <input
            type="text"
            placeholder="Full Name"
            className="w-full border p-2 rounded mb-3"
            onChange={(e) => setName(e.target.value)}
          />
        )}

        <input
          type="email"
          placeholder="Email"
          className="w-full border p-2 rounded mb-3"
          onChange={(e) => setEmail(e.target.value)}
        />

        <div className="relative mb-1">
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Password"
            className="w-full border p-2 rounded pr-10"
            onChange={(e) => {
              setPassword(e.target.value);
              setPasswordStrength(checkPasswordStrength(e.target.value));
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

        {isSignup && password && (
          <p className="text-sm mb-2">Password strength: {passwordStrength}</p>
        )}

        <button
          onClick={isSignup ? signup : login}
          disabled={loading}
          className="w-full bg-blue-500 text-white py-2 rounded mb-2"
        >
          {loading ? "Loading..." : isSignup ? "Signup" : "Login"}
        </button>
        <button
          onClick={loginWithGoogle}
          className="w-full mt-4 flex items-center justify-center gap-3 border border-gray-300 bg-white text-gray-700 py-2 rounded-lg shadow-sm hover:bg-gray-50 transition"
        >
          <svg className="w-5 h-5" viewBox="0 0 48 48">
            <path
              fill="#EA4335"
              d="M24 9.5c3.5 0 6.6 1.2 9 3.3l6.7-6.7C35.4 2.3 30 0 24 0 14.6 0 6.5 5.4 2.6 13.3l7.8 6C12.3 13.2 17.7 9.5 24 9.5z"
            />
            <path
              fill="#4285F4"
              d="M46.1 24.5c0-1.6-.1-2.7-.4-3.9H24v7.4h12.7c-.3 2-1.7 5-4.7 7l7.3 5.7c4.3-4 6.8-9.8 6.8-16.2z"
            />
            <path
              fill="#FBBC05"
              d="M10.4 28.6c-.5-1.4-.8-2.9-.8-4.6s.3-3.2.8-4.6l-7.8-6C.9 16.7 0 20.2 0 24s.9 7.3 2.6 10.6l7.8-6z"
            />
            <path
              fill="#34A853"
              d="M24 48c6 0 11.4-2 15.2-5.4l-7.3-5.7c-2 1.4-4.6 2.4-7.9 2.4-6.3 0-11.7-3.7-13.6-9l-7.8 6C6.5 42.6 14.6 48 24 48z"
            />
          </svg>
          <span className="font-medium">Continue with Google</span>
        </button>

        {!isSignup && (
          <button
            onClick={resetPassword}
            className="text-sm text-blue-500 underline block mx-auto"
          >
            Forgot password?
          </button>
        )}

        <p className="text-sm text-center mt-2">
          {isSignup ? "Already have an account?" : "New user?"}{" "}
          <button
            className="text-blue-500 underline"
            onClick={() => {
              setIsSignup(!isSignup);
              setError("");
              setVerificationSent(false);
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
