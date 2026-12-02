
import BuddyHeader from "@/components/buddy/BuddyHeader";
import BuddyFooter from "@/components/buddy/BuddyFooter";
import BuddyBottomNav from "@/components/buddy/BuddyBottomNav";

export default function BuddyLayout({ children }) {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">

      <BuddyHeader />

      <main className="w-full flex-1 pb-20 md:pb-0">
        {children}
      </main>

      <BuddyFooter />

      <BuddyBottomNav />

    </div>
  );
}
