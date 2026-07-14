// src/app/(auth)/signup/page.js
"use client";
import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRegisterMutation } from "../../../redux/fetures/auth/authApi";

const GoogleIcon = () => (
  <svg className="h-4 w-4" viewBox="0 0 48 48">
    <path
      fill="#FFC107"
      d="M43.6 20.5H42V20H24v8h11.3C33.6 32.9 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.1 8 3l6-6C34.4 5.1 29.5 3 24 3 12.4 3 3 12.4 3 24s9.4 21 21 21 21-9.4 21-21c0-1.2-.1-2.4-.4-3.5z"
    />
    <path
      fill="#FF3D00"
      d="M6.3 14.7l6.6 4.8C14.7 16 19 13 24 13c3.1 0 5.8 1.1 8 3l6-6C34.4 6.1 29.5 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
    />
    <path
      fill="#4CAF50"
      d="M24 44c5.4 0 10.2-2 13.7-5.2l-6.3-5.4c-1.9 1.4-4.5 2.4-7.4 2.4-5.2 0-9.6-3.3-11.2-8l-6.5 5C9.6 39.6 16.2 44 24 44z"
    />
    <path
      fill="#1976D2"
      d="M43.6 20.5H42V20H24v8h11.3c-.9 2.5-2.5 4.6-4.6 6l6.3 5.4C40.8 36.3 44 30.9 44 24c0-1.2-.1-2.4-.4-3.5z"
    />
  </svg>
);

