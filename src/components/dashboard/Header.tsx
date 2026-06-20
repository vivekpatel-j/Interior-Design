import { Home, Folder, Sparkles, Coins, Settings, Bell, LogOut } from "lucide-react";
import type { DashboardTabId } from "../../types/dashboard.types";

interface HeaderProps {
    activeProject: boolean;
    currentTab: DashboardTabId;
    setCurrentTab: (tab: DashboardTabId) => void;
    notificationsOpen: boolean;
    setNotificationsOpen: (open: boolean) => void;
    onLogoClick: () => void;
    onLogout: () => void;
}

const NAV_TABS: { id: DashboardTabId; label: string; icon: typeof Home }[] = [
    { id: "dashboard", label: "Dashboard", icon: Home },
    { id: "projects", label: "My Projects", icon: Folder },
    { id: "library", label: "Design Library", icon: Sparkles },
    { id: "pricing", label: "Pricing", icon: Coins },
    { id: "settings", label: "Settings", icon: Settings },
];

export default function Header({
    activeProject, currentTab, setCurrentTab,
    notificationsOpen, setNotificationsOpen,
    onLogoClick, onLogout,
}: HeaderProps) {
    return (
        <header className="sticky top-0 bg-white/80 backdrop-blur-md border-b border-[#EBE6DD] z-50 px-6 lg:px-12 py-3.5 flex items-center justify-between shadow-[0_2px_12px_rgba(197,168,128,0.03)]">
            <div className="flex items-center gap-3 cursor-pointer" onClick={onLogoClick}>
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#C5A880] to-[#E9DCC9] p-[1.5px]">
                    <div className="w-full h-full bg-white rounded-full flex items-center justify-center font-serif text-[#C5A880] font-black text-sm">α</div>
                </div>
                <div>
                    <span className="font-serif text-[15px] font-bold tracking-wider text-[#3D3A36] uppercase">
                        Atelier<span className="text-[#C5A880] font-normal font-serif italic">.studio</span>
                    </span>
                    <p className="text-[8px] tracking-[0.25em] text-[#9A938A] font-mono uppercase leading-none mt-0.5">Luxury Space Curator</p>
                </div>
            </div>

            {!activeProject && (
                <nav className="hidden md:flex items-center gap-1 bg-[#FAF8F5] p-1 rounded-full border border-[#EBE6DD]">
                    {NAV_TABS.map(tab => {
                        const Icon = tab.icon;
                        const isSel = currentTab === tab.id;
                        return (
                            <button key={tab.id} onClick={() => setCurrentTab(tab.id)}
                                className={`px-4 py-1.5 rounded-full flex items-center gap-2 text-xs font-medium tracking-wide transition-all ${isSel ? "bg-white text-[#C5A880] shadow-[0_2px_6px_rgba(197,168,128,0.12)] border border-[#EBE6DD]"
                                    : "text-[#7B746C] hover:text-[#3D3A36]"
                                    }`}>
                                <Icon className="w-3.5 h-3.5" /><span>{tab.label}</span>
                            </button>
                        );
                    })}
                </nav>
            )}

            <div className="flex items-center gap-3.5">
                <div className="relative">
                    <button onClick={() => setNotificationsOpen(!notificationsOpen)}
                        className="p-2 rounded-full hover:bg-[#FAF8F5] border border-stone-200 text-[#7B746C] transition-colors relative">
                        <Bell className="w-4 h-4" />
                        <span className="absolute top-1 right-1 w-2 h-2 bg-[#C5A880] rounded-full ring-2 ring-white" />
                    </button>
                    {notificationsOpen && (
                        <div className="absolute right-0 top-11 w-80 bg-white border border-[#EBE6DD] p-4 rounded-2xl shadow-xl z-50 space-y-3 text-xs">
                            <span className="font-serif text-[11px] uppercase tracking-wider text-[#C5A880] font-bold block border-b border-[#FAF8F5] pb-2">AI Smart Assistant Log</span>
                            <div className="space-y-2 max-h-48 overflow-y-auto">
                                <p className="text-[#3D3A36]">• <strong>Pacific Crest Villa</strong>: 3D Render shadow alignment recalibrated.</p>
                                <p className="text-[#3D3A36]">• <strong>Bel-Air Mansion</strong>: Perfect vector accuracy target achieved.</p>
                                <p className="text-[#3D3A36]">• Smart tips: Recommended wall shade for bedrooms is <strong>Alabaster Clay</strong>.</p>
                            </div>
                            <button onClick={() => setNotificationsOpen(false)}
                                className="w-full py-1.5 bg-[#FAF8F5] text-[#C5A880] rounded-lg text-[10px] font-mono tracking-wider font-bold">
                                DISMISS
                            </button>
                        </div>
                    )}
                </div>
                <div className="flex items-center gap-2 border-l border-stone-200 pl-3.5">
                    <div className="w-8 h-8 rounded-full bg-[#E9DCC9] border border-[#D9CBB6] flex items-center justify-center text-xs font-serif text-[#7B746C] font-semibold">DC</div>
                    <div className="hidden sm:block text-left">
                        <span className="text-[11px] block font-semibold text-[#3D3A36]">Dilip Chavda</span>
                        <span className="text-[9px] text-[#A39B92] block font-mono">Premium Creator</span>
                    </div>
                    <button onClick={onLogout}
                        className="p-1.5 text-stone-400 hover:text-red-500 rounded-lg hover:bg-stone-50 transition-colors" title="Logout">
                        <LogOut className="w-3.5 h-3.5" />
                    </button>
                </div>
            </div>
        </header>
    );
}