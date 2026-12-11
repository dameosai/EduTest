export default function AuthLayout({ children }) {
  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 sm:p-6 md:p-8 bg-linear-to-b from-[#d5ecfe] via-[#edf6ff] to-[#fcfdff]">
      <div className="w-full max-w-[420px] mx-auto">
        {children}
      </div>
    </div>
  );
}
