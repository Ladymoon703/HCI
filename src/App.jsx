import { AppProvider } from './context/AppContext'
import Header from './components/Header'
import Hero from './components/Hero'
import FeatureCards from './components/FeatureCards'
import DemoSection from './components/DemoSection'
import VideoSection from './components/VideoSection'
import AiShowcase from './components/AiShowcase'
import StatsSection from './components/StatsSection'
import Footer from './components/Footer'

function LandingPage() {
  return (
    <div className="min-h-screen bg-[#020617] text-slate-200 selection:bg-blue-500/30">
      <Header />
      <Hero />
      <FeatureCards />
      <DemoSection />
      <VideoSection />
      <AiShowcase />
      <StatsSection />
      <Footer />
    </div>
  )
}

export default function App() {
  return (
    <AppProvider>
      <LandingPage />
    </AppProvider>
  )
}
