import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DollarSign, ShoppingCart, TrendingUp, AlertTriangle, Package, Calendar } from "lucide-react";

const Dashboard = () => {
  // Mock data - akan diganti dengan data real dari database
  const stats = [
    {
      title: "Total Penjualan",
      value: "Rp 45.250.000",
      icon: DollarSign,
      description: "+20.1% dari bulan lalu",
      color: "text-success",
      bgColor: "bg-success/10",
    },
    {
      title: "Pendapatan Bersih",
      value: "Rp 12.340.000",
      icon: TrendingUp,
      description: "+15.3% dari bulan lalu",
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
    {
      title: "Total Pembelian",
      value: "Rp 32.910.000",
      icon: ShoppingCart,
      description: "25 transaksi bulan ini",
      color: "text-blue-600",
      bgColor: "bg-blue-600/10",
    },
    {
      title: "Pembelian Jatuh Tempo",
      value: "Rp 5.500.000",
      icon: Calendar,
      description: "3 faktur jatuh tempo",
      color: "text-warning",
      bgColor: "bg-warning/10",
    },
    {
      title: "Total Biaya",
      value: "Rp 8.750.000",
      icon: AlertTriangle,
      description: "Biaya operasional bulan ini",
      color: "text-destructive",
      bgColor: "bg-destructive/10",
    },
    {
      title: "Produk Low Stock",
      value: "12 Produk",
      icon: Package,
      description: "Perlu restock segera",
      color: "text-orange-600",
      bgColor: "bg-orange-600/10",
    },
  ];

  const lowStockProducts = [
    { nama: "Paracetamol 500mg", stok: 15, minimal: 50 },
    { nama: "Amoxicillin 500mg", stok: 8, minimal: 30 },
    { nama: "Vitamin C 1000mg", stok: 22, minimal: 100 },
    { nama: "Obat Batuk Herbal", stok: 5, minimal: 25 },
  ];

  const expiringProducts = [
    { nama: "Paracetamol Syrup", tanggal: "2025-12-15", stok: 45 },
    { nama: "Antibiotik XYZ", tanggal: "2025-12-20", stok: 12 },
    { nama: "Vitamin B Complex", tanggal: "2026-01-05", stok: 30 },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Dashboard</h1>
        <p className="text-muted-foreground">Selamat datang di PregnaBot - Sistem Manajemen Apotek</p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card
              key={index}
              className="shadow-card hover:shadow-hover transition-smooth border-border/50 gradient-card"
            >
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                  <Icon className={`h-4 w-4 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">{stat.value}</div>
                <p className={`text-xs ${stat.color} mt-1`}>{stat.description}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Alerts Section */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Low Stock Alert */}
        <Card className="shadow-card border-border/50 gradient-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-warning">
              <Package className="h-5 w-5" />
              Peringatan Stok Produk
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {lowStockProducts.map((product, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 rounded-lg bg-warning/5 border border-warning/20"
                >
                  <div>
                    <p className="font-medium text-foreground">{product.nama}</p>
                    <p className="text-sm text-muted-foreground">
                      Minimal: {product.minimal} unit
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-warning">{product.stok}</p>
                    <p className="text-xs text-muted-foreground">tersisa</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Expiring Products */}
        <Card className="shadow-card border-border/50 gradient-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-5 w-5" />
              Produk Mendekati Kedaluwarsa
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {expiringProducts.map((product, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 rounded-lg bg-destructive/5 border border-destructive/20"
                >
                  <div>
                    <p className="font-medium text-foreground">{product.nama}</p>
                    <p className="text-sm text-muted-foreground">Stok: {product.stok} unit</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-destructive">{product.tanggal}</p>
                    <p className="text-xs text-muted-foreground">exp. date</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Placeholder */}
      <Card className="shadow-card border-border/50 gradient-card">
        <CardHeader>
          <CardTitle>Grafik Penjualan & Pembelian</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64 flex items-center justify-center bg-muted/30 rounded-lg border-2 border-dashed border-border">
            <p className="text-muted-foreground">Grafik akan ditampilkan di sini</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Dashboard;