const Page = () => {
  const router = useRouter();
  const [registerUser, { isLoading }] = useRegisterMutation();

  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    repeatPassword: "",
  });
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState("");

  const togglePassword = () => setShowPassword((prev) => !prev);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (formData.password !== formData.repeatPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (!agreed) {
      setError("Please agree to the terms & conditions.");
      return;
    }

    const nameParts = formData.fullName.trim().split(" ");
    const firstName = nameParts[0] || "";
    const lastName = nameParts.slice(1).join(" ") || firstName;

    try {
      await registerUser({
        firstName,
        lastName,
        email: formData.email,
        password: formData.password,
      }).unwrap();
      router.push("/login");
    } catch (err) {
      setError(err?.data?.message || "Registration failed. Please try again.");
    }
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#eef1f6] flex">
      {/* decorative background blobs */}
      <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-white/60" />
      <div className="pointer-events-none absolute right-0 top-0 h-64 w-64 rounded-bl-[120px] bg-white/50" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-[420px] w-[640px] rounded-tl-[160px] bg-white/70" />

      {/* Left illustration */}
      <div className="relative z-10 hidden flex-1 items-center justify-center md:flex">
        <img
          src="/Images/Auth/registration.png"
          alt="Registration illustration"
          className="w-full max-w-xl px-10"
        />
      </div>

      {/* Right form panel */}
      <div className="relative z-10 flex w-full items-center justify-center py-10 md:w-[480px] lg:w-[520px] md:py-0">
        <div className="w-full max-w-sm rounded-2xl bg-white px-10 py-12 shadow-xl">
          <div className="mb-6 flex justify-center">
            <img
              src="/Images/Auth/logo.png"
              alt="BuddyScript"
              className="h-8"
            />
          </div>

          <p className="text-center text-sm text-gray-500">Get Started Now</p>
          <h2 className="mt-1 text-center text-2xl font-bold text-gray-800">
            Registration
          </h2>

          <button
            type="button"
            className="mt-8 flex w-full items-center justify-center gap-2 rounded-lg border border-gray-200 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
          >
            <GoogleIcon />
            Register with google
          </button>

          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-gray-200" />
            <span className="text-xs text-gray-400">Or</span>
            <div className="h-px flex-1 bg-gray-200" />
          </div>

          {error && (
            <p className="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">
              {error}
            </p>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Not in the reference image, but required by the backend (firstName/lastName) */}
            <div>
              <label
                htmlFor="fullName"
                className="text-sm font-medium text-gray-700"
              >
                Full Name
              </label>
              <input
                id="fullName"
                name="fullName"
                type="text"
                required
                value={formData.fullName}
                onChange={handleChange}
                className="mt-2 w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div>
              <label
                htmlFor="email"
                className="text-sm font-medium text-gray-700"
              >
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                value={formData.email}
                onChange={handleChange}
                className="mt-2 w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="text-sm font-medium text-gray-700"
              >
                Password
              </label>
              <div className="relative mt-2">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
                <button
                  type="button"
                  onClick={togglePassword}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                >
                  {showPassword ? "🙈" : "👁️"}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="repeatPassword"
                className="text-sm font-medium text-gray-700"
              >
                Repeat Password
              </label>
              <input
                id="repeatPassword"
                name="repeatPassword"
                type={showPassword ? "text" : "password"}
                required
                value={formData.repeatPassword}
                onChange={handleChange}
                className="mt-2 w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <label className="flex items-center gap-2 text-sm text-gray-600">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="h-4 w-4 accent-blue-600"
              />
              I agree to terms & conditions
            </label>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
            >
              {isLoading ? "Creating account..." : "Login now"}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-gray-500">
            Dont have an account?{" "}
            <Link href="/login" className="font-medium text-blue-600">
              Create New Account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Page;

// // src/app/(auth)/signup/page.js
// "use client";
// import React, { useState } from "react";
// import Link from "next/link";

// const Page = () => {
//   // State to toggle password visibility
//   const [showPassword, setShowPassword] = useState(false);

//   // Function to toggle password visibility
//   const togglePassword = () => {
//     setShowPassword((prevState) => !prevState);
//   };

//   return (
//     <div className="h-screen bg-gradient-to-b from-[#f9f5ff] to-[#b6a7ca]">
//       <Link href="/">
//         <img
//           className="md:pl-10 pt-10  md:w-60 w-48 mx-auto md:ml-0"
//           src="/Images/Auth/logo2.png"
//           alt=""
//         />
//       </Link>
//       <div className="flex justify-center mt-20">
//         <div className="min-w-80">
//           <h2 className="text-3xl font-medium text-center">Sign Up</h2>
//           <div className="mt-5">
//             <label className="font-semibold" htmlFor="name">
//               Full Name
//             </label>
//             <input
//               placeholder="Enter your name"
//               className="mt-2 w-full p-2 border border-green-400 rounded-md focus:outline-0 ring-0 bg-white"
//               type="text"
//               name="name"
//               id="name"
//             />
//           </div>
//           <div className="mt-5">
//             <label className="font-semibold" htmlFor="email">
//               Email
//             </label>
//             <input
//               placeholder="Enter your email"
//               className="mt-2 w-full p-2 border border-green-400 rounded-md focus:outline-0 ring-0 bg-white"
//               type="email"
//               name="email"
//               id="email"
//             />
//           </div>
//           <div className="mt-5">
//             <label className="font-semibold" htmlFor="password">
//               Password
//             </label>
//             <div className="relative">
//               <input
//                 placeholder="Enter your password"
//                 className="mt-2 w-full p-2 border border-green-400 rounded-md focus:outline-0 ring-0 bg-white"
//                 type={showPassword ? "text" : "password"} // Toggle password visibility
//                 name="password"
//                 id="password"
//               />
//               {/* Show/Hide Password Icon */}
//               <button
//                 type="button"
//                 onClick={togglePassword}
//                 className="absolute cursor-pointer right-3 top-[30px] transform -translate-y-1/2 text-gray-500"
//               >
//                 {!showPassword ? "🙈" : "👁️"}
//               </button>
//             </div>
//           </div>
//           <div className="flex justify-between items-center my-5">
//             <label className="" htmlFor="remember">
//               <input
//                 className=""
//                 type="checkbox"
//                 name="remember"
//                 id="remember"
//               />
//               <span className="ml-2 text-gray-600">
//                 I agree to all terms & conditions.
//               </span>
//             </label>
//           </div>
//           <div className="mt-5">
//             <button className="cursor-pointer w-full p-2 bg-green-400 font-semibold text-white rounded-md">
//               Sign In
//             </button>
//           </div>
//           <p className="text-center mt-5 text-gray-600">
//             Already have an account?{" "}
//             <Link className="text-blue-600" href="/login">
//               Login
//             </Link>
//           </p>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default Page;
