import { Card } from '@/components/ui/card'
import { FileText, Users, BarChart3, Shield, Zap, Globe } from 'lucide-react'

const features = [
  {
    icon: FileText,
    title: 'Beautiful Invoices',
    description: 'Create professional, brand-consistent invoices that impress clients and get you paid faster.'
  },
  {
    icon: Users,
    title: 'Client Management',
    description: 'Organize client information, payment history, and communication in one centralized platform.'
  },
  {
    icon: BarChart3,
    title: 'Smart Analytics',
    description: 'Track revenue, monitor outstanding payments, and gain insights into your business performance.'
  },
  {
    icon: Shield,
    title: 'Bank-Level Security',
    description: 'Your data is protected with enterprise-grade security and regular automated backups.'
  },
  {
    icon: Zap,
    title: 'Automated Workflows',
    description: 'Set up automatic payment reminders, recurring invoices, and late fee calculations.'
  },
  {
    icon: Globe,
    title: 'Multi-Currency',
    description: 'Invoice clients in their local currency with automatic exchange rate calculations.'
  }
]

export function FeaturesSection() {
  return (
    <section id="features" className="py-20 bg-gray-50 dark:bg-gray-900/50 px-4 sm:px-6 lg:px-8 relative">
      {/* Subtle background pattern */}
      <div className="absolute inset-0 bg-grid-pattern opacity-10 dark:opacity-5" />
      
      <div className="max-w-7xl mx-auto relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Everything You Need
          </h2>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Powerful features designed to streamline your invoicing process and help you focus on growing your business.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <Card 
              key={index} 
              className="p-6 group hover:border-primary-300 dark:hover:border-primary-700 transition-all duration-300 backdrop-blur-sm bg-white/70 dark:bg-gray-800/70"
            >
              <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/50 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                <feature.icon className="h-6 w-6 text-primary-600 dark:text-primary-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
                {feature.title}
              </h3>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                {feature.description}
              </p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}