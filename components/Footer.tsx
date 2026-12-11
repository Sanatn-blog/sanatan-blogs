import Link from "next/link";
import {
  Mail,
  Facebook,
  Twitter,
  Instagram,
  Youtube,
  Heart,
  ArrowUp,
  BookOpen,
  Users,
  PenTool,
  Star,
  ArrowRight,
  BookMarked,
  TrendingUp,
} from "lucide-react";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useSubscription } from "@/hooks/useSubscription";

export default function Footer() {
  const pathname = usePathname();
  const [email, setEmail] = useState("");
  const { subscribe, isSubmitting, message } = useSubscription();

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email.trim()) {
      return;
    }

    const result = await subscribe(email, "footer");
    if (result.success || result.alreadySubscribed || result.resubscribed) {
      setEmail("");
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="bg-gray-900 text-white">
      {/* Newsletter Section */}
      <div className="border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid gap-6 lg:grid-cols-2 lg:items-center lg:gap-16">
          <div>
            <h2 className="text-2xl font-bold">Get new articles by email</h2>
            <p className="mt-2 text-gray-300">
              Articles and updates from Sanatan Blogs. Unsubscribe anytime.
            </p>
          </div>

          <div>
            <form
              onSubmit={handleNewsletterSubmit}
              className="flex flex-col sm:flex-row gap-3"
            >
              <label htmlFor="footer-email" className="sr-only">
                Email address
              </label>
              <input
                id="footer-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                autoComplete="email"
                required
                disabled={isSubmitting}
                className="min-h-12 sm:flex-1 rounded-lg border border-gray-600 bg-gray-800 px-4 text-base text-white placeholder:text-gray-400 focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-400/40 disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={isSubmitting}
                className="min-h-12 rounded-lg bg-orange-700 px-6 font-semibold text-white transition-colors hover:bg-orange-800 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? "Subscribing..." : "Subscribe"}
              </button>
            </form>

            {message && (
              <p
                role="status"
                className={`mt-3 text-sm ${
                  message.includes("already subscribed") ||
                  message.includes("Thank you") ||
                  message.includes("Welcome back")
                    ? "text-green-300"
                    : "text-red-300"
                }`}
              >
                {message}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Ready to Share Your Story Section. Home and About have their own. */}
      {pathname !== "/" && pathname !== "/about" && (
      <div className="relative overflow-hidden bg-gradient-to-br from-gray-800 via-gray-900 to-black py-10 sm:py-12 md:py-16">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-1/4 left-1/4 w-40 h-40 bg-orange-400 rounded-full blur-3xl"></div>
          <div className="absolute bottom-1/4 right-1/4 w-32 h-32 bg-yellow-400 rounded-full blur-3xl"></div>
        </div>

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-10 md:gap-12 items-center">
            {/* Left Content */}
            <div className="text-center lg:text-left">
              <div className="flex justify-center lg:justify-start mb-4 sm:mb-6">
                <div className="relative">
                  <div className="w-16 h-16 sm:w-18 sm:h-18 md:w-20 md:h-20 bg-gradient-to-br from-orange-500 to-yellow-500 rounded-xl sm:rounded-2xl flex items-center justify-center shadow-2xl">
                    <PenTool className="h-8 w-8 sm:h-9 sm:w-9 md:h-10 md:w-10 text-white" />
                  </div>
                  <div className="absolute -top-2 -right-2 sm:-top-3 sm:-right-3 w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 bg-yellow-400 rounded-full flex items-center justify-center">
                    <Star className="h-3 w-3 sm:h-3.5 sm:w-3.5 md:h-4 md:w-4 text-gray-900" />
                  </div>
                </div>
              </div>

              <h3 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-4 sm:mb-6 leading-tight px-2 lg:px-0">
                Ready to Share Your{" "}
                <span className="bg-gradient-to-r from-orange-400 to-yellow-400 bg-clip-text text-transparent">
                  Story?
                </span>
              </h3>

              <p className="text-base sm:text-lg md:text-xl text-gray-300 mb-6 sm:mb-8 leading-relaxed px-2 lg:px-0">
                Join our community of spiritual writers and share your wisdom
                with fellow seekers. Your voice matters in spreading the
                timeless knowledge of Sanatan Dharma.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center lg:justify-start px-4 sm:px-0">
                <Link
                  href="/write-blog"
                  className="inline-flex items-center justify-center px-6 sm:px-8 py-3 sm:py-4 bg-gradient-to-r from-orange-500 to-yellow-500 text-white rounded-lg sm:rounded-xl text-sm sm:text-base font-bold hover:from-orange-600 hover:to-yellow-600 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                >
                  <PenTool className="mr-2 h-4 w-4 sm:h-5 sm:w-5" />
                  Start Writing
                  <ArrowRight className="ml-2 h-4 w-4 sm:h-5 sm:w-5" />
                </Link>
                <Link
                  href="/register"
                  className="inline-flex items-center justify-center px-6 sm:px-8 py-3 sm:py-4 border-2 border-orange-400 text-orange-400 rounded-lg sm:rounded-xl text-sm sm:text-base font-bold hover:bg-orange-400 hover:text-white transition-all duration-300"
                >
                  Join Community
                </Link>
              </div>
            </div>

            {/* Right Content - Benefits */}
            <div className="space-y-4 sm:space-y-6">
              <div className="bg-white/5 backdrop-blur-sm rounded-xl sm:rounded-2xl p-4 sm:p-6 border border-white/10">
                <div className="flex items-start space-x-3 sm:space-x-4">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-orange-500/20 rounded-lg sm:rounded-xl flex items-center justify-center flex-shrink-0">
                    <BookMarked className="h-5 w-5 sm:h-6 sm:w-6 text-orange-400" />
                  </div>
                  <div>
                    <h4 className="text-lg sm:text-xl font-semibold text-white mb-1 sm:mb-2">
                      Quality Content Platform
                    </h4>
                    <p className="text-sm sm:text-base text-gray-300">
                      Create beautiful, SEO-optimized articles with image
                      uploads and rich formatting.
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white/5 backdrop-blur-sm rounded-xl sm:rounded-2xl p-4 sm:p-6 border border-white/10">
                <div className="flex items-start space-x-3 sm:space-x-4">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-yellow-500/20 rounded-lg sm:rounded-xl flex items-center justify-center flex-shrink-0">
                    <Users className="h-5 w-5 sm:h-6 sm:w-6 text-yellow-400" />
                  </div>
                  <div>
                    <h4 className="text-lg sm:text-xl font-semibold text-white mb-1 sm:mb-2">
                      Engaged Community
                    </h4>
                    <p className="text-sm sm:text-base text-gray-300">
                      Connect with spiritual seekers and build
                      meaningful relationships.
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white/5 backdrop-blur-sm rounded-xl sm:rounded-2xl p-4 sm:p-6 border border-white/10">
                <div className="flex items-start space-x-3 sm:space-x-4">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-green-500/20 rounded-lg sm:rounded-xl flex items-center justify-center flex-shrink-0">
                    <TrendingUp className="h-5 w-5 sm:h-6 sm:w-6 text-green-400" />
                  </div>
                  <div>
                    <h4 className="text-lg sm:text-xl font-semibold text-white mb-1 sm:mb-2">
                      Grow Your Audience
                    </h4>
                    <p className="text-sm sm:text-base text-gray-300">
                      Reach readers worldwide and establish yourself as a
                      thought leader.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      )}

      {/* Main Footer Content */}
      <div className="py-8 sm:py-10 md:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            {/* Brand Section */}
            <div className="lg:col-span-1">
              <div className="flex items-center space-x-2 sm:space-x-3 mb-4 sm:mb-6">
                <div className="w-9 h-9 sm:w-10 sm:h-10 bg-orange-600 rounded-lg flex items-center justify-center">
                  <BookOpen className="h-5 w-5 text-white" />
                </div>
                <h3 className="text-xl sm:text-2xl font-bold">सनातन Blogs</h3>
              </div>

              <p className="text-sm sm:text-base text-gray-400 mb-4 sm:mb-6 leading-relaxed">
                A platform dedicated to sharing the timeless wisdom of Sanatan
                Dharma through authentic storytelling and meaningful
                conversations.
              </p>

              <div className="flex space-x-3 sm:space-x-4">
                <a
                  href="#"
                  aria-label="Facebook"
                  className="w-9 h-9 sm:w-10 sm:h-10 bg-gray-800 rounded-lg flex items-center justify-center hover:bg-blue-600 transition-colors"
                >
                  <Facebook className="h-4 w-4 sm:h-5 sm:w-5" />
                </a>
                <a
                  href="#"
                  aria-label="Twitter"
                  className="w-9 h-9 sm:w-10 sm:h-10 bg-gray-800 rounded-lg flex items-center justify-center hover:bg-blue-400 transition-colors"
                >
                  <Twitter className="h-4 w-4 sm:h-5 sm:w-5" />
                </a>
                <a
                  href="#"
                  aria-label="Instagram"
                  className="w-9 h-9 sm:w-10 sm:h-10 bg-gray-800 rounded-lg flex items-center justify-center hover:bg-pink-600 transition-colors"
                >
                  <Instagram className="h-4 w-4 sm:h-5 sm:w-5" />
                </a>
                <a
                  href="#"
                  aria-label="Youtube"
                  className="w-9 h-9 sm:w-10 sm:h-10 bg-gray-800 rounded-lg flex items-center justify-center hover:bg-red-600 transition-colors"
                >
                  <Youtube className="h-4 w-4 sm:h-5 sm:w-5" />
                </a>
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="text-lg font-semibold mb-6 text-orange-400">
                Explore
              </h4>
              <ul className="space-y-3">
                <li>
                  <Link
                    href="/blogs"
                    className="text-gray-400 hover:text-white transition-colors flex items-center space-x-2"
                  >
                    <BookOpen className="h-4 w-4" />
                    <span>All Blogs</span>
                  </Link>
                </li>
                <li>
                  <Link
                    href="/authors"
                    className="text-gray-400 hover:text-white transition-colors flex items-center space-x-2"
                  >
                    <Users className="h-4 w-4" />
                    <span>Authors</span>
                  </Link>
                </li>
                <li>
                  <Link
                    href="/write-blog"
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    Write Article
                  </Link>
                </li>
                <li>
                  <Link
                    href="/about"
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    About Us
                  </Link>
                </li>
              </ul>
            </div>

            {/* Categories */}
            <div>
              <h4 className="text-lg font-semibold mb-6 text-orange-400">
                Categories
              </h4>
              <ul className="space-y-3">
                <li>
                  <Link
                    href="/blogs?category=Spirituality"
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    Spirituality
                  </Link>
                </li>
                <li>
                  <Link
                    href="/blogs?search=yoga"
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    Yoga & Meditation
                  </Link>
                </li>
                <li>
                  <Link
                    href="/blogs?category=Philosophy"
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    Philosophy
                  </Link>
                </li>
                <li>
                  <Link
                    href="/blogs?category=Culture"
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    Culture & Traditions
                  </Link>
                </li>
                <li>
                  <Link
                    href="/blogs?category=Health"
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    Health & Wellness
                  </Link>
                </li>
              </ul>
            </div>

            {/* Contact & Support */}
            <div>
              <h4 className="text-lg font-semibold mb-6 text-orange-400">
                Support
              </h4>
              <ul className="space-y-3">
                <li>
                  <Link
                    href="/contact"
                    className="text-gray-400 hover:text-white transition-colors flex items-center space-x-2"
                  >
                    <Mail className="h-4 w-4" />
                    <span>Contact Us</span>
                  </Link>
                </li>
                <li>
                  <Link
                    href="/privacy"
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link
                    href="/terms"
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    Terms of Service
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="bg-gray-950 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="text-gray-400 text-center md:text-left">
              <div className="flex flex-col sm:flex-row items-center justify-center md:justify-start gap-2 sm:gap-1">
                <span>&copy; 2026 Sanatan Blogs. All rights reserved.</span>
                <span className="hidden sm:inline">•</span>
                <div className="flex items-center space-x-1">
                  <span>Made with</span>
                  <Heart className="h-4 w-4 text-red-500 fill-current" />
                  <span>for the community</span>
                </div>
              </div>
            </div>

            <button
              onClick={scrollToTop}
              className="bg-orange-600 hover:bg-orange-700 text-white p-3 rounded-full transition-colors shadow-lg"
              aria-label="Scroll to top"
            >
              <ArrowUp className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
