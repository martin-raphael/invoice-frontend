import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { CheckCircle } from 'lucide-react'

export function CtaSection() {
  const benefits = [
    'No credit card required',
    '14-day free trial',
    'Cancel anytime',
    'All features included'
  ]

  return (
    <section className="py-20 bg-gradient-to-br from-primary-600 via-primary-700 to-primary-800 dark:from-primary-900 dark:via-primary-800 dark:to-primary-900 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-10 left-10 w-20 h-20 bg-white rounded-full animate-float" />
        <div className="absolute top-20 right-20 w-16 h-16 bg-white rounded-full animate-float" style={{ animationDelay: '2s' }} />
        <div className="absolute bottom-20 left-20 w-12 h-12 bg-white rounded-full animate-float" style={{ animationDelay: '4s' }} />
      </div>
      
      <div className="max-w-4xl mx-auto text-center relative z-10">
        <h2 className="text-3xl sm:text-4xl font-bold text-white mb-6">
          Ready to Transform Your Invoicing?
        </h2>
        <p className="text-xl text-primary-100 mb-8 max-w-2xl mx-auto">
          Join thousands of businesses that use InvoiceFlow to save time, look professional, and get paid faster.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
          <Link href="/register">
            <Button 
              variant="secondary" 
              size="lg" 
              className="bg-white text-primary-600 hover:bg-gray-50 backdrop-blur-sm"
            >
              Start Your Free Trial
            </Button>
          </Link>
          <Button 
            variant="outline" 
            size="lg"
            className="border-white text-white hover:bg-white hover:text-primary-600 backdrop-blur-sm"
          >
            Schedule a Demo
          </Button>
        </div>

        <div className="flex flex-wrap justify-center gap-6">
          {benefits.map((benefit, index) => (
            <div key={index} className="flex items-center text-primary-100 backdrop-blur-sm bg-white/10 rounded-full px-4 py-2">
              <CheckCircle className="h-4 w-4 mr-2" />
              <span className="text-sm font-medium">{benefit}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}