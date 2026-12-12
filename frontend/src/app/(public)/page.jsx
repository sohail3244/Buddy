
"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";

import {
  ArrowRight,
  ArrowUpRight,
  Heart,
  ShieldCheck,
  UsersRound,
  Sparkles,
  Coffee,
  MapPin,
  CalendarDays,
  MessageCircle,
  UserRoundPlus,
  Search,
  CalendarCheck,
  CheckCircle2,
  ChevronDown,
  LockKeyhole,
  Globe,
  Handshake,
  Star,
  Camera,
  Music2,
  Footprints,
  Compass,
  Clock3,
  CircleHelp,
  Mail,
  BadgeCheck,
} from "lucide-react";

// ============================================
// IMAGE URLS
// ============================================

const images = {
  hero:
    "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1200&q=85",

  coffee:
    "https://images.unsplash.com/photo-1521017432531-fbd92d768814?auto=format&fit=crop&w=700&q=80",

  travel:
    "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=700&q=80",

  events:
    "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=700&q=80",

  lifestyle:
    "https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=700&q=80",

  companion:
    "https://images.unsplash.com/photo-1529333166437-7750a6dd5a70?auto=format&fit=crop&w=1000&q=85",
};

// ============================================
// EXPERIENCES
// ============================================

const experiences = [
  {
    title: "Coffee & Conversations",
    description:
      "Enjoy a coffee, share stories and have meaningful conversations.",
    image: images.coffee,
    icon: Coffee,
    color: "bg-orange-50 text-orange-600",
  },
  {
    title: "Explore Your City",
    description:
      "Discover beautiful places and explore your city with good company.",
    image: images.travel,
    icon: Compass,
    color: "bg-blue-50 text-blue-600",
  },
  {
    title: "Events & Outings",
    description:
      "Find someone to accompany you to events, movies and social outings.",
    image: images.events,
    icon: Music2,
    color: "bg-violet-50 text-violet-600",
  },
  {
    title: "Everyday Companionship",
    description:
      "Share a meal, take a walk or simply enjoy spending time together.",
    image: images.lifestyle,
    icon: Heart,
    color: "bg-rose-50 text-rose-600",
  },
];

// ============================================
// HOW IT WORKS
// ============================================

const steps = [
  {
    number: "01",
    icon: UserRoundPlus,
    title: "Create Your Account",
    description:
      "Sign up, complete your profile and get ready to discover new connections.",
    color: "bg-blue-50 text-blue-600",
  },
  {
    number: "02",
    icon: Search,
    title: "Find Your Buddy",
    description:
      "Explore companion profiles, interests and availability to find the right company.",
    color: "bg-violet-50 text-violet-600",
  },
  {
    number: "03",
    icon: CalendarCheck,
    title: "Book & Connect",
    description:
      "Choose your membership, request a booking and enjoy your planned experience.",
    color: "bg-pink-50 text-pink-600",
  },
];

// ============================================
// PLATFORM BENEFITS
// ============================================

const benefits = [
  {
    icon: UsersRound,
    title: "Meaningful Connections",
    description:
      "Discover people with shared interests and enjoy genuine social experiences.",
    color: "bg-blue-50 text-blue-600",
  },
  {
    icon: ShieldCheck,
    title: "Respect Comes First",
    description:
      "A platform built around respectful, consensual and non-sexual companionship.",
    color: "bg-emerald-50 text-emerald-600",
  },
  {
    icon: CalendarDays,
    title: "Flexible Bookings",
    description:
      "Choose available dates and plan experiences around your schedule.",
    color: "bg-violet-50 text-violet-600",
  },
  {
    icon: MessageCircle,
    title: "Stay Connected",
    description:
      "Communicate through supported calling features for eligible bookings.",
    color: "bg-pink-50 text-pink-600",
  },
  {
    icon: LockKeyhole,
    title: "Account Privacy",
    description:
      "Account verification and controlled access help protect your experience.",
    color: "bg-amber-50 text-amber-600",
  },
  {
    icon: Globe,
    title: "Discover New Experiences",
    description:
      "From everyday conversations to exploring new places, find company for your plans.",
    color: "bg-cyan-50 text-cyan-600",
  },
];

