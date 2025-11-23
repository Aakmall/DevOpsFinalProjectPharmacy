import { NavLink } from "@/components/NavLink";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Users,
  Shield,
  Contact,
  Package,
  ShoppingCart,
  TrendingUp,
  Archive,
  DollarSign,
  FileText,
  Database,
  Settings,
  LogOut,
  Pill,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const menuItems = [
  { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard" },
  { icon: Users, label: "Pengguna", path: "/users" },
  { icon: Shield, label: "Wewenang", path: "/permissions" },
  { icon: Contact, label: "Kontak", path: "/contacts" },
  { icon: Package, label: "Produk", path: "/products" },
  { icon: ShoppingCart, label: "Pembelian", path: "/purchases" },
  { icon: TrendingUp, label: "Penjualan", path: "/sales" },
  { icon: Archive, label: "Stok", path: "/stock" },
  { icon: DollarSign, label: "Biaya", path: "/expenses" },
  { icon: FileText, label: "Laporan", path: "/reports" },
  { icon: Database, label: "Backup", path: "/backup" },
  { icon: Settings, label: "Pengaturan", path: "/settings" },
];

export const Sidebar = () => {
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleLogout = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;

      toast({
        title: "Logout Berhasil",
        description: "Sampai jumpa lagi!",
      });
      navigate("/");
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  return (
    <aside className="w-64 bg-sidebar border-r border-sidebar-border h-screen sticky top-0 flex flex-col shadow-soft">
      {/* Logo */}
      <div className="p-6 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center shadow-card">
            <Pill className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="font-bold text-sidebar-foreground">PregnaBot</h2>
            <p className="text-xs text-sidebar-foreground/70">Apotek Management</p>
          </div>
        </div>
      </div>

      {/* Menu Items */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-lg transition-smooth",
                "text-sidebar-foreground hover:bg-sidebar-accent"
              )}
              activeClassName="bg-sidebar-primary text-sidebar-primary-foreground font-medium shadow-soft"
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Logout Button */}
      <div className="p-4 border-t border-sidebar-border">
        <Button
          onClick={handleLogout}
          variant="ghost"
          className="w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground"
        >
          <LogOut className="w-5 h-5 mr-3" />
          Keluar
        </Button>
      </div>
    </aside>
  );
};
