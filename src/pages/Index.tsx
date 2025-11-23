import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Pill, ArrowRight, Shield, TrendingUp, Users } from "lucide-react";

const Index = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen gradient-soft">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16 md:py-24">
        <div className="text-center max-w-4xl mx-auto animate-fade-in">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl gradient-primary mb-6 shadow-card">
            <Pill className="w-10 h-10 text-white" />
          </div>

          <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6 leading-tight">
            Sistem Manajemen Apotek
            <span className="block gradient-primary bg-clip-text text-transparent mt-2">
              PregnaBot DevOps
            </span>
          </h1>

          <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Platform modern dan lengkap untuk mengelola apotek Anda dengan
            mudah, aman, dan efisien. Kelola stok, penjualan, pembelian, dan
            laporan dalam satu sistem terintegrasi.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button
              onClick={() => navigate("/login")}
              size="lg"
              className="gradient-primary hover:opacity-90 transition-smooth shadow-card text-lg px-8"
            >
              Mulai Sekarang
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button
              onClick={() => navigate("/login")}
              size="lg"
              variant="outline"
              className="text-lg px-8 border-2"
            >
              Pelajari Lebih Lanjut
            </Button>
          </div>
        </div>

        {/* Features Section */}
        <div className="grid md:grid-cols-3 gap-6 mt-20 max-w-5xl mx-auto">
          <div className="p-6 rounded-2xl gradient-card shadow-card hover:shadow-hover transition-smooth border border-border/50 animate-slide-up">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
              <Shield className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-xl font-semibold text-foreground mb-2">
              Keamanan Terjamin
            </h3>
            <p className="text-muted-foreground">
              Sistem wewenang lengkap dengan role-based access control untuk
              menjaga keamanan data apotek Anda.
            </p>
          </div>

          <div
            className="p-6 rounded-2xl gradient-card shadow-card hover:shadow-hover transition-smooth border border-border/50 animate-slide-up"
            style={{ animationDelay: "0.1s" }}
          >
            <div className="w-12 h-12 rounded-xl bg-success/10 flex items-center justify-center mb-4">
              <TrendingUp className="w-6 h-6 text-success" />
            </div>
            <h3 className="text-xl font-semibold text-foreground mb-2">
              Laporan Real-time
            </h3>
            <p className="text-muted-foreground">
              Dashboard interaktif dengan grafik penjualan, pembelian, dan
              laporan keuangan yang mudah dipahami.
            </p>
          </div>

          <div
            className="p-6 rounded-2xl gradient-card shadow-card hover:shadow-hover transition-smooth border border-border/50 animate-slide-up"
            style={{ animationDelay: "0.2s" }}
          >
            <div className="w-12 h-12 rounded-xl bg-warning/10 flex items-center justify-center mb-4">
              <Users className="w-6 h-6 text-warning" />
            </div>
            <h3 className="text-xl font-semibold text-foreground mb-2">
              Multi-User Support
            </h3>
            <p className="text-muted-foreground">
              Kelola tim apotek dengan sistem user management lengkap untuk
              admin, kasir, apoteker, dan TTK.
            </p>
          </div>
        </div>

        {/* CTA Section */}
        <div className="mt-20 text-center">
          <div className="inline-block p-8 rounded-2xl gradient-card shadow-card border border-border/50">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
              Siap Meningkatkan Efisiensi Apotek Anda?
            </h2>
            <p className="text-muted-foreground mb-6">
              Bergabunglah dengan apotek-apotek modern yang telah menggunakan
              PregnaBot
            </p>
            <Button
              onClick={() => navigate("/login")}
              size="lg"
              className="gradient-primary hover:opacity-90 transition-smooth shadow-card"
            >
              Daftar Gratis Sekarang
            </Button>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-border mt-20">
        <div className="container mx-auto px-4 py-8">
          <p className="text-center text-muted-foreground">
            © 2025 PregnaBot. Semua hak dilindungi.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
