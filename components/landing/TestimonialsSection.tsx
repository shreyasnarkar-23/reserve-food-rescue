import React from "react";
import { Quote, Sparkles, Building2, Heart, Award } from "lucide-react";

export function TestimonialsSection() {
  const testimonials = [
    {
      quote:
        "ReServe simplified our banquet surplus management. Instead of wasting 150 untouched meals from corporate dinners, verified shelters receive them within 90 minutes with certified OTP delivery.",
      author: "Rajesh Murthy",
      role: "F&B Executive Director",
      org: "Grand Bengaluru Hotel & Convention",
      icon: Building2,
    },
    {
      quote:
        "The fairness algorithm is a blessing. Previously, donors only visited easily accessible roadside shelters. ReServe ensures our 65 children in East Bengaluru receive consistent, wholesome hot meals.",
      author: "Sister Clara D'Souza",
      role: "Managing Trustee",
      org: "Sneha Deep Children Home",
      icon: Heart,
    },
    {
      quote:
        "As a volunteer rider, the batched 2 km pickup routes make weekend runs seamless. I can pick up from two catering venues and drop at an elder shelter in under 40 minutes, earning verified service hours.",
      author: "Aditya Verma",
      role: "Student & Volunteer Rider",
      org: "Bengaluru Tech Volunteers",
      icon: Award,
    },
  ];

  return (
    <section className="py-20 bg-bg-subtle border-t border-emerald-900/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-1.5 bg-forest-100 text-forest-900 px-3 py-1 rounded-full text-xs font-bold mb-3">
            <Sparkles className="w-3.5 h-3.5 text-emerald-700" />
            Demonstration Case Studies
          </div>
          <h2 className="text-3xl font-extrabold text-forest-950 sm:text-4xl">
            Trusted by Bengaluru&apos;s Community
          </h2>
          <p className="mt-3 text-sm text-ink-secondary">
            Simulated testimonials from pilot community partners representing donors, receivers, and volunteer champions.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((t, idx) => {
            const Icon = t.icon;
            return (
              <div
                key={idx}
                className="bg-white rounded-2xl p-8 border border-emerald-900/10 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <Quote className="w-8 h-8 text-emerald-300 mb-4" />
                  <p className="text-xs sm:text-sm text-ink-primary leading-relaxed italic mb-6">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                </div>
                <div className="flex items-center gap-3 pt-4 border-t border-gray-100">
                  <div className="w-10 h-10 rounded-xl bg-forest-50 text-forest-900 flex items-center justify-center flex-shrink-0">
                    <Icon className="w-5 h-5 text-emerald-700" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-forest-950">{t.author}</h4>
                    <p className="text-[11px] text-ink-secondary">{t.role}</p>
                    <p className="text-[10px] text-emerald-700 font-semibold">{t.org}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-8 text-center">
          <span className="text-[11px] text-ink-muted bg-white border border-gray-200 px-3 py-1 rounded-full inline-block">
            Note: Testimonials above represent simulated partner profiles generated for the academic demonstration.
          </span>
        </div>
      </div>
    </section>
  );
}
