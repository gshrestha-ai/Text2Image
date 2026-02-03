import { Link, useLocation } from "react-router-dom";
import { Sparkles, Images } from "lucide-react";

export const Navbar = () => {
  const location = useLocation();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass" data-testid="navbar">
      <div className="max-w-7xl mx-auto px-6 md:px-12 lg:px-24">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link 
            to="/" 
            className="flex items-center gap-3 group"
            data-testid="logo-link"
          >
            <div className="w-10 h-10 rounded-full bg-[#2E4F4F] flex items-center justify-center transition-transform duration-300 group-hover:scale-110">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="font-heading text-xl font-semibold text-[#2C3333] tracking-tight">
              Inspire
            </span>
          </Link>

          {/* Navigation Links */}
          <div className="flex items-center gap-8">
            <Link
              to="/"
              className={`nav-link font-body text-sm font-medium ${
                location.pathname === "/" 
                  ? "text-[#2E4F4F] active" 
                  : "text-[#7D8484] hover:text-[#2E4F4F]"
              }`}
              data-testid="nav-create"
            >
              Create
            </Link>
            <Link
              to="/gallery"
              className={`nav-link font-body text-sm font-medium flex items-center gap-2 ${
                location.pathname === "/gallery" 
                  ? "text-[#2E4F4F] active" 
                  : "text-[#7D8484] hover:text-[#2E4F4F]"
              }`}
              data-testid="nav-gallery"
            >
              <Images className="w-4 h-4" />
              Gallery
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
