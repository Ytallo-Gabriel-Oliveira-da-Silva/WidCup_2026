import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Trophy, Lock, Eye, EyeOff, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function AdminLogin() {
  const [, navigate] = useLocation();
  const [key, setKey] = useState("");
  const [showKey, setShowKey] = useState(false);

  const { data: checkData, isLoading: checkLoading } = trpc.admin.check.useQuery();
  const loginMutation = trpc.admin.login.useMutation({
    onSuccess: () => {
      toast.success("Acesso autorizado!");
      navigate("/admin/dashboard");
    },
    onError: (err) => {
      toast.error(err.message || "Chave inválida.");
    },
  });

  useEffect(() => {
    if (!checkLoading && checkData?.authenticated) {
      navigate("/admin/dashboard");
    }
  }, [checkData, checkLoading, navigate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!key.trim()) return;
    loginMutation.mutate({ key: key.trim() });
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-4">
      {/* Background glow */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-green-500/5 rounded-full blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm relative"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Trophy className="w-8 h-8 text-green-400" />
            <span className="font-black text-2xl">WIDCUP <span className="text-green-400">2026</span></span>
          </div>
          <p className="text-gray-500 text-sm">Painel Administrativo</p>
        </div>

        {/* Card */}
        <div className="bg-[#0d0d0d] border border-[#1f1f1f] rounded-2xl p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-green-400/10 rounded-xl flex items-center justify-center">
              <Shield className="w-5 h-5 text-green-400" />
            </div>
            <div>
              <h2 className="text-white font-bold">Acesso Restrito</h2>
              <p className="text-gray-500 text-sm">Insira a chave administrativa</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <Input
                type={showKey ? "text" : "password"}
                value={key}
                onChange={(e) => setKey(e.target.value)}
                placeholder="Chave administrativa"
                className="bg-[#111] border-[#2a2a2a] text-white placeholder:text-gray-600 pl-10 pr-10 h-12"
                autoComplete="off"
                required
              />
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors"
              >
                {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <Button
              type="submit"
              disabled={loginMutation.isPending || !key.trim()}
              className="w-full bg-green-400 hover:bg-green-300 text-black font-bold h-12 rounded-xl transition-all"
            >
              {loginMutation.isPending ? "Verificando..." : "Acessar Painel"}
            </Button>
          </form>

          <p className="text-gray-600 text-xs text-center mt-4">
            Acesso exclusivo para administradores autorizados.
          </p>
        </div>

        <p className="text-center text-gray-700 text-xs mt-6">
          © {new Date().getFullYear()} WidCup 2026
        </p>
      </motion.div>
    </div>
  );
}
