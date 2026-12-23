import { useEffect, useMemo, useState } from "react";
import { Award, Check, Clipboard, Gauge, Image, MessageSquare, ShieldCheck, Sparkles, Star, Zap } from "lucide-react";

type ReviewItem = { id: string; category: string; title: string; prompt: string };
type ReviewState = { checked: Record<string, boolean>; reflection: string; showcase: string; rating: number };

const REVIEW_KEY = "unreal-academy-creator-review-v1";
const reviewItems: ReviewItem[] = [
  { id: "feel", category: "OYUNCU DENEYİMİ", title: "İlk 30 saniye anlaşılır mı?", prompt: "Yeni bir oyuncu ne yapacağını yardım almadan anlıyor mu?" },
  { id: "feedback", category: "OYUNCU DENEYİMİ", title: "Her aksiyon geri bildirim veriyor mu?", prompt: "Ses, animasyon, UI veya kamera ile eylemin sonucu hissediliyor mu?" },
  { id: "flow", category: "OYUNCU DENEYİMİ", title: "Akışta ölü zaman var mı?", prompt: "Oyuncu hedefe giderken gereksiz bekleme veya kafa karışıklığı yaşıyor mu?" },
  { id: "debug", category: "TEKNİK", title: "Print String temizlendi mi?", prompt: "Teslim build'inde geçici debug mesajları ve test aktörleri kaldı mı?" },
  { id: "perf", category: "TEKNİK", title: "Performans bütçesi kontrol edildi mi?", prompt: "FPS, draw call, texture memory ve Niagara maliyeti ölçüldü mü?" },
  { id: "save", category: "TEKNİK", title: "Kayıt ve yeniden açma test edildi mi?", prompt: "Oyuncu oyunu kapatıp açtığında kritik ilerlemesi korunuyor mu?" },
  { id: "light", category: "SUNUM", title: "Sahnenin tek bir görsel odağı var mı?", prompt: "Kamera ve ışıklar oyuncunun bakmasını istediğin noktayı destekliyor mu?" },
  { id: "audio", category: "SUNUM", title: "Ses katmanları okunabilir mi?", prompt: "Ambiyans, SFX ve müzik birbirini bastırmadan çalışıyor mu?" },
  { id: "capture", category: "SUNUM", title: "Üç güçlü ekran görüntüsü hazır mı?", prompt: "Projenin fikrini tek bakışta anlatan temiz karelerin var mı?" },
  { id: "pitch", category: "PORTFOLYO", title: "Tek cümlelik pitch hazır mı?", prompt: "Bu projeyi neden görmek isteyeceklerini bir cümlede söyleyebiliyor musun?" },
  { id: "breakdown", category: "PORTFOLYO", title: "Teknik breakdown yazıldı mı?", prompt: "Senin katkını ve öğrendiğin teknik problemi görünür kıldın mı?" },
  { id: "build", category: "PORTFOLYO", title: "Paylaşılabilir build var mı?", prompt: "Bir başkası projeyi indirip çalıştırabiliyor mu?" },
];

const emptyState: ReviewState = { checked: {}, reflection: "", showcase: "", rating: 0 };

function loadReview(): ReviewState {
  if (typeof window === "undefined") return emptyState;
  try {
    const value = JSON.parse(window.localStorage.getItem(REVIEW_KEY) ?? "null") as Partial<ReviewState> | null;
    return { checked: value?.checked ?? {}, reflection: value?.reflection ?? "", showcase: value?.showcase ?? "", rating: value?.rating ?? 0 };
  } catch { return emptyState; }
}

export function CreatorReviewCenter() {
  const [state, setState] = useState<ReviewState>(loadReview);
  const [copied, setCopied] = useState(false);
  const completed = reviewItems.filter(item => state.checked[item.id]).length;
  const score = Math.round((completed / reviewItems.length) * 100);
  const grouped = useMemo(() => reviewItems.reduce<Record<string, ReviewItem[]>>((result, item) => { (result[item.category] ??= []).push(item); return result; }, {}), []);
  const portfolioText = `UNREAL ACADEMY CASE STUDY\n${state.showcase || "Proje başlığı"}\n\nKalite skoru: ${score}/100\nYapımcı notu: ${state.reflection || "Bu projede öğrendiğim..."}\n\nKontrol: ${completed}/${reviewItems.length} kalite kriteri tamamlandı.`;

  useEffect(() => { window.localStorage.setItem(REVIEW_KEY, JSON.stringify(state)); }, [state]);

  async function copyPortfolio() {
    try { await navigator.clipboard.writeText(portfolioText); setCopied(true); window.setTimeout(() => setCopied(false), 1800); } catch { setCopied(false); }
  }

  return (
    <section className="creator-review" id="creator-review" aria-labelledby="creator-review-title">
      <div className="creator-review-heading">
        <div><p className="eyebrow"><ShieldCheck size={13} /> CREATOR REVIEW CENTER</p><h2 id="creator-review-title">Projen yayınlanmadan önce son kalite kapısı</h2><p>Milestone tamamlamak yetmez. Şimdi oyuncu deneyimini, teknik sağlamlığı ve portfolyo sunumunu birlikte puanla.</p></div>
        <div className="creator-score"><Gauge size={17} /><strong>{score}</strong><span>/ 100</span></div>
      </div>
      <div className="creator-review-grid">
        <div className="creator-checklist">
          {Object.entries(grouped).map(([category, items]) => <div className="review-category" key={category}><div className="review-category-title"><span>{category}</span><small>{items.filter(item => state.checked[item.id]).length}/{items.length}</small></div>{items.map(item => { const done = Boolean(state.checked[item.id]); return <button type="button" className={`review-item ${done ? "done" : ""}`} key={item.id} aria-pressed={done} onClick={() => setState(current => ({ ...current, checked: { ...current.checked, [item.id]: !done } }))}><span className="review-check">{done && <Check size={13} />}</span><span><strong>{item.title}</strong><small>{item.prompt}</small></span></button>; })}</div>)}
        </div>
        <aside className="creator-review-side">
          <div className="review-verdict"><div className="review-verdict-icon">{score >= 80 ? <Award size={20} /> : <Zap size={20} />}</div><span className="eyebrow">YAYINA HAZIRLIK</span><strong>{score >= 80 ? "Portfolyoya çıkabilir" : score >= 50 ? "Bir polish sprint daha" : "Temel kaliteyi güçlendir"}</strong><p>{score >= 80 ? "Artık ekran görüntülerini seçip projenin hikâyesini anlatabilirsin." : "En büyük etkiyi yaratacak üç kriteri kapat ve yeniden değerlendir."}</p></div>
          <label className="review-field"><span><Image size={14} /> Proje / case study başlığı</span><input placeholder="Örn. Signal Runner" value={state.showcase} onChange={event => setState(current => ({ ...current, showcase: event.target.value }))} maxLength={80} /></label>
          <label className="review-field"><span><MessageSquare size={14} /> Yapımcı notu</span><textarea rows={4} placeholder="Bu projede en zor neydi, nasıl çözdün?" value={state.reflection} onChange={event => setState(current => ({ ...current, reflection: event.target.value }))} maxLength={320} /></label>
          <div className="review-rating"><span><Star size={14} /> Kendi güven puanın</span><div>{[1, 2, 3, 4, 5].map(value => <button type="button" key={value} aria-label={`${value} yıldız`} className={state.rating >= value ? "active" : ""} onClick={() => setState(current => ({ ...current, rating: value }))}>★</button>)}</div></div>
          <button type="button" className="review-copy-button" onClick={copyPortfolio}><Clipboard size={14} /> {copied ? "Case study kopyalandı" : "Portfolyo özetini kopyala"}</button>
        </aside>
      </div>
      <div className="creator-review-footer"><Sparkles size={15} /><span>Kalite kontrolü tamamlandığında projen yalnızca yapılmış değil, anlatılabilir hale gelir.</span><strong>{completed === reviewItems.length ? "FULL REVIEW COMPLETE" : `${reviewItems.length - completed} kontrol kaldı`}</strong></div>
    </section>
  );
}
