import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { User } from "@supabase/supabase-js";
import { MainLayout } from "@/components/layout/MainLayout";

import Index from "./pages/Index";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <MainLayout>{children}</MainLayout>;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/login" element={<Login />} />
          
          {/* Protected Routes */}
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/users" element={<ProtectedRoute><div className="p-6">Halaman Pengguna (Coming Soon)</div></ProtectedRoute>} />
          <Route path="/permissions" element={<ProtectedRoute><div className="p-6">Halaman Wewenang (Coming Soon)</div></ProtectedRoute>} />
          <Route path="/contacts" element={<ProtectedRoute><div className="p-6">Halaman Kontak (Coming Soon)</div></ProtectedRoute>} />
          <Route path="/products" element={<ProtectedRoute><div className="p-6">Halaman Produk (Coming Soon)</div></ProtectedRoute>} />
          <Route path="/purchases" element={<ProtectedRoute><div className="p-6">Halaman Pembelian (Coming Soon)</div></ProtectedRoute>} />
          <Route path="/sales" element={<ProtectedRoute><div className="p-6">Halaman Penjualan (Coming Soon)</div></ProtectedRoute>} />
          <Route path="/stock" element={<ProtectedRoute><div className="p-6">Halaman Stok (Coming Soon)</div></ProtectedRoute>} />
          <Route path="/expenses" element={<ProtectedRoute><div className="p-6">Halaman Biaya (Coming Soon)</div></ProtectedRoute>} />
          <Route path="/reports" element={<ProtectedRoute><div className="p-6">Halaman Laporan (Coming Soon)</div></ProtectedRoute>} />
          <Route path="/backup" element={<ProtectedRoute><div className="p-6">Halaman Backup (Coming Soon)</div></ProtectedRoute>} />
          <Route path="/settings" element={<ProtectedRoute><div className="p-6">Halaman Pengaturan (Coming Soon)</div></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><div className="p-6">Halaman Profil (Coming Soon)</div></ProtectedRoute>} />

          {/* Catch-all route */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
