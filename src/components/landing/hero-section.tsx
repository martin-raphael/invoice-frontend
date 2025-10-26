'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ArrowRight, CheckCircle, Sparkles } from 'lucide-react'
import { GalaxyBackground } from '@/components/ui/galaxy-background'

export function HeroSection() {
  return (
    <section className="pt-20 pb-32 px-4 sm:px-6 lg:px-8 relative overflow-hidden min-h-screen flex items-center">
      {/* Enhanced Galaxy Background */}
      <div className="absolute inset-0">
        <GalaxyBackground />
        
        {/* Additional background layers */}
        <div className="absolute inset-0 bg-gradient-to-b from-white/80 via-white/40 to-white/20 dark:from-black/80 dark:via-black/40 dark:to-black/20" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary-500/5 via-transparent to-transparent" />
      </div>
      
      <div className="max-w-7xl mx-auto text-center relative z-10 w-full">
        <div className="max-w-4xl mx-auto">
          {/* Animated badge */}
          <div className="inline-flex items-center px-6 py-3 rounded-full bg-white/80 dark:bg-black/80 border border-primary-200 dark:border-primary-800 mb-8 backdrop-blur-lg shadow-lg animate-float">
            <Sparkles className="h-5 w-5 text-primary-600 dark:text-primary-400 mr-3 animate-pulse" />
            <span className="text-sm font-semibold text-primary-700 dark:text-primary-300">
              Trusted by 10,000+ businesses worldwide
            </span>
          </div>

          {/* Main Heading with enhanced typography */}
          <div className="mb-8">
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-gray-900 dark:text-white leading-tight mb-6">
              Professional
              <span className="block mt-4">
                <span className="text-gradient bg-gradient-to-r from-primary-600 via-primary-500 to-primary-400">
                  Invoicing
                </span>
                <span className="text-gray-900 dark:text-white ml-4">Solution</span>
              </span>
            </h1>
          </div>

          {/* Subtitle */}
          <p className="text-xl lg:text-2xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto leading-relaxed mb-12 font-light">
            Create beautiful invoices, manage clients, and get paid faster with our 
            all-in-one invoicing platform designed for modern businesses.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-6 justify-center mb-16">
            <Link href="/register">
              <Button variant="primary" size="lg" className="group px-8 py-4 text-lg backdrop-blur-sm bg-primary-600 hover:bg-primary-700 border border-primary-500 shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105">
                <span className="flex items-center">
                  Start Free Trial
                  <ArrowRight className="ml-3 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </span>
              </Button>
            </Link>
            <Button variant="outline" size="lg" className="px-8 py-4 text-lg backdrop-blur-sm border-2 border-primary-600 text-primary-600 dark:text-primary-400 hover:bg-primary-600 hover:text-white transition-all duration-300">
              Watch Demo
            </Button>
          </div>

          {/* Enhanced Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center max-w-2xl mx-auto">
            {[
              { value: '30%', label: 'Faster Payments' },
              { value: '50+', label: 'Invoice Templates' },
              { value: '24/7', label: 'Customer Support' }
            ].map((stat, index) => (
              <div 
                key={index}
                className="backdrop-blur-lg bg-white/60 dark:bg-black/60 rounded-2xl p-6 border border-primary-200 dark:border-primary-800 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
              >
                <div className="text-2xl font-bold text-primary-600 dark:text-primary-400 mb-2">
                  {stat.value}
                </div>
                <div className="text-gray-600 dark:text-gray-300 font-medium">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-10">
        <div className="animate-bounce">
          <div className="w-6 h-10 border-2 border-primary-600 dark:border-primary-400 rounded-full flex justify-center">
            <div className="w-1 h-3 bg-primary-600 dark:bg-primary-400 rounded-full mt-2 animate-pulse" />
          </div>
        </div>
      </div>
    </section>
  )
}