import { useRef, useState } from "react";
import { AlertCircle, Check, Download, FileJson, RefreshCw, Upload } from "lucide-react";

const BACKUP_VERSION = 1;
const KEY_PREFIX = "unreal-academy-";

type BackupPayload = { schemaVersion: number; product: string; exportedAt: string; storage: Record<string, unknown> };

function collectStorage(): Record<string, unknown> {
  const storage: Record<string, unknown> = {};
  for (let index = 0; index < window.localStorage.length; index += 1) {
    const key = window.localStorage.key(index);
    if (!key?.startsWith(KEY_PREFIX)) continue;
    const raw = window.localStorage.getItem(key);
    if (raw === null) continue;
    try { storage[key] = JSON.parse(raw); } catch { storage[key] = raw; }
  }
  return storage;
}
function isValidBackup(value: unknown): value is BackupPayload {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<BackupPayload>;
  return candidate.product === "Unreal Academy" && typeof candidate.schemaVersion === "number" && !!candidate.storage && typeof candidate.storage === "object" && !Array.isArray(candidate.storage);
}

export function BackupCenter() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const exportBackup = () => {
    const payload: BackupPayload = { schemaVersion: BACKUP_VERSION, product: "Unreal Academy", exportedAt: new Date().toISOString(), storage: collectStorage() };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a"); link.href = url; link.download = `unreal-academy-backup-${new Date().toISOString().slice(0, 10)}.json`; link.click(); URL.revokeObjectURL(url);
    setMessage({ type: "success", text: `${Object.keys(payload.storage).length} yerel kayıt JSON olarak indirildi.` });
  };

  const importBackup = async (file: File) => {
    setBusy(true); setMessage(null);
    try {
      const parsed: unknown = JSON.parse(await file.text());
      if (!isValidBackup(parsed)) throw new Error("Bu dosya geçerli bir Unreal Academy yedeği değil.");
      if (parsed.schemaVersion > BACKUP_VERSION) throw new Error("Bu yedek sürümü mevcut uygulamadan daha yeni.");
      const entries = Object.entries(parsed.storage).filter(([key]) => key.startsWith(KEY_PREFIX));
      if (!entries.length) throw new Error("Yedekte aktarılabilir Unreal Academy kaydı bulunamadı.");
      entries.forEach(([key, value]) => window.localStorage.setItem(key, typeof value === "string" ? value : JSON.stringify(value)));
      setMessage({ type: "success", text: `${entries.length} kayıt içe aktarıldı. Güncel verileri görmek için sayfa yenilenecek.` });
      window.setTimeout(() => window.location.reload(), 650);
    } catch (error) { setMessage({ type: "error", text: error instanceof Error ? error.message : "Yedek okunamadı." }); } finally { setBusy(false); }
  };

  return <section className="panel backup-center" id="backup-center">
    <div className="section-heading"><div><p className="eyebrow"><FileJson size={13} /> JSON YEDEKLEME MERKEZİ</p><h2>Verini taşı, kaydını koru</h2><p className="section-subtitle">Ders ilerlemesi, notlar, timer, quiz, projeler, assessment ve koç geçmişi bu cihazdan JSON olarak alınabilir.</p></div><span className="backup-local">LOCAL / PRIVATE</span></div>
    <div className="backup-layout"><div className="backup-copy"><b>Ne aktarılır?</b><span>`unreal-academy-` ile başlayan tüm cihaz içi kayıtlar sürüm bilgisiyle paketlenir.</span><small>Yedek dosyası sunucuya gönderilmez. İçe aktarma mevcut aynı anahtarlardaki kayıtların üzerine yazar.</small></div><div className="backup-actions"><button className="outline-button" type="button" onClick={exportBackup}><Download size={14} /> JSON yedeği indir</button><button className="primary-button compact" type="button" onClick={() => fileInputRef.current?.click()} disabled={busy}><Upload size={14} /> {busy ? "Okunuyor..." : "JSON içe aktar"}</button><input ref={fileInputRef} className="visually-hidden" type="file" accept="application/json,.json" onChange={event => { const file = event.target.files?.[0]; if (file) void importBackup(file); event.target.value = ""; }} /></div></div>
    {message && <div className={`backup-message ${message.type}`} role="status">{message.type === "success" ? <Check size={15} /> : <AlertCircle size={15} />}<span>{message.text}</span>{message.type === "error" && <button className="text-button" onClick={() => setMessage(null)}><RefreshCw size={13} /> Kapat</button>}</div>}
  </section>;
}
