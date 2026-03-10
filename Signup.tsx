import DashboardLayout from '../components/DashboardLayout';
import { BookOpen, Search, Sparkles, Globe, Zap } from 'lucide-react';

export default function Documentation() {
  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto">
        <div className="bg-white border border-gray-200 shadow-sm">
          <div className="px-8 py-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-cyan-50">
            <div className="flex items-center space-x-3">
              <BookOpen className="w-8 h-8 text-blue-600" />
              <h1 className="text-3xl font-bold text-gray-900">Documentation</h1>
            </div>
          </div>

          <div className="px-8 py-8 space-y-8">
            <section>
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">What is WatchDog?</h2>
              <p className="text-gray-700 leading-relaxed text-lg">
                WatchDog is an AI-powered news scanner that monitors the entire internet for stories relevant to your business.
                Using a sophisticated combination of cutting-edge web search AI technologies including Perplexity, Tavily, Exa,
                and other advanced search APIs, WatchDog discovers, analyzes, and delivers the most important news from across
                the web directly to your dashboard.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 mb-6">How It Works</h2>
              <div className="space-y-6">
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-blue-100 flex items-center justify-center">
                    <Search className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Multi-API Parallel Scanning</h3>
                    <p className="text-gray-700 leading-relaxed">
                      WatchDog simultaneously queries multiple AI search engines to cast the widest possible net across
                      the internet. This parallel approach ensures comprehensive coverage and faster results.
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-cyan-100 flex items-center justify-center">
                    <Sparkles className="w-6 h-6 text-cyan-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">AI-Powered Relevance Scoring</h3>
                    <p className="text-gray-700 leading-relaxed">
                      Each discovered story is analyzed using advanced AI models that understand your business context,
                      industry, and monitoring goals. Stories are scored on a 1-10 scale to surface the most relevant content first.
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-green-100 flex items-center justify-center">
                    <Globe className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Global Coverage</h3>
                    <p className="text-gray-700 leading-relaxed">
                      From major news outlets to niche industry blogs, from social media discussions to academic publications,
                      WatchDog searches everywhere to ensure you never miss an important story.
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-purple-100 flex items-center justify-center">
                    <Zap className="w-6 h-6 text-purple-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Real-Time & Scheduled Scans</h3>
                    <p className="text-gray-700 leading-relaxed">
                      Run manual scans on-demand whenever you need the latest information, or set up automated scheduled
                      scans to receive regular updates without lifting a finger.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">Powered By Leading AI Technologies</h2>
              <div className="bg-gradient-to-br from-gray-50 to-blue-50 border border-gray-200 p-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                  <div>
                    <div className="text-lg font-semibold text-gray-900">Perplexity</div>
                    <div className="text-sm text-gray-600">AI Search</div>
                  </div>
                  <div>
                    <div className="text-lg font-semibold text-gray-900">Tavily</div>
                    <div className="text-sm text-gray-600">Web Intelligence</div>
                  </div>
                  <div>
                    <div className="text-lg font-semibold text-gray-900">Exa</div>
                    <div className="text-sm text-gray-600">Neural Search</div>
                  </div>
                  <div>
                    <div className="text-lg font-semibold text-gray-900">SerpAPI</div>
                    <div className="text-sm text-gray-600">Google News</div>
                  </div>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">Getting Started</h2>
              <ol className="space-y-3 text-gray-700 leading-relaxed">
                <li className="flex items-start">
                  <span className="font-semibold text-blue-600 mr-3">1.</span>
                  <span>Complete your onboarding to tell WatchDog about your business, industry, and monitoring goals</span>
                </li>
                <li className="flex items-start">
                  <span className="font-semibold text-blue-600 mr-3">2.</span>
                  <span>Configure your topics, keywords, and content types in Settings</span>
                </li>
                <li className="flex items-start">
                  <span className="font-semibold text-blue-600 mr-3">3.</span>
                  <span>Run your first scan from the Dashboard to see WatchDog in action</span>
                </li>
                <li className="flex items-start">
                  <span className="font-semibold text-blue-600 mr-3">4.</span>
                  <span>Set up scheduled scans to receive automated updates at your preferred frequency</span>
                </li>
              </ol>
            </section>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
