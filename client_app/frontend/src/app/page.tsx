'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import ScrollReveal from '@/components/ScrollReveal';
import StaggerReveal from '@/components/StaggerReveal';
import FloatingAnimation from '@/components/FloatingAnimation';
import LoginModal from '@/components/LoginModal';

export default function Home() {
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const features = [
    {
      title: 'AI-Optimized Savings – No Effort Required',
      description: 'Never miss an opportunity to save. Unlike traditional cards, our AI dynamically adjusts to maximize your savings on every purchase in real-time.',
    },
    {
      title: 'Real-Time Insights – Smarter Spending',
      description: 'Stay in control with detailed analytics. Winden provides transparent spending reports and intelligent insights to guide your financial decisions.',
    },
    {
      title: 'Flexible Plans – Tailored for You',
      description: 'Adaptive plans adjust monthly, ensuring you always get the best savings, rewards, and maximum optimal value for your business needs.',
    },
  ];

  const benefits = [
    { title: 'Automatic Adjustments' },
    { title: 'Real-Time Reports' },
    { title: 'Secure Transactions' },
    { title: 'Dedicated Support' },
    { title: 'Instant Savings' },
    { title: 'Flexible Payments' },
    { title: 'Smart Spending' },
    { title: 'Customizable Plans' },
  ];

  const processSteps = [
    {
      number: '01',
      title: 'Simplified Onboarding',
      items: [
        'Quick and easy setup for immediate use.',
        'Step-by-step guidance for smooth integration.',
        'No technical expertise required to get started.',
      ],
    },
    {
      number: '02',
      title: 'AI-Powered Efficiency',
      items: [
        'Automatic savings on every transaction.',
        'Real-time analytics to track spending.',
        'Seamless adjustments to maximize savings.',
      ],
    },
    {
      number: '03',
      title: 'Transparent Communication',
      items: [
        'Regular updates on progress and changes.',
        'Clear terms and no hidden fees.',
        'Dedicated support available at all stages.',
      ],
    },
    {
      number: '04',
      title: 'Flexible Solutions',
      items: [
        'Customizable plans based on your needs.',
        'Monthly adjustments to suit business changes.',
        'Freedom to upgrade or adjust anytime.',
      ],
    },
  ];

  const pricingPlans = [
    {
      name: 'Starter Plan',
      price: '$99',
      period: '/month',
      description: 'Ideal for small businesses looking to streamline savings and boost efficiency effortlessly.',
      features: [
        'Core AI-powered savings features',
        'Real-time spending insights',
        'Basic customer support via email',
        'Access to standard reporting tools',
        'Monthly plan adjustments',
        'No long-term commitments',
      ],
      popular: false,
    },
    {
      name: 'Pro Plan',
      price: '$199',
      period: '/month',
      description: 'Designed for growing teams that need advanced tools to maximize value and performance.',
      features: [
        'Advanced AI optimization',
        'Detailed analytics',
        'Priority support via chat and email',
        'Flexible, customizable plan options',
        'Multi-user access for teams',
        'Monthly performance reviews',
      ],
      popular: true,
    },
    {
      name: 'Enterprise Plan',
      price: '$299',
      period: '/month',
      description: 'Perfect for large organizations seeking tailored solutions with dedicated support and features.',
      features: [
        'Tailored solutions for large-scale',
        'Dedicated account manager',
        'Full access to all premium features',
        'Enterprise-level security',
        'Customized analytics dashboards',
        '24/7 priority customer support',
      ],
      popular: false,
    },
  ];

  const reviews = [
    {
      text: 'A fantastic tool! It saved us time and money beyond expectations.',
      author: 'Brendan',
      role: 'owner of Goog',
      image: '/assets/5i5gEoJQ7sAu8SVvSZwosAR1dmo.jpg',
    },
    {
      text: 'An absolute must-have! The intuitive features, real-time insights, and seamless performance have greatly improved our operations.',
      author: 'Wilson',
      role: 'owner of Talik',
      image: '/assets/mF3urHvS58KinFz5T3KQHitTI.jpg',
    },
    {
      text: 'Incredible tool! It helped us save time and resources while improving efficiency.',
      author: 'maya',
      role: 'owner of Janlo',
      image: '/assets/3GL97VhZKFQzV3TVPIUPZGu2GSs.jpg',
    },
    {
      text: 'Simply exceptional! The platform is fast, efficient, and offers all the essential tools we need to optimize our processes effortlessly.',
      author: 'jacychan',
      role: 'owner of Breit',
      image: '/assets/qrjuFX1VgXGY9QNgQISp1u299GY.png',
    },
    {
      text: 'An amazing platform! It streamlined our workflow and boosted productivity effortlessly.',
      author: 'jamesli',
      role: 'owner of Candto',
      image: '/assets/GJ6MJ9xyPMQ4E2Z3TaxY3yL1gA.jpg',
    },
  ];

  const faqs = [
    {
      question: 'How does the platform ensure data accuracy?',
      answer: 'Our system uses advanced AI verification and triple-checks every data point to guarantee accuracy, ensuring reliable and verified information.',
    },
    {
      question: 'Can I integrate this platform with other tools?',
      answer: 'Yes, our platform offers comprehensive API access and integrations with popular business tools to streamline your workflow.',
    },
    {
      question: 'How long does it take to get started?',
      answer: 'You can get started in minutes! Our simplified onboarding process ensures you can begin using the platform immediately after signup.',
    },
    {
      question: 'What kind of support do you offer?',
      answer: 'We offer multiple support channels including email, chat, and phone support. Enterprise plans include dedicated account managers.',
    },
    {
      question: 'Is my data secure?',
      answer: 'Absolutely. We use enterprise-level security measures including encryption, regular security audits, and compliance with industry standards.',
    },
  ];

  const companyLogos = [
    '/assets/TZ8p62KBLmCRqw1eGaAm8C9V7E.png',
    '/assets/8roJDiz4t5d634Gyoprh7GVH2mE.png',
    '/assets/SaEzEontIvAAzJlQvkxUbEeyabo.png',
    '/assets/FjaZpzV9O98NF5J16F1uSaRgQn8.png',
    '/assets/3WacQhO6v2Kz6BbzsCM19BafUCM.png',
    '/assets/yVF9cV9lzFL32UXBoPhDnaEwNNo.png',
    '/assets/KI8pvL6i04LREimyPriSqfO8X0.png',
    '/assets/e3FlrSFw9z35W6QbcqRKkzO34bg.png',
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="fixed top-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-6xl px-6">
        <div className="bg-white/60 backdrop-blur-sm rounded-2xl border border-gray-300/60 px-3 py-2">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center">
              <Image
                src="/assets/KBXmurAlNWp1ASYIJBZflcRzcyQ.svg"
                alt="Logo"
                width={180}
                height={60}
                className="h-12 w-auto"
              />
            </Link>
            <div className="hidden md:flex items-center gap-8">
              <Link href="#product" className="text-gray-700 hover:text-gray-900 transition-colors">
                Product
              </Link>
              <Link href="#reviews" className="text-gray-700 hover:text-gray-900 transition-colors">
                Reviews
              </Link>
              <Link href="#benefits" className="text-gray-700 hover:text-gray-900 transition-colors">
                Benefits
              </Link>
              <Link href="#pricing" className="text-gray-700 hover:text-gray-900 transition-colors">
                Pricing
              </Link>
            </div>
            <button
              onClick={() => setIsLoginModalOpen(true)}
              className="px-6 py-2 bg-[#A9ED42] text-gray-900 rounded-full font-medium hover:bg-[#95D638] transition-colors"
            >
              Get Started
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section id="hero" className="pt-24 pb-20 px-6 bg-gradient-to-br from-blue-50 to-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto">
          {/* Trusted Businesses Badge - Centered, just above heading */}
          <ScrollReveal>
            <div className="flex justify-center mb-6">
              <p className="text-sm text-gray-700 font-medium bg-blue-100/80 backdrop-blur-sm px-6 py-2 rounded-full border border-blue-200/50">
                55,000+ trusted Businesses
              </p>
            </div>
          </ScrollReveal>

          {/* Centered Content */}
          <div className="flex flex-col items-center text-center max-w-4xl mx-auto relative">
            <ScrollReveal>
              <div className="space-y-6">
                <h1 className="text-5xl md:text-6xl font-bold text-gray-900 leading-tight">
                  AI Driven Construction Management Tool<br />in your palm.
                </h1>
                <p className="text-xl text-gray-600">
                  Greatly automate your construction business with our AI-driven construction management tool.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <button className="px-8 py-4 bg-blue-600 text-white rounded-full font-semibold hover:bg-blue-700 transition-colors">
                    Join now!
                  </button>
                  <button className="px-8 py-4 bg-white text-gray-900 border-2 border-gray-200 rounded-full font-semibold hover:border-gray-300 transition-colors">
                    Learn More
                  </button>
                </div>
              </div>
            </ScrollReveal>
          </div>

          {/* Floating Widgets - Similar to original */}
          {/* Right Side Widget - Stacked coins */}
          <FloatingAnimation delay={0} duration={3.5} yOffset={15}>
            <div className="absolute top-1/2 right-0 -translate-y-1/2 z-10 hidden lg:block">
              <Image
                src="/assets/V5YJlEtdhadO7vujOvPN6WJ47I.png"
                alt="Widget"
                width={400}
                height={400}
                className="w-full max-w-[400px] h-auto opacity-90"
              />
            </div>
          </FloatingAnimation>

          {/* Bottom Left Widget - Crescent shapes */}
          <FloatingAnimation delay={0.5} duration={4} yOffset={20}>
            <div className="absolute bottom-20 left-0 z-10 hidden lg:block">
              <Image
                src="/assets/uXEz1rLWGpJlZ46ieqKbaxn0s.png"
                alt="Widget"
                width={300}
                height={300}
                className="w-full max-w-[300px] h-auto opacity-90"
              />
            </div>
          </FloatingAnimation>
        </div>
      </section>

      {/* Features Section */}
      <section id="product" className="py-20 px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <ScrollReveal>
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
                Why Choose Us?
              </h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                We streamlie the whole business, from setting up contracts, managing teams, designing tools and finance, all in grasp of your hand.
              </p>
            </div>
          </ScrollReveal>

          <StaggerReveal staggerDelay={0.1} className="grid md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="p-8 bg-gray-50 rounded-2xl hover:shadow-lg transition-shadow"
              >
                <h3 className="text-xl font-semibold text-gray-900 mb-4">
                  {feature.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </StaggerReveal>
        </div>
      </section>

      {/* Benefits Section */}
      <section id="benefits" className="py-20 px-6 bg-gradient-to-br from-[#F5FDF0] to-white">
        <div className="max-w-7xl mx-auto">
          <ScrollReveal>
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
                Why We Shine?
              </h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                Leverage the power of AI to automatically optimize your purchases, ensuring you get the best value for your business with every transaction.
              </p>
            </div>
          </ScrollReveal>

          <StaggerReveal staggerDelay={0.05} className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {benefits.map((benefit, index) => (
              <div
                key={index}
                className="p-6 bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow text-center"
              >
                <p className="font-medium text-gray-900">{benefit.title}</p>
              </div>
            ))}
          </StaggerReveal>
        </div>
      </section>

      {/* Process Section */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <ScrollReveal>
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
                Our Approach
              </h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                Our streamlined process ensures quick, efficient results, from setup to completion. Enjoy clear steps and full transparency at every stage.
              </p>
            </div>
          </ScrollReveal>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {processSteps.map((step, index) => (
              <ScrollReveal key={index} delay={index * 0.1} direction="up">
                <div className="p-6">
                  <div className="text-4xl font-bold text-[#A9ED42] mb-4">
                    {step.number}
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">
                    {step.title}
                  </h3>
                  <ul className="space-y-2">
                    {step.items.map((item, i) => (
                      <li key={i} className="text-gray-600 flex items-start">
                        <span className="text-[#A9ED42] mr-2">•</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Product Showcase */}
      <section className="py-20 px-6 bg-gradient-to-br from-white to-[#F5FDF0]">
        <div className="max-w-7xl mx-auto">
          <ScrollReveal>
            <div className="text-center mb-12">
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
                AI-Driven Savings
              </h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
                Save more on every purchase with AI-powered optimization that ensures you get the best possible value for your business, automatically.
              </p>
              <button
                onClick={() => setIsLoginModalOpen(true)}
                className="px-8 py-4 bg-[#A9ED42] text-gray-900 rounded-full font-semibold hover:bg-[#95D638] transition-colors"
              >
                Get Started
              </button>
            </div>
          </ScrollReveal>
          <ScrollReveal delay={0.2}>
            <div className="grid md:grid-cols-3 gap-6">
              <Image
                src="/assets/H4JjQ4PE26wpXn9qoxGfvuMFbE.svg"
                alt="Product"
                width={400}
                height={300}
                className="w-full h-auto rounded-lg"
              />
              <Image
                src="/assets/dnleWT4OGUEIMp4DxoSvtLuUUbU.svg"
                alt="Product"
                width={400}
                height={300}
                className="w-full h-auto rounded-lg"
              />
              <Image
                src="/assets/DuPJlG5NOfnDFCkFKZyPhsmpMY.svg"
                alt="Product"
                width={400}
                height={300}
                className="w-full h-auto rounded-lg"
              />
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <ScrollReveal>
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
                Choose the Perfect Plan
              </h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                We offer flexible pricing plans that align with where your business stands today and where it&apos;s headed.
              </p>
            </div>
          </ScrollReveal>

          <StaggerReveal staggerDelay={0.1} className="grid md:grid-cols-3 gap-8">
            {pricingPlans.map((plan, index) => (
              <div
                key={index}
                className={`p-8 rounded-2xl border-2 ${
                  plan.popular
                    ? 'border-[#A9ED42] bg-gradient-to-br from-[#F5FDF0] to-white relative'
                    : 'border-gray-200 bg-white'
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                    <span className="bg-[#A9ED42] text-gray-900 px-4 py-1 rounded-full text-sm font-semibold">
                      MOST POPULAR
                    </span>
                  </div>
                )}
                <h3 className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                <div className="mb-4">
                  <span className="text-4xl font-bold text-gray-900">{plan.price}</span>
                  <span className="text-gray-600">{plan.period}</span>
                </div>
                <p className="text-gray-600 mb-6">{plan.description}</p>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-start text-gray-700">
                      <span className="text-[#A9ED42] mr-2">✓</span>
                      {feature}
                    </li>
                  ))}
                </ul>
                <button
                  onClick={() => setIsLoginModalOpen(true)}
                  className={`w-full py-3 rounded-full font-semibold transition-colors ${
                    plan.popular
                      ? 'bg-[#A9ED42] text-gray-900 hover:bg-[#95D638]'
                      : 'bg-gray-900 text-white hover:bg-gray-800'
                  }`}
                >
                  Get Started
                </button>
                <p className="text-xs text-gray-500 text-center mt-4">
                  *No commitment – cancel anytime*
                </p>
              </div>
            ))}
          </StaggerReveal>
        </div>
      </section>

      {/* Reviews Section */}
      <section id="reviews" className="py-20 px-6 bg-gradient-to-br from-[#F5FDF0] to-white">
        <div className="max-w-7xl mx-auto">
          <ScrollReveal>
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
                Our Valued Clients
              </h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                We&apos;re here to help you make the right decision. Explore our frequently asked questions and find answers below.
              </p>
            </div>
          </ScrollReveal>

          <StaggerReveal staggerDelay={0.1} className="grid md:grid-cols-3 gap-8">
            {reviews.map((review, index) => (
              <div
                key={index}
                className="p-6 bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow"
              >
                <p className="text-gray-700 mb-4 italic">&quot;{review.text}&quot;</p>
                <div className="flex items-center gap-3">
                  <Image
                    src={review.image}
                    alt={review.author}
                    width={48}
                    height={48}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                  <div>
                    <p className="font-semibold text-gray-900">{review.author}</p>
                    <p className="text-sm text-gray-600">{review.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </StaggerReveal>
        </div>
      </section>

      {/* Company Logos */}
      <section className="py-12 px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <ScrollReveal>
            <p className="text-center text-sm text-gray-600 mb-8">CLIENTS USING GREENCLOVER</p>
            <div className="grid grid-cols-4 md:grid-cols-8 gap-8 items-center opacity-60">
              {companyLogos.map((logo, index) => (
                <Image
                  key={index}
                  src={logo}
                  alt={`Company ${index + 1}`}
                  width={120}
                  height={40}
                  className="w-full h-auto grayscale hover:grayscale-0 transition-all"
                />
              ))}
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-4xl mx-auto">
          <ScrollReveal>
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
                Got a quick question?
              </h2>
              <p className="text-xl text-gray-600">
                We&apos;re here to help you make the right decision. Explore our frequently asked questions and find answers below.
              </p>
            </div>
          </ScrollReveal>

          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <ScrollReveal key={index} delay={index * 0.1}>
                <details className="group p-6 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                  <summary className="font-semibold text-gray-900 cursor-pointer list-none flex items-center justify-between">
                    <span>{faq.question}</span>
                    <span className="text-[#A9ED42] group-open:rotate-180 transition-transform">
                      ▼
                    </span>
                  </summary>
                  <p className="mt-4 text-gray-600">{faq.answer}</p>
                </details>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6 bg-gradient-to-br from-[#A9ED42] to-[#95D638]">
        <div className="max-w-4xl mx-auto text-center">
          <ScrollReveal>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              Start Saving More and Streamlining Your Business Today.
            </h2>
            <p className="text-xl text-gray-800 mb-8">
              Experience the power of automated savings and optimized spending. Get started now to boost your business efficiency and maximize returns.
            </p>
            <button
              onClick={() => setIsLoginModalOpen(true)}
              className="px-8 py-4 bg-gray-900 text-white rounded-full font-semibold hover:bg-gray-800 transition-colors"
            >
              Get Started
            </button>
          </ScrollReveal>
        </div>
      </section>

      {/* Login Modal */}
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
      />

      {/* Footer */}
      <footer className="py-12 px-6 bg-gray-900 text-white">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-8">
              <Link href="#product" className="hover:text-[#A9ED42] transition-colors">
                Product
              </Link>
              <Link href="#benefits" className="hover:text-[#A9ED42] transition-colors">
                Benefits
              </Link>
              <Link href="#reviews" className="hover:text-[#A9ED42] transition-colors">
                Reviews
              </Link>
              <Link href="#pricing" className="hover:text-[#A9ED42] transition-colors">
                Pricing
              </Link>
            </div>
            <p className="text-gray-400 text-sm">
              © 2024 Vanguard Platform. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
