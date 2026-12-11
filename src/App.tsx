import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Browse from './pages/Browse';
import Categories from './pages/Categories';
import Repos from './pages/Repos';
import HowItWorks from './pages/HowItWorks';
import ToolDetail from './pages/ToolDetail';
import Profile from './pages/Profile';
import ComingSoon from './pages/ComingSoon';
import About from './pages/About';
import ManageTools from './pages/ManageTools';
import Compare from './pages/Compare';
import Privacy from './pages/Privacy';
import Terms from './pages/Terms';
import NotFound from './pages/NotFound';
import ScrollToTop from './components/ScrollToTop';
import RouteSeo from './components/RouteSeo';

export default function App() {
  return (
    <Router>
      <ScrollToTop />
      <RouteSeo />
      <div className="min-h-screen flex flex-col relative">
        <Navbar />
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/browse" element={<Browse />} />
            <Route path="/categories" element={<Categories />} />
            <Route path="/repos" element={<Repos />} />
            <Route path="/compare" element={<Compare />} />
            <Route path="/manage" element={<ManageTools />} />
            <Route path="/how-it-works" element={<HowItWorks />} />
            <Route path="/tool/:id" element={<ToolDetail />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/about" element={<About />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/coming-soon" element={<ComingSoon />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
}
