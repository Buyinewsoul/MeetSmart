import { Link, useLocation } from "wouter";
import { Home, Mic, User } from "lucide-react";

const MobileNav = () => {
  const [location] = useLocation();

  const isActive = (path: string) => {
    return location === path ? "text-primary" : "text-gray-500";
  };

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t z-10">
      <div className="flex justify-around py-3">
        <Link href="/">
          <a className={`flex flex-col items-center ${isActive("/")}`}>
            <Home className="h-6 w-6" />
            <span className="text-xs mt-1">Home</span>
          </a>
        </Link>
        <Link href="/meetings">
          <a className={`flex flex-col items-center ${isActive("/meetings")}`}>
            <Mic className="h-6 w-6" />
            <span className="text-xs mt-1">Meetings</span>
          </a>
        </Link>
        <Link href="/settings">
          <a className={`flex flex-col items-center ${isActive("/settings")}`}>
            <User className="h-6 w-6" />
            <span className="text-xs mt-1">Profile</span>
          </a>
        </Link>
      </div>
    </div>
  );
};

export default MobileNav;
