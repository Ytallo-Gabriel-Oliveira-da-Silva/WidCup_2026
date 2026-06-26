import { useAdmin } from "@/contexts/AdminContext";
import { useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import { Upload, Trash2, CheckCircle, Archive } from "lucide-react";
import AdminLayout from "@/components/admin/AdminLayout";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

export default function AdminFiles() {
  const [, navigate] = useLocation();
  const { isAuthenticated, isLoading: authLoading } = useAdmin();
  const { data: files, refetch } = trpc.adminFiles.list.useQuery();
  const uploadMutation = trpc.adminFiles.upload.useMutation({
    onSuccess: () => { toast.success("Arquivo enviado com sucesso!"); refetch(); },
    onError: (e) => toast.error(e.message),
  });
  const deleteMutation = trpc.adminFiles.delete.useMutation({
    onSuccess: () => { toast.success("Arquivo removido."); refetch(); },
  });

  const [uploading, setUploading] = useState(false);
  const androidRef = useRef<HTMLInputElement>(null);
  const iosRef = useRef<HTMLInputElement>(null);
  const [androidVersion, setAndroidVersion] = useState("1.0.0");
  const [iosVersion, setIosVersion] = useState("1.0.0");

  useEffect(() => {
    if (!authLoading && !isAuthenticated) navigate("/admin/login");
  }, [isAuthenticated, authLoading, navigate]);

  const handleUpload = async (
    file: File,
    platform: "android" | "ios",
    version: string
  ) => {
    const ext = file.name.split(".").pop()?.toLowerCase() || "";
    const validExts: Record<string, string[]> = { android: ["apk", "aab"], ios: ["ipa"] };
    if (!validExts[platform].includes(ext)) {
      toast.error(`Arquivo inválido. Para ${platform}: ${validExts[platform].join(", ")}`);
      return;
    }

    setUploading(true);
    try {
      const buffer = await file.arrayBuffer();
      const uint8 = new Uint8Array(buffer);
      const base64 = btoa(Array.from(uint8).map(b => String.fromCharCode(b)).join(''));
      await uploadMutation.mutateAsync({
        platform,
        fileType: ext as "apk" | "aab" | "ipa",
        filename: file.name,
        version,
        fileData: base64,
        mimeType: file.type || "application/octet-stream",
      });
    } finally {
      setUploading(false);
    }
  };

  const statusBadge = (status: string) => {
    const map: Record<string, string> = {
      active: "bg-green-400/10 text-green-400",
      archived: "bg-gray-400/10 text-gray-400",
      deleted: "bg-red-400/10 text-red-400",
    };
    return (
      <span className={`text-xs px-2 py-0.5 rounded font-semibold ${map[status] || "bg-gray-400/10 text-gray-400"}`}>
        {status === "active" ? "Ativo" : status === "archived" ? "Arquivado" : "Deletado"}
      </span>
    );
  };

  return (
    <AdminLayout title="Uploads" subtitle="Gerenciar arquivos do aplicativo">
      {/* Upload Cards */}
      <div className="grid md:grid-cols-2 gap-6 mb-8">
        {/* Android */}
        <div className="bg-[#0d0d0d] border border-[#1f1f1f] rounded-xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-blue-400/10 rounded-xl flex items-center justify-center text-xl">🤖</div>
            <div>
              <h3 className="text-white font-bold">Android</h3>
              <p className="text-gray-500 text-xs">APK ou AAB</p>
            </div>
          </div>
          <div className="space-y-3">
            <div>
              <label className="text-gray-500 text-xs mb-1 block">Versão</label>
              <Input
                value={androidVersion}
                onChange={(e) => setAndroidVersion(e.target.value)}
                placeholder="1.0.0"
                className="bg-[#111] border-[#2a2a2a] text-white h-9 text-sm"
              />
            </div>
            <input
              ref={androidRef}
              type="file"
              accept=".apk,.aab"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleUpload(file, "android", androidVersion);
                e.target.value = "";
              }}
            />
            <Button
              onClick={() => androidRef.current?.click()}
              disabled={uploading}
              className="w-full bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 border border-blue-500/20 font-semibold"
            >
              <Upload className="w-4 h-4 mr-2" />
              {uploading ? "Enviando..." : "Selecionar arquivo Android"}
            </Button>
          </div>
        </div>

        {/* iOS */}
        <div className="bg-[#0d0d0d] border border-[#1f1f1f] rounded-xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-purple-400/10 rounded-xl flex items-center justify-center text-xl">🍎</div>
            <div>
              <h3 className="text-white font-bold">iOS</h3>
              <p className="text-gray-500 text-xs">IPA</p>
            </div>
          </div>
          <div className="space-y-3">
            <div>
              <label className="text-gray-500 text-xs mb-1 block">Versão</label>
              <Input
                value={iosVersion}
                onChange={(e) => setIosVersion(e.target.value)}
                placeholder="1.0.0"
                className="bg-[#111] border-[#2a2a2a] text-white h-9 text-sm"
              />
            </div>
            <input
              ref={iosRef}
              type="file"
              accept=".ipa"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleUpload(file, "ios", iosVersion);
                e.target.value = "";
              }}
            />
            <Button
              onClick={() => iosRef.current?.click()}
              disabled={uploading}
              className="w-full bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 border border-purple-500/20 font-semibold"
            >
              <Upload className="w-4 h-4 mr-2" />
              {uploading ? "Enviando..." : "Selecionar arquivo iOS"}
            </Button>
          </div>
        </div>
      </div>

      {/* Files Table */}
      <div className="bg-[#0d0d0d] border border-[#1f1f1f] rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[#1f1f1f]">
          <h3 className="text-white font-semibold text-sm">Histórico de Uploads</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#1f1f1f]">
                {["Plataforma", "Arquivo", "Versão", "Tamanho", "Status", "Data", "Ações"].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-gray-500 text-xs uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {files?.length === 0 && (
                <tr><td colSpan={7} className="text-center py-8 text-gray-500">Nenhum arquivo enviado</td></tr>
              )}
              {files?.map((file) => (
                <tr key={file.id} className="border-b border-[#1a1a1a] hover:bg-[#111] transition-colors">
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded font-semibold uppercase ${
                      file.platform === "android" ? "bg-blue-400/10 text-blue-400" : "bg-purple-400/10 text-purple-400"
                    }`}>
                      {file.platform}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-white font-medium">{file.filename}</td>
                  <td className="px-4 py-3 text-gray-400">v{file.version}</td>
                  <td className="px-4 py-3 text-gray-400">
                    {file.size ? `${(file.size / 1024 / 1024).toFixed(1)} MB` : "—"}
                  </td>
                  <td className="px-4 py-3">{statusBadge(file.status)}</td>
                  <td className="px-4 py-3 text-gray-500 whitespace-nowrap">
                    {new Date(file.uploadedAt).toLocaleString("pt-BR")}
                  </td>
                  <td className="px-4 py-3">
                    {file.status === "active" && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteMutation.mutate({ id: file.id })}
                        className="text-red-400 hover:text-red-300 hover:bg-red-400/10 h-7 px-2"
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}
