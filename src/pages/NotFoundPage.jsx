import { Link } from "react-router-dom";
import { ArrowLeft, Search } from "lucide-react";

export default function NotFoundPage() {
  return (
    <div className="min-h-[75vh] w-full bg-[#F8FAFC] flex items-center justify-center px-4 py-20">
      <div className="w-full max-w-lg rounded-lg border border-[#E5E7EB] bg-white p-8 sm:p-10 text-center">
        <p className="font-heading text-xs font-semibold uppercase tracking-widest text-[#6B7280]">
          Error 404
        </p>
        <h1 className="mt-2 font-heading text-3xl sm:text-4xl font-semibold text-[#09090B]">
          Page not found
        </h1>
        <p className="mt-3 text-sm sm:text-base text-[#4B5563] leading-relaxed">
          The page or listing you are looking for does not exist or may have
          been removed.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#09090B] rounded-md hover:bg-[#27272A] transition-colors no-underline"
          >
            <ArrowLeft size={16} strokeWidth={1.75} />
            <span>Go Home</span>
          </Link>
          <Link
            to="/rent"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-[#09090B] bg-white border border-[#D1D5DB] rounded-md hover:bg-[#F3F4F6] transition-colors no-underline"
          >
            <Search size={16} strokeWidth={1.75} />
            <span>Browse Items</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
