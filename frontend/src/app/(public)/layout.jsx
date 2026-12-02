import Footer from "@/components/Footer";
import Header from "@/components/Header";

export default function PublicLayout({ children }) {
    return (
        <div className="relative min-h-screen">


                <Header />

                <main className="min-h-screen">
                    {children}
                </main>

                <Footer />
        </div>
    );
}
