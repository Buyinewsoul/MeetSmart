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
        <Link href="/" className={`flex flex-col items-center ${isActive("/")}`}>
          <Home className="h-6 w-6" />
          <span className="text-xs mt-1">Home</span>
        </Link>
        <Link href="/meetings" className={`flex flex-col items-center ${isActive("/meetings")}`}>
          <Mic className="h-6 w-6" />
          <span className="text-xs mt-1">Meetings</span>
        </Link>
        <Link href="/settings" className={`flex flex-col items-center ${isActive("/settings")}`}>
          <User className="h-6 w-6" />
          <span className="text-xs mt-1">Profile</span>
        </Link>
      </div>
    </div>
  );
};

export default MobileNav;
