import React from "react";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AppProvider } from "@/context/AppContext";
import { Button } from "@/components/ui/button";
import { Sun, Moon } from "lucide-react";
import Login from "@/pages/Login";
import ForgotPassword from "@/pages/ForgotPassword";
import DashboardLayout from "@/components/DashboardLayout";
import HomePage from "@/pages/HomePage";
import UsersPage from "@/pages/UsersPage";
import ConversionPage from "@/pages/ConversionPage";
import MovementsPage from "@/pages/MovementsPage";
import MovementForm from "@/components/MovementForm";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const ThemeToggleBtn = () => {
  const getInitial = () => {
    const saved = localStorage.getItem("theme");
    if (saved === "dark" || saved === "light") return saved;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  };
  const [theme, setTheme] = React.useState<string>(getInitial());
  React.useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") root.classList.add("dark");
    else root.classList.remove("dark");
    localStorage.setItem("theme", theme);
  }, [theme]);
  const toggle = () => setTheme((t) => (t === "dark" ? "light" : "dark"));
  return (
    <div className="fixed right-4 top-4 z-50">
      <Button variant="outline" size="icon" aria-label="Alternar tema" onClick={toggle}>
        {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      </Button>
    </div>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Sonner />
      <AppProvider>
        <BrowserRouter>
          <ThemeToggleBtn />
          <Routes>
            <Route path="/" element={<Login />} />
            <Route path="/forgot" element={<ForgotPassword />} />
            <Route path="/home" element={<DashboardLayout />}>
              <Route index element={<HomePage />} />
              <Route path="users" element={<UsersPage />} />
              <Route path="movements" element={<MovementsPage />} />
              <Route path="deposit" element={<MovementForm type="DEPOSIT" />} />
              <Route path="withdraw" element={<MovementForm type="WITHDRAW" />} />
              <Route path="conversion" element={<ConversionPage />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </AppProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
