import { Link, useLocation } from "wouter";
import { Mic, Home, Users, Settings } from "lucide-react";

interface SidebarProps {
  user: {
    name: string;
    email: string;
    avatar: string;
  };
}

const Sidebar = ({ user }: SidebarProps) => {
  const [location] = useLocation();

  const isActive = (path: string) => {
    return location === path ? "bg-blue-50 text-primary rounded-r-lg border-l-4 border-primary" : "text-gray-600 hover:bg-blue-50 hover:text-primary rounded-r-lg";
  };

  return (
    <aside className="w-64 bg-white shadow-md hidden md:block">
      <div className="p-4 border-b">
        <h1 className="text-xl font-bold text-primary flex items-center">
          <Mic className="h-6 w-6 mr-2" />
          VoiceNote
        </h1>
      </div>
      
      <nav className="mt-6">
        <ul>
          <li className="mb-1">
            <Link href="/">
              <a className={`flex items-center px-4 py-3 ${isActive("/")}`}>
                <Home className="h-5 w-5 mr-3" />
                Dashboard
              </a>
            </Link>
          </li>
          <li className="mb-1">
            <Link href="/meetings">
              <a className={`flex items-center px-4 py-3 ${isActive("/meetings")}`}>
                <Mic className="h-5 w-5 mr-3" />
                Meetings
              </a>
            </Link>
          </li>
          <li className="mb-1">
            <a href="#" className="flex items-center px-4 py-3 text-gray-600 hover:bg-blue-50 hover:text-primary rounded-r-lg">
              <Settings className="h-5 w-5 mr-3" />
              Settings
            </a>
          </li>
        </ul>
      </nav>
      
      <div className="mt-auto p-4 border-t absolute bottom-0 w-full">
        <div className="flex items-center">
          <img src={user.avatar} alt="User profile" className="w-8 h-8 rounded-full mr-3" />
          <div>
            <p className="text-sm font-medium">{user.name}</p>
            <p className="text-xs text-gray-500">{user.email}</p>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
