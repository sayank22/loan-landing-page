"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle,
  Clock,
  FileText,
  ShieldCheck,
  Zap,
} from "lucide-react";

const DEFAULT_APPLICATION_URL = "https://loaninneed.in/signup";
const REDIRECT_SECONDS = 10;

// Only follow redirect links that point to our own site; anything else falls
// back to the default signup page so the auto-redirect can't be abused.
function getSafeApplicationUrl(redirectUrl: string | null) {
  if (!redirectUrl) return DEFAULT_APPLICATION_URL;
  try {
    const url = new URL(redirectUrl);
    const host = url.hostname.toLowerCase();
    const isOurSite = host === "loaninneed.in" || host.endsWith(".loaninneed.in");
    if (url.protocol === "https:" && isOurSite) return url.toString();
  } catch {
    // invalid URL – use default
  }
  return DEFAULT_APPLICATION_URL;
}

const steps = [
  { icon: CheckCircle, title: "Request received", done: true },
  { icon: FileText, title: "Complete application", done: false },
  { icon: BadgeCheck, title: "Quick approval", done: false },
];

function ThankYouContent() {
  const searchParams = useSearchParams();
  const applicationUrl = getSafeApplicationUrl(searchParams.get("redirectUrl"));
  const [secondsLeft, setSecondsLeft] = useState(REDIRECT_SECONDS);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (secondsLeft === 0) {
      window.location.href = applicationUrl;
    }
  }, [secondsLeft, applicationUrl]);

  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const progress = secondsLeft / REDIRECT_SECONDS;

  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-red-50 via-white to-red-100 flex items-center justify-center px-4 py-4 min-h-[calc(100svh-64px)]">
      {/* Decorative blobs */}
      <div className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-red-200/50 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-rose-300/40 blur-3xl" />

      <div className="relative w-full max-w-lg animate-fadeIn">
        <div className="bg-white/90 backdrop-blur rounded-3xl shadow-2xl shadow-red-200/60 border border-red-100 overflow-hidden">
          {/* Header band */}
          <div className="bg-gradient-to-r from-red-600 to-rose-500 px-6 py-5 flex items-center gap-4 text-white">
            <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-full bg-white shadow">
              <CheckCircle className="h-9 w-9 text-green-500" />
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight leading-none">
                Thank You!
              </h1>
              <p className="mt-1.5 text-red-50 text-sm md:text-base">
                Your loan request has been successfully received.
              </p>
            </div>
          </div>

          <div className="px-6 py-5 text-center">
            {/* Key message */}
            <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 flex items-start gap-3 text-left">
              <Zap className="h-5 w-5 flex-shrink-0 text-amber-500 mt-0.5" />
              <p className="text-gray-800 text-sm md:text-base font-medium leading-snug">
                For faster loan processing, please visit our website and
                complete the loan application form.
              </p>
            </div>

            {/* Steps */}
            <div className="mt-5 grid grid-cols-3 gap-2">
              {steps.map(({ icon: Icon, title, done }, i) => (
                <div key={title} className="flex flex-col items-center">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-full ${
                      done
                        ? "bg-green-500 text-white"
                        : i === 1
                        ? "bg-red-600 text-white ring-4 ring-red-100"
                        : "bg-gray-100 text-gray-400"
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <span
                    className={`mt-2 text-xs font-semibold leading-tight ${
                      i === 1 ? "text-red-600" : done ? "text-green-600" : "text-gray-500"
                    }`}
                  >
                    {title}
                  </span>
                </div>
              ))}
            </div>

            {/* CTA */}
            <a
              href={applicationUrl}
              className="group mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-red-600 to-rose-500 px-6 py-3.5 text-base md:text-lg font-bold text-white shadow-lg shadow-red-300/50 transition-all duration-200 hover:shadow-xl hover:brightness-105 active:scale-[0.98]"
            >
              Complete Your Application
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </a>

            {/* Countdown */}
            <div className="mt-4 flex items-center justify-center gap-3">
              <div className="relative h-12 w-12">
                <svg className="h-12 w-12 -rotate-90" viewBox="0 0 50 50">
                  <circle cx="25" cy="25" r={radius} strokeWidth="4" className="fill-none stroke-red-100" />
                  <circle
                    cx="25"
                    cy="25"
                    r={radius}
                    strokeWidth="4"
                    strokeLinecap="round"
                    className="fill-none stroke-red-600 transition-[stroke-dashoffset] duration-1000 ease-linear"
                    strokeDasharray={circumference}
                    strokeDashoffset={circumference * (1 - progress)}
                  />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center text-base font-bold text-red-600">
                  {secondsLeft}
                </span>
              </div>
              <p className="text-sm text-gray-600">
                Redirecting to{" "}
                <span className="font-semibold text-gray-800">loaninneed.in</span>{" "}
                in {secondsLeft}s…
              </p>
            </div>
          </div>

          {/* Trust strip */}
          <div className="border-t border-gray-100 bg-gray-50 px-5 py-3 grid grid-cols-3 gap-2 text-[11px] md:text-sm text-gray-600">
            <div className="flex items-center justify-center gap-1">
              <ShieldCheck className="h-4 w-4 text-green-600" /> 100% Secure
            </div>
            <div className="flex items-center justify-center gap-1">
              <Clock className="h-4 w-4 text-red-500" /> Quick Process
            </div>
            <div className="flex items-center justify-center gap-1">
              <BadgeCheck className="h-4 w-4 text-blue-600" /> Trusted Partners
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .animate-fadeIn {
          animation: fadeIn 0.8s ease-in-out;
        }
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}

export default function ThankYouPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-red-50 via-white to-red-100 px-4">
          <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md w-full text-center">
            <p className="text-gray-600 text-base">Loading...</p>
          </div>
        </div>
      }
    >
      <ThankYouContent />
    </Suspense>
  );
}