// ============================================
// FAQ DATA
// ============================================

const faqs = [
  {
    question: "What is BuddyGFBF?",
    answer:
      "BuddyGFBF is a social companionship platform for adults aged 18 and above. It helps people discover companions for conversations, outings, events and other respectful social experiences.",
  },
  {
    question: "Is Buddy a dating website?",
    answer:
      "Buddy is designed for social companionship, not guaranteed romantic relationships or sexual services. All interactions must be respectful, consensual and non-sexual.",
  },
  {
    question: "How can I book a companion?",
    answer:
      "Create an account, explore available companion profiles, purchase an eligible membership and submit a booking request for your preferred date and time.",
  },
  {
    question: "Do I need a subscription?",
    answer:
      "An active eligible subscription is required to create companion bookings. You can view available membership plans after signing in. Companion booking charges are separate.",
  },
  {
    question: "Can I use a coupon code?",
    answer:
      "Yes. If you have an eligible coupon, you can apply it to a supported membership plan before completing your subscription payment.",
  },
  {
    question: "Can I become a companion?",
    answer:
      "Yes. Eligible adults can register, obtain the required membership, complete a companion profile and submit it for review. Approval is required before your profile becomes publicly available.",
  },
  {
    question: "Is there an age requirement?",
    answer:
      "Yes. You must be at least 18 years old to register and use the Buddy companionship platform.",
  },
  {
    question: "How can I stay safe during a meetup?",
    answer:
      "Meet in public places, inform someone you trust about your plans, respect personal boundaries and avoid sharing sensitive personal or financial information.",
  },
];

// ============================================
// MAIN PUBLIC PAGE
// ============================================

