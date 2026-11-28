
import { Bell, Search, CircleUserRound } from "lucide-react";

export default function Header() {
  return (
    <header className="top-header">
      <div className="header-search">
        <Search size={18} />
        <input
          type="text"
          placeholder="Search experiments..."
          aria-label="Search experiments"
        />
      </div>

      <div className="header-actions">
        <button className="icon-button" aria-label="Notifications">
          <Bell size={19} />
        </button>

        <div className="profile">
          <CircleUserRound size={27} />
          <div>
            <strong>Research Workspace</strong>
            <span>Data Scientist</span>
          </div>
        </div>
      </div>
    </header>
  );
}
