import { useState } from 'react';
import {
  Sparkles,
  Search,
  Target,
  TrendingUp,
  BarChart3,
  ArrowRight,
  Check,
  Zap,
} from 'lucide-react';

export default function Landing() {
  const [isScrolled, setIsScrolled] = useState(false);

  if (typeof window !== 'undefined') {
    window.addEventListener('scroll', () => {
      setIsScrolled(window.scrollY > 10);
    });
  }

  const handleNavigation = (path: string) => {
    console.log(`Navigation to ${path}`);
    window.location.href = path;
  };

  const handleScrollTo = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const trackButtonClick = (buttonName: string) => {
    console.log(`Button clicked: ${buttonName}`);
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation Bar */}
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isScrolled ? 'bg-white/80 backdrop-blur-md shadow-sm' : 'bg-white/80 backdrop-blur-md'
        } border-b border-gray-200`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center space-x-3">
              <img
                src="/ChatGPT_Image_Feb_21,_2026,_05_38_12_PM.png"
                alt="WatchDog Logo"
                className="w-10 h-10"
              />
              <span className="text-xl font-bold text-gray-900">WatchDog</span>
            </div>

            {/* Navigation Buttons */}
            <div className="flex items-center space-x-4">
              <button
                onClick={() => {
                  trackButtonClick('Sign In');
                  handleNavigation('/login');
                }}
                className="text-gray-600 hover:text-gray-900 font-medium transition-colors"
              >
                Sign In
              </button>
              <button
                onClick={() => {
                  trackButtonClick('Nav Get Started');
                  handleNavigation('/signup');
                }}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors"
              >
                Get Started
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 bg-gradient-to-b from-blue-50 to-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          {/* Badge */}
          <div className="inline-flex items-center space-x-2 bg-blue-100 rounded-full px-4 py-2 mb-8">
            <Sparkles className="w-4 h-4 text-blue-600" />
            <span className="text-sm font-medium text-blue-700">
              AI-Powered Business Intelligence
            </span>
          </div>

          {/* Main Headline */}
          <h1 className="text-5xl sm:text-6xl font-bold text-gray-900 mb-6">
            Monitor What Matters
          </h1>

          {/* Subheadline */}
          <p className="text-xl text-gray-600 mb-8">
            WatchDog tracks what matters to you; funding opportunities, news, regulations,
            legislation and more
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4">
            <div className="flex flex-col items-center">
              <button
                onClick={() => {
                  trackButtonClick('Hero Get Started');
                  handleNavigation('/signup');
                }}
                className="group bg-gradient-to-r from-blue-600 to-cyan-600 text-white px-8 py-4 rounded-lg font-semibold shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 flex items-center space-x-2"
              >
                <span>Get Started</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
              <span className="text-sm text-gray-500 mt-2">3 day free trial</span>
            </div>
            <button
              onClick={() => {
                trackButtonClick('View Pricing');
                handleScrollTo('pricing');
              }}
              className="bg-white text-gray-700 px-8 py-4 rounded-lg font-semibold border-2 border-gray-200 hover:border-blue-600 hover:text-blue-600 transition-all duration-300"
            >
              View Pricing
            </button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section Header */}
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Everything you need to stay informed
            </h2>
            <p className="text-xl text-gray-600">
              Powerful features to keep you ahead of the competition
            </p>
          </div>

          {/* Feature Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Feature 1 */}
            <div className="group p-8 rounded-xl border-2 border-gray-200 hover:border-blue-600 hover:shadow-xl transition-all duration-300">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4 group-hover:bg-blue-600 transition-colors">
                <Search className="w-6 h-6 text-blue-600 group-hover:text-white transition-colors" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Custom News</h3>
              <p className="text-gray-600">
                You input your business details, our AIs find stories that matter
              </p>
            </div>

            {/* Feature 2 */}
            <div className="group p-8 rounded-xl border-2 border-gray-200 hover:border-blue-600 hover:shadow-xl transition-all duration-300">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4 group-hover:bg-blue-600 transition-colors">
                <Target className="w-6 h-6 text-blue-600 group-hover:text-white transition-colors" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Relevance Score</h3>
              <p className="text-gray-600">
                Each story is ranked 1-10 based on how relevant it is to your business
              </p>
            </div>

            {/* Feature 3 */}
            <div className="group p-8 rounded-xl border-2 border-gray-200 hover:border-blue-600 hover:shadow-xl transition-all duration-300">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4 group-hover:bg-blue-600 transition-colors">
                <TrendingUp className="w-6 h-6 text-blue-600 group-hover:text-white transition-colors" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Next Steps</h3>
              <p className="text-gray-600">
                Our AI tells you how to use these updates to your advantage
              </p>
            </div>

            {/* Feature 4 */}
            <div className="group p-8 rounded-xl border-2 border-gray-200 hover:border-blue-600 hover:shadow-xl transition-all duration-300">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4 group-hover:bg-blue-600 transition-colors">
                <BarChart3 className="w-6 h-6 text-blue-600 group-hover:text-white transition-colors" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Readability</h3>
              <p className="text-gray-600">
                Each update is presented clearly on your dashboard
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section Header */}
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">How it works</h2>
            <p className="text-xl text-gray-600">
              Get started in minutes with our simple three-step process
            </p>
          </div>

          {/* Steps Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative">
            {/* Connecting Lines (Desktop) */}
            <div className="hidden md:block absolute top-16 left-1/4 right-1/4 h-0.5 bg-gradient-to-r from-blue-300 via-blue-400 to-blue-300" />

            {/* Step 1 */}
            <div className="text-center relative">
              <div className="text-8xl font-bold text-blue-100 mb-4">01</div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Define Your Interests</h3>
              <p className="text-gray-600">
                Tell us about your business, competitors, and topics you want to track
              </p>
            </div>

            {/* Step 2 */}
            <div className="text-center relative">
              <div className="text-8xl font-bold text-blue-100 mb-4">02</div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">AI Discovers Sources</h3>
              <p className="text-gray-600">
                Our AI finds and monitors relevant sources automatically based on your interests
              </p>
            </div>

            {/* Step 3 */}
            <div className="text-center relative">
              <div className="text-8xl font-bold text-blue-100 mb-4">03</div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Receive Curated Updates</h3>
              <p className="text-gray-600">
                Get AI-filtered digests on your dashboard. Email delivery available for Enterprise
                (Slack & Teams coming soon)
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section Header */}
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Simple, transparent pricing
            </h2>
            <p className="text-xl text-gray-600 mb-6">
              Choose the update frequency that fits your needs
            </p>
            <div className="inline-flex items-center space-x-2 bg-green-100 rounded-full px-4 py-2">
              <Zap className="w-4 h-4 text-green-600" />
              <span className="text-sm font-medium text-green-700">
                Save 25% with annual billing
              </span>
            </div>
          </div>

          {/* Pricing Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            {/* Basic Plan */}
            <div className="bg-white rounded-xl border-2 border-gray-200 p-8 hover:shadow-lg transition-shadow">
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Basic</h3>
              <div className="mb-6">
                <span className="text-5xl font-bold text-gray-900">$59</span>
                <span className="text-gray-600">/month</span>
              </div>
              <p className="text-gray-600 mb-6">
                100 manual scan credits/month (4 manual scans)
              </p>
              <button
                onClick={() => {
                  trackButtonClick('Basic Plan');
                  handleNavigation('/signup');
                }}
                className="w-full bg-gray-900 text-white py-3 rounded-lg font-semibold hover:bg-gray-800 transition-colors mb-6"
              >
                Get Started
              </button>
              <ul className="space-y-3">
                <li className="flex items-start space-x-3">
                  <Check className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">Up to 3 monitored sources</span>
                </li>
                <li className="flex items-start space-x-3">
                  <Check className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">100 manual scan credits/month</span>
                </li>
                <li className="flex items-start space-x-3">
                  <Check className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">AI relevance scoring</span>
                </li>
                <li className="flex items-start space-x-3">
                  <Check className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">Dashboard delivery</span>
                </li>
                <li className="flex items-start space-x-3">
                  <Check className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">Priority support</span>
                </li>
              </ul>
            </div>

            {/* Premium Plan */}
            <div className="relative transform md:scale-105">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-gradient-to-r from-blue-600 to-cyan-600 text-white px-4 py-1 rounded-full text-sm font-semibold">
                MOST POPULAR
              </div>
              <div className="bg-gradient-to-br from-blue-600 to-cyan-600 rounded-xl p-8 shadow-xl text-white h-full">
                <h3 className="text-2xl font-bold mb-2">Premium</h3>
                <div className="mb-6">
                  <span className="text-5xl font-bold">$99</span>
                  <span className="text-blue-100">/month</span>
                </div>
                <p className="text-blue-100 mb-6">
                  300 manual scan credits/month (12 manual scans)
                </p>
                <button
                  onClick={() => {
                    trackButtonClick('Premium Plan');
                    handleNavigation('/signup');
                  }}
                  className="w-full bg-white text-blue-600 py-3 rounded-lg font-semibold hover:bg-blue-50 transition-colors mb-6"
                >
                  Get Started
                </button>
                <ul className="space-y-3">
                  <li className="flex items-start space-x-3">
                    <Check className="w-5 h-5 text-white mt-0.5 flex-shrink-0" />
                    <span>Up to 5 monitored sources</span>
                  </li>
                  <li className="flex items-start space-x-3">
                    <Check className="w-5 h-5 text-white mt-0.5 flex-shrink-0" />
                    <span>300 manual scan credits/month</span>
                  </li>
                  <li className="flex items-start space-x-3">
                    <Check className="w-5 h-5 text-white mt-0.5 flex-shrink-0" />
                    <span>AI relevance scoring</span>
                  </li>
                  <li className="flex items-start space-x-3">
                    <Check className="w-5 h-5 text-white mt-0.5 flex-shrink-0" />
                    <span>Dashboard delivery</span>
                  </li>
                  <li className="flex items-start space-x-3">
                    <Check className="w-5 h-5 text-white mt-0.5 flex-shrink-0" />
                    <span>Priority support</span>
                  </li>
                  <li className="flex items-start space-x-3">
                    <Check className="w-5 h-5 text-white mt-0.5 flex-shrink-0" />
                    <span>Advanced analytics</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Enterprise Plan */}
            <div className="bg-white rounded-xl border-2 border-gray-200 p-8 hover:shadow-lg transition-shadow">
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Enterprise</h3>
              <div className="mb-6">
                <span className="text-5xl font-bold text-gray-900">$149</span>
                <span className="text-gray-600">/month</span>
              </div>
              <p className="text-gray-600 mb-6">
                600 manual scan credits/month (24 manual scans)
              </p>
              <button
                onClick={() => {
                  trackButtonClick('Enterprise Plan');
                  handleNavigation('/signup');
                }}
                className="w-full bg-gray-900 text-white py-3 rounded-lg font-semibold hover:bg-gray-800 transition-colors mb-6"
              >
                Get Started
              </button>
              <ul className="space-y-3">
                <li className="flex items-start space-x-3">
                  <Check className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">Up to 10 monitored sources</span>
                </li>
                <li className="flex items-start space-x-3">
                  <Check className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">600 manual scan credits/month</span>
                </li>
                <li className="flex items-start space-x-3">
                  <Check className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">AI relevance scoring</span>
                </li>
                <li className="flex items-start space-x-3">
                  <Check className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">Dashboard delivery</span>
                </li>
                <li className="flex items-start space-x-3">
                  <Check className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">Email delivery (Slack & Teams coming soon)</span>
                </li>
                <li className="flex items-start space-x-3">
                  <Check className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">Priority support</span>
                </li>
                <li className="flex items-start space-x-3">
                  <Check className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">Advanced analytics</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Additional Info */}
          <div className="text-center space-y-4">
            <p className="text-gray-600">
              Need more? Add-on packages starting at $25 for additional sources and credits
            </p>
            <div className="inline-flex items-center space-x-2 bg-yellow-100 rounded-full px-4 py-2">
              <Sparkles className="w-4 h-4 text-yellow-600" />
              <span className="text-sm font-medium text-yellow-700">
                Slack & Teams Coming Soon
              </span>
            </div>
            <p className="text-sm text-gray-500">
              Email delivery available now for Enterprise. Slack, Teams, and custom webhooks
              coming soon.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-cyan-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl sm:text-5xl font-bold text-white mb-8">
            Stay ahead of the curve
          </h2>
          <button
            onClick={() => {
              trackButtonClick('CTA Get Started');
              handleNavigation('/signup');
            }}
            className="group bg-white text-blue-600 px-8 py-4 rounded-lg font-semibold shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 inline-flex items-center space-x-2"
          >
            <span>Get Started</span>
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            {/* Company Info */}
            <div>
              <div className="flex items-center space-x-3 mb-4">
                <img
                  src="/ChatGPT_Image_Feb_21,_2026,_05_38_12_PM.png"
                  alt="WatchDog Logo"
                  className="w-10 h-10"
                />
                <span className="text-xl font-bold text-white">WatchDog</span>
              </div>
              <p className="text-sm text-gray-400">
                AI-powered business intelligence that keeps you informed and ahead
              </p>
            </div>

            {/* Product */}
            <div>
              <h4 className="text-white font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <a href="#features" className="hover:text-white transition-colors">
                    Features
                  </a>
                </li>
                <li>
                  <a href="#pricing" className="hover:text-white transition-colors">
                    Pricing
                  </a>
                </li>
                <li>
                  <a href="#use-cases" className="hover:text-white transition-colors">
                    Use Cases
                  </a>
                </li>
              </ul>
            </div>

            {/* Company */}
            <div>
              <h4 className="text-white font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <a href="#about" className="hover:text-white transition-colors">
                    About
                  </a>
                </li>
                <li>
                  <a href="#blog" className="hover:text-white transition-colors">
                    Blog
                  </a>
                </li>
                <li>
                  <a href="#careers" className="hover:text-white transition-colors">
                    Careers
                  </a>
                </li>
              </ul>
            </div>

            {/* Support */}
            <div>
              <h4 className="text-white font-semibold mb-4">Support</h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <a href="#help" className="hover:text-white transition-colors">
                    Help Center
                  </a>
                </li>
                <li>
                  <a href="#contact" className="hover:text-white transition-colors">
                    Contact
                  </a>
                </li>
                <li>
                  <a href="#privacy" className="hover:text-white transition-colors">
                    Privacy
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Border */}
          <div className="border-t border-gray-800 pt-8">
            <p className="text-center text-sm text-gray-400">
              © 2024 WatchDog. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