export default function HomePage() {
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <main className="w-full overflow-x-clip bg-white text-slate-900">

      {/* =====================================
          HERO SECTION
      ===================================== */}

      <section
        id="home"
        className="relative scroll-mt-24 overflow-hidden bg-linear-to-br from-blue-50/70 via-white to-violet-50"
      >

        {/* BACKGROUND DECORATION */}

        <div className="pointer-events-none absolute -left-40 top-0 h-96 w-96 rounded-full bg-blue-200/30 blur-[100px]" />

        <div className="pointer-events-none absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-pink-200/40 blur-[100px]" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-20 lg:min-h-162.5 lg:grid-cols-2 lg:gap-14 lg:px-8 lg:py-24">

          {/* HERO CONTENT */}

          <div className="min-w-0">

            <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-violet-100 bg-white px-3 py-2 shadow-sm sm:px-4">

              <Sparkles
                size={16}
                className="shrink-0 text-violet-600"
              />

              <span className="text-[10px] font-bold uppercase tracking-wider text-violet-700 sm:text-xs">
                A New Way To Connect
              </span>

            </div>

            <h1 className="mt-6 text-[38px] font-black leading-[1.12] tracking-tight text-slate-950 sm:text-6xl lg:text-[64px] xl:text-[72px]">

              Life is better

              <span className="block">
                with the right
              </span>

              <span className="block bg-linear-to-r from-blue-600 via-violet-600 to-pink-500 bg-clip-text text-transparent">
                company.
              </span>

            </h1>

            <p className="mt-5 max-w-xl text-sm leading-7 text-slate-600 sm:text-lg sm:leading-8">

              Meet new people, explore your city, share
              experiences and create meaningful memories
              with Buddy — your platform for genuine
              social companionship.

            </p>

            {/* HERO BUTTONS */}

            <div className="mt-8 flex flex-col gap-3 min-[480px]:flex-row">

              <Link
                href="/register"
                className="group flex items-center justify-center gap-3 rounded-2xl bg-linear-to-r from-blue-600 to-violet-600 px-6 py-4 text-sm font-bold text-white shadow-xl shadow-violet-200 transition hover:-translate-y-1 hover:shadow-2xl sm:text-base"
              >
                Find Your Buddy

                <ArrowRight
                  size={20}
                  className="transition-transform group-hover:translate-x-1"
                />

              </Link>

              <Link
                href="#how-it-works"
                className="flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-6 py-4 text-sm font-bold text-slate-700 shadow-sm transition hover:border-violet-300 hover:text-violet-600 sm:text-base"
              >
                How It Works

                <ArrowUpRight size={18} />

              </Link>

            </div>

            {/* TRUST POINTS */}

            <div className="mt-8 flex flex-wrap gap-x-5 gap-y-3">

              {[
                "Adults 18+",
                "Respectful Connections",
                "Flexible Bookings",
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-1.5"
                >
                  <CheckCircle2
                    size={16}
                    className="shrink-0 text-emerald-500"
                  />

                  <span className="text-xs font-medium text-slate-600">
                    {item}
                  </span>
                </div>
              ))}

            </div>

          </div>

          {/* HERO IMAGE */}

          <div className="relative min-w-0 pb-8 sm:px-4 lg:pb-0">

            <div className="absolute -right-2 -top-5 h-28 w-28 rounded-full bg-violet-200/70 blur-2xl" />

            <div className="relative overflow-hidden rounded-[28px] border-[6px] border-white bg-slate-100 shadow-2xl shadow-violet-200/60 sm:rounded-[40px] sm:border-8">

              <img
                src={images.hero}
                alt="Friends enjoying time together"
                fetchPriority="high"
                width={1200}
                height={1000}
                className="h-80 w-full object-cover sm:h-112.5 lg:h-127.5"
              />

              <div className="absolute inset-0 bg-linear-to-t from-slate-950/70 via-transparent to-transparent" />

              <div className="absolute bottom-6 left-5 right-5 text-white sm:bottom-8 sm:left-8">

                <p className="text-xs font-semibold uppercase tracking-widest text-white/80">
                  Your moments. Your people.
                </p>

                <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">
                  Make memories together.
                </h2>

              </div>

            </div>

            {/* FLOATING CONNECTION CARD */}

            <div className="absolute -bottom-1 left-2 flex items-center gap-3 rounded-2xl border border-slate-100 bg-white p-3 shadow-xl sm:left-0 sm:p-4 lg:-bottom-5 lg:-left-3">

              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-500">

                <Heart
                  size={23}
                  fill="currentColor"
                />

              </div>

              <div>

                <p className="text-xs font-extrabold text-slate-900 sm:text-sm">
                  Meaningful Connections
                </p>

                <p className="mt-1 text-[10px] text-slate-500 sm:text-xs">
                  Meet. Connect. Enjoy.
                </p>

              </div>

            </div>

            {/* FLOATING SAFETY CARD */}

            <div className="absolute right-0 top-5 flex items-center gap-2 rounded-xl border border-white/70 bg-white/95 p-2.5 shadow-lg backdrop-blur sm:-right-2 sm:top-10 sm:p-3">

              <ShieldCheck
                size={21}
                className="text-emerald-600"
              />

              <span className="text-xs font-bold text-slate-700">
                Respect First
              </span>

            </div>

          </div>

        </div>

      </section>

      {/* =====================================
          TRUST STRIP
      ===================================== */}

      <section className="border-y border-slate-100 bg-white">

        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 py-6 sm:px-6 lg:grid-cols-4 lg:px-8">

          {[
            {
              icon: ShieldCheck,
              title: "Respectful Platform",
              subtitle: "Consent and boundaries",
            },
            {
              icon: BadgeCheck,
              title: "Profile Review",
              subtitle: "Companion approval process",
            },
            {
              icon: CalendarCheck,
              title: "Easy Booking",
              subtitle: "Plan your experience",
            },
            {
              icon: Heart,
              title: "Social Companionship",
              subtitle: "Adults aged 18+",
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="flex min-w-0 flex-col items-center gap-2 text-center sm:flex-row sm:text-left"
              >

                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600">

                  <Icon size={23} />

                </div>

                <div className="min-w-0">

                  <h3 className="text-xs font-bold text-slate-800 sm:text-sm">
                    {item.title}
                  </h3>

                  <p className="mt-1 text-[10px] leading-relaxed text-slate-500 sm:text-xs">
                    {item.subtitle}
                  </p>

                </div>

              </div>
            );
          })}

        </div>

      </section>

      {/* =====================================
          EXPLORE EXPERIENCES
      ===================================== */}

      <section
        id="explore"
        className="scroll-mt-24 px-4 py-16 sm:px-6 sm:py-24 lg:px-8"
      >

        <div className="mx-auto max-w-7xl">

          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">

            <div>

              <span className="inline-flex items-center gap-2 rounded-full bg-violet-50 px-4 py-2 text-xs font-bold uppercase tracking-wider text-violet-600">

                <Compass size={15} />

                Explore Experiences

              </span>

              <h2 className="mt-4 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl lg:text-5xl">

                Good company for

                <span className="block text-violet-600">
                  every occasion.
                </span>

              </h2>

              <p className="mt-4 max-w-xl text-sm leading-7 text-slate-500 sm:text-base">

                Whether it's a casual coffee or an exciting
                day out, discover companionship that fits
                your plans.

              </p>

            </div>

            <Link
              href="/register"
              className="group flex w-fit items-center gap-2 rounded-xl border border-violet-200 px-5 py-3 text-sm font-bold text-violet-600 transition hover:bg-violet-50"
            >
              Explore Companions

              <ArrowRight
                size={17}
                className="transition group-hover:translate-x-1"
              />

            </Link>

          </div>

          {/* EXPERIENCE CARDS */}

          <div className="mt-10 grid grid-cols-1 gap-5 min-[520px]:grid-cols-2 lg:grid-cols-4">

            {experiences.map((experience) => {
              const Icon = experience.icon;

              return (
                <article
                  key={experience.title}
                  className="group flex h-full min-w-0 flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-xl"
                >

                  <div className="relative overflow-hidden">

                    <img
                      src={experience.image}
                      alt={experience.title}
                      loading="lazy"
                      width={700}
                      height={500}
                      className="h-52 w-full object-cover transition-transform duration-700 group-hover:scale-110 sm:h-56"
                    />

                    <div className="absolute inset-0 bg-linear-to-t from-slate-900/20 to-transparent" />

                    <div className={`absolute bottom-3 left-3 flex h-11 w-11 items-center justify-center rounded-xl shadow-sm ${experience.color}`}>

                      <Icon size={23} />

                    </div>

                  </div>

                  <div className="flex flex-1 flex-col p-5">

                    <h3 className="text-lg font-extrabold text-slate-900">

                      {experience.title}

                    </h3>

                    <p className="mt-3 flex-1 text-sm leading-6 text-slate-500">

                      {experience.description}

                    </p>

                    <Link
                      href="/register"
                      className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-sm font-bold text-violet-600"
                    >

                      Discover More

                      <ArrowUpRight size={18} />

                    </Link>

                  </div>

                </article>
              );
            })}

          </div>

        </div>

      </section>

      {/* =====================================
          HOW IT WORKS
      ===================================== */}

      <section
        id="how-it-works"
        className="scroll-mt-24 border-y border-slate-100 bg-slate-50 px-4 py-16 sm:px-6 sm:py-24 lg:px-8"
      >

        <div className="mx-auto max-w-7xl">

          <div className="mx-auto max-w-2xl text-center">

            <span className="inline-flex items-center gap-2 rounded-full bg-violet-100 px-4 py-2 text-xs font-bold uppercase tracking-wider text-violet-700">

              <Sparkles size={15} />

              Simple & Easy

            </span>

            <h2 className="mt-5 text-3xl font-black tracking-tight text-slate-950 sm:text-5xl">

              Your next connection is

              <span className="block text-violet-600">
                just 3 steps away.
              </span>

            </h2>

            <p className="mt-4 text-sm leading-7 text-slate-500 sm:text-base">

              Getting started with Buddy is simple.
              Discover, connect and plan your next experience.

            </p>

          </div>

          <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">

            {steps.map((step) => {
              const Icon = step.icon;

              return (
                <div
                  key={step.number}
                  className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg sm:p-8"
                >

                  <span className="absolute right-5 top-2 text-7xl font-black text-slate-100">

                    {step.number}

                  </span>

                  <div className={`relative flex h-16 w-16 items-center justify-center rounded-2xl ${step.color}`}>

                    <Icon size={32} />

                  </div>

                  <h3 className="relative mt-6 text-xl font-extrabold text-slate-900">

                    {step.title}

                  </h3>

                  <p className="relative mt-3 text-sm leading-7 text-slate-500">

                    {step.description}

                  </p>

                </div>
              );
            })}

          </div>

          <div className="mt-10 flex justify-center">

            <Link
              href="/register"
              className="flex w-full items-center justify-center gap-3 rounded-2xl bg-linear-to-r from-blue-600 to-violet-600 px-7 py-4 text-sm font-bold text-white shadow-lg shadow-violet-200 transition hover:-translate-y-1 sm:w-auto"
            >

              Start Your Journey

              <ArrowRight size={19} />

            </Link>

          </div>

        </div>

      </section>

      {/* =====================================
          WHY CHOOSE BUDDY
      ===================================== */}

      <section
        id="about"
        className="scroll-mt-24 px-4 py-16 sm:px-6 sm:py-24 lg:px-8"
      >

        <div className="mx-auto max-w-7xl">

          <div className="mx-auto max-w-2xl text-center">

            <span className="inline-flex items-center gap-2 rounded-full bg-rose-50 px-4 py-2 text-xs font-bold uppercase tracking-wider text-rose-600">

              <Heart size={15} />

              Why Buddy?

            </span>

            <h2 className="mt-5 text-3xl font-black tracking-tight text-slate-950 sm:text-5xl">

              More than just meeting

              <span className="block text-violet-600">
                new people.
              </span>

            </h2>

            <p className="mt-4 text-sm leading-7 text-slate-500 sm:text-base">

              We believe good company can make ordinary
              moments extraordinary. Buddy is designed
              to help adults discover respectful social
              connections.

            </p>

          </div>

          <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">

            {benefits.map((benefit) => {
              const Icon = benefit.icon;

              return (
                <div
                  key={benefit.title}
                  className="group rounded-3xl border border-slate-200 bg-white p-6 transition duration-300 hover:border-violet-200 hover:bg-violet-50/30 hover:shadow-lg"
                >

                  <div className={`flex h-13 w-13 items-center justify-center rounded-2xl transition-transform group-hover:scale-110 ${benefit.color}`}>

                    <Icon size={27} />

                  </div>

                  <h3 className="mt-5 text-lg font-extrabold text-slate-900">

                    {benefit.title}

                  </h3>

                  <p className="mt-3 text-sm leading-7 text-slate-500">

                    {benefit.description}

                  </p>

                </div>
              );
            })}

          </div>

        </div>

      </section>

      {/* =====================================
          BECOME A COMPANION
      ===================================== */}

      <section className="px-4 pb-16 sm:px-6 sm:pb-24 lg:px-8">

        <div className="mx-auto max-w-7xl overflow-hidden rounded-[30px] bg-linear-to-br from-slate-950 via-indigo-950 to-violet-950 shadow-xl sm:rounded-[40px]">

          <div className="grid items-center lg:grid-cols-2">

            {/* COMPANION CONTENT */}

            <div className="relative p-6 text-white sm:p-12 lg:p-14">

              <div className="pointer-events-none absolute -left-20 top-0 h-64 w-64 rounded-full bg-violet-500/20 blur-[80px]" />

              <div className="relative">

                <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-2 text-xs font-semibold text-violet-200">

                  <UsersRound size={16} />

                  Become a Companion

                </span>

                <h2 className="mt-6 text-3xl font-black leading-tight tracking-tight sm:text-5xl">

                  Love meeting

                  <span className="block text-violet-300">
                    new people?
                  </span>

                </h2>

                <p className="mt-5 text-sm leading-7 text-indigo-200 sm:text-base">

                  Turn your social skills and interests
                  into meaningful experiences. Create your
                  companion profile and connect with people
                  looking for good company.

                </p>

                <div className="mt-7 space-y-4">

                  {[
                    "Create your own companion profile",
                    "Manage your availability",
                    "Choose the booking requests you accept",
                    "Connect with people respectfully",
                  ].map((item) => (
                    <div
                      key={item}
                      className="flex items-start gap-3"
                    >

                      <CheckCircle2
                        size={19}
                        className="mt-0.5 shrink-0 text-emerald-300"
                      />

                      <span className="text-sm text-indigo-100">

                        {item}

                      </span>

                    </div>
                  ))}

                </div>

                <Link
                  href="/register"
                  className="mt-8 flex w-full items-center justify-center gap-3 rounded-2xl bg-white px-6 py-4 text-sm font-extrabold text-indigo-950 transition hover:-translate-y-1 hover:bg-violet-50 sm:w-fit"
                >

                  Become a Buddy

                  <ArrowUpRight size={20} />

                </Link>

                <p className="mt-4 text-xs leading-6 text-indigo-300">

                  Eligibility, membership and profile
                  approval requirements apply.

                </p>

              </div>

            </div>

            {/* COMPANION IMAGE */}

            <div className="relative h-64 min-w-0 sm:h-96 lg:h-full lg:min-h-135">

              <img
                src={images.companion}
                alt="Friends sharing a social experience"
                loading="lazy"
                width={1000}
                height={1000}
                className="absolute inset-0 h-full w-full object-cover"
              />

              <div className="absolute inset-0 bg-linear-to-t from-indigo-950/60 to-transparent lg:bg-linear-to-r" />

              <div className="absolute bottom-5 left-5 right-5 rounded-2xl border border-white/20 bg-white/15 p-4 text-white backdrop-blur-md sm:bottom-8 sm:left-8 sm:right-8">

                <Handshake size={28} />

                <h3 className="mt-3 text-xl font-extrabold">

                  Be yourself. Make connections.

                </h3>

                <p className="mt-2 text-sm text-white/80">

                  Share experiences that matter.

                </p>

              </div>

            </div>

          </div>

        </div>

      </section>

      {/* =====================================
          SAFETY SECTION
      ===================================== */}

      <section className="border-y border-emerald-100 bg-emerald-50/50 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">

        <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 text-center md:flex-row md:text-left">

          <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-3xl border border-emerald-100 bg-white text-emerald-600 shadow-sm">

            <ShieldCheck size={48} />

          </div>

          <div className="flex-1">

            <h2 className="text-2xl font-black text-slate-900 sm:text-3xl">

              Respect, consent and safety matter.

            </h2>

            <p className="mt-3 text-sm leading-7 text-slate-600 sm:text-base">

              Buddy is exclusively for adults aged 18 and
              above. Our platform is intended for respectful,
              non-sexual social companionship. Personal
              boundaries and mutual consent must always
              be respected.

            </p>

          </div>

          <Link
            href="#faq"
            className="flex shrink-0 items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-white px-5 py-3 text-sm font-bold text-emerald-700 transition hover:bg-emerald-100"
          >

            Learn More

            <ArrowRight size={17} />

          </Link>

        </div>

      </section>

      {/* =====================================
          FAQ SECTION
      ===================================== */}

      <section
        id="faq"
        className="scroll-mt-24 px-4 py-16 sm:px-6 sm:py-24 lg:px-8"
      >

        <div className="mx-auto max-w-4xl">

          <div className="text-center">

            <span className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-4 py-2 text-xs font-bold uppercase tracking-wider text-blue-600">

              <CircleHelp size={16} />

              Have Questions?

            </span>

            <h2 className="mt-5 text-3xl font-black tracking-tight text-slate-950 sm:text-5xl">

              Frequently Asked

              <span className="block text-violet-600">
                Questions
              </span>

            </h2>

            <p className="mt-4 text-sm leading-7 text-slate-500 sm:text-base">

              Everything you need to know before starting
              your Buddy journey.

            </p>

          </div>

          <div className="mt-10 space-y-3">

            {faqs.map((faq, index) => {
              const isOpen = openFaq === index;

              return (
                <div
                  key={faq.question}
                  className={`overflow-hidden rounded-2xl border transition-all duration-300 ${
                    isOpen
                      ? "border-violet-200 bg-violet-50/40"
                      : "border-slate-200 bg-white"
                  }`}
                >

                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`faq-answer-${index}`}
                    onClick={() =>
                      setOpenFaq(
                        isOpen ? null : index
                      )
                    }
                    className="flex w-full items-center justify-between gap-4 p-4 text-left sm:p-5"
                  >

                    <span className={`text-sm font-bold sm:text-base ${
                      isOpen
                        ? "text-violet-700"
                        : "text-slate-800"
                    }`}>

                      {faq.question}

                    </span>

                    <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition ${
                      isOpen
                        ? "bg-violet-600 text-white"
                        : "bg-slate-100 text-slate-500"
                    }`}>

                      <ChevronDown
                        size={18}
                        className={`transition-transform duration-300 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />

                    </span>

                  </button>

                  {isOpen && (
                    <div
                      id={`faq-answer-${index}`}
                      className="px-4 pb-5 sm:px-5"
                    >

                      <p className="text-sm leading-7 text-slate-600">

                        {faq.answer}

                      </p>

                    </div>
                  )}

                </div>
              );
            })}

          </div>

        </div>

      </section>

      {/* =====================================
          FINAL CALL TO ACTION
      ===================================== */}

      <section className="px-4 pb-16 sm:px-6 sm:pb-24 lg:px-8">

        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[30px] bg-linear-to-br from-blue-700 via-violet-700 to-fuchsia-700 px-5 py-12 text-center text-white shadow-xl shadow-violet-200 sm:rounded-[40px] sm:px-12 sm:py-20">

          <div className="pointer-events-none absolute -left-20 -top-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />

          <div className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-pink-400/30 blur-3xl" />

          <div className="relative mx-auto max-w-3xl">

            <div className="mx-auto flex h-17 w-17 items-center justify-center rounded-3xl border border-white/20 bg-white/15 backdrop-blur">

              <Heart
                size={34}
                fill="white"
              />

            </div>

            <h2 className="mt-7 text-3xl font-black leading-tight tracking-tight sm:text-5xl lg:text-6xl">

              Good company.

              <span className="block text-violet-200">

                Great memories.

              </span>

            </h2>

            <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-indigo-100 sm:text-lg">

              Your next conversation, adventure or memorable
              experience could start with Buddy. Discover
              a new way to connect today.

            </p>

            <div className="mt-8 flex flex-col justify-center gap-3 min-[480px]:flex-row">

              <Link
                href="/register"
                className="group flex items-center justify-center gap-3 rounded-2xl bg-white px-7 py-4 text-sm font-extrabold text-violet-700 shadow-xl transition hover:-translate-y-1 sm:text-base"
              >

                Join Buddy Now

                <ArrowRight
                  size={20}
                  className="transition group-hover:translate-x-1"
                />

              </Link>

              <Link
                href="/login"
                className="flex items-center justify-center rounded-2xl border border-white/30 bg-white/10 px-7 py-4 text-sm font-bold text-white transition hover:bg-white/20 sm:text-base"
              >

                Already a Member?

              </Link>

            </div>

            <p className="mt-6 text-xs text-indigo-200">

              Adults 18+ · Respectful social companionship

            </p>

          </div>

        </div>

      </section>

      {/* =====================================
          SMOOTH SCROLL & ANIMATION
      ===================================== */}

      <style jsx global>{`
        html {
          scroll-behavior: smooth;
        }

        @media (prefers-reduced-motion: reduce) {
          html {
            scroll-behavior: auto;
          }

          main *,
          main *::before,
          main *::after {
            animation-duration: 0.01ms !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>

    </main>
  );
}
