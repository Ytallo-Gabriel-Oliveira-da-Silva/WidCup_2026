import { useAdmin } from "@/contexts/AdminContext";
import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Save, Settings } from "lucide-react";
import AdminLayout from "@/components/admin/AdminLayout";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

export default function AdminSettings() {
  const [, navigate] = useLocation();
  const { isAuthenticated, isLoading: authLoading } = useAdmin();
  const { data: settings, refetch } = trpc.adminSettings.get.useQuery();
  const updateMutation = trpc.adminSettings.update.useMutation({
    onSuccess: () => { toast.success("Configurações salvas!"); refetch(); },
    onError: (e) => toast.error(e.message),
  });

  const [form, setForm] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!authLoading && !isAuthenticated) navigate("/admin/login");
  }, [isAuthenticated, authLoading, navigate]);

  useEffect(() => {
    if (settings) setForm(settings);
  }, [settings]);

  const handleSave = (keys: string[]) => {
    const subset = Object.fromEntries(keys.map((k) => [k, form[k] ?? ""]));
    updateMutation.mutate(subset);
  };

  const field = (key: string, label: string, placeholder?: string, type = "text") => (
    <div>
      <label className="text-gray-400 text-xs mb-1.5 block">{label}</label>
      <Input
        type={type}
        value={form[key] ?? ""}
        onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
        placeholder={placeholder}
        className="bg-[#111] border-[#2a2a2a] text-white placeholder:text-gray-600 h-10"
      />
    </div>
  );

  const Section = ({ title, children, keys }: { title: string; children: React.ReactNode; keys: string[] }) => (
    <div className="bg-[#0d0d0d] border border-[#1f1f1f] rounded-xl p-6 mb-5">
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-white font-semibold">{title}</h3>
        <Button
          size="sm"
          onClick={() => handleSave(keys)}
          disabled={updateMutation.isPending}
          className="bg-green-400 hover:bg-green-300 text-black font-bold text-xs h-8 px-4"
        >
          <Save className="w-3 h-3 mr-1" />
          Salvar
        </Button>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">{children}</div>
    </div>
  );

  return (
    <AdminLayout title="Configurações" subtitle="Personalizar o sistema">
      <Section title="Informações do App" keys={["app_name", "app_version", "domain", "developer_name", "developer_role"]}>
        {field("app_name", "Nome do Aplicativo", "WidCup 2026")}
        {field("app_version", "Versão", "1.0.0")}
        {field("domain", "Domínio do Site", "widcup.app")}
        {field("developer_name", "Nome do Desenvolvedor", "Ytallo Gabriel")}
        {field("developer_role", "Cargo do Desenvolvedor", "Desenvolvedor Full Stack")}
      </Section>

      <Section title="Textos da Landing Page" keys={["hero_title", "hero_subtitle"]}>
        {field("hero_title", "Título Principal", "A Copa do Mundo na palma da sua mão.")}
        {field("hero_subtitle", "Subtítulo", "Acompanhe todos os jogos ao vivo...")}
      </Section>

      <Section title="Sistema de Emails" keys={["email_from_name", "email_from_address"]}>
        {field("email_from_name", "Nome do Remetente", "WidCup 2026")}
        {field("email_from_address", "Email do Remetente", "noreply@widcup.app", "email")}
      </Section>

      <Section title="Redes Sociais" keys={["social_twitter", "social_instagram", "social_youtube", "social_tiktok"]}>
        {field("social_twitter", "Twitter / X", "https://twitter.com/widcup")}
        {field("social_instagram", "Instagram", "https://instagram.com/widcup")}
        {field("social_youtube", "YouTube", "https://youtube.com/@widcup")}
        {field("social_tiktok", "TikTok", "https://tiktok.com/@widcup")}
      </Section>

      <Section title="Versão do Sistema" keys={["system_version"]}>
        {field("system_version", "Versão do Sistema", "1.0.0")}
      </Section>
    </AdminLayout>
  );
}
