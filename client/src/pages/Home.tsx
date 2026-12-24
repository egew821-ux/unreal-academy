import { useEffect, useMemo, useState } from "react";
import { trpc } from "@/lib/trpc";
import { startLogin } from "@/const";
import { useAuth } from "@/_core/hooks/useAuth";
import {
  ArrowRight,
  Award,
  BarChart3,
  Bell,
  BellRing,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronRight,
  CircleHelp,
  Clock3,
  Code2,
  Compass,
  Flame,
  FolderKanban,
  Gauge,
  Layers3,
  Menu,
  MoreHorizontal,
  Play,
  RotateCcw,
  Rocket,
  Save,
  Search,
  Settings2,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Target,
  Trophy,
  Wrench,
  X,
  Zap,
} from "lucide-react";
import {
  defaultExtendedLessonContent,
  extendedLessonContent,
  lessonDeepDive,
} from "../data/curriculum-content";
import { ProgressDashboard } from "../components/ProgressDashboard";
import {
  StudentTools,
  type QuizRecord,
  type StudyRecord,
} from "../components/StudentTools";
import { BlueprintChallenges } from "../components/BlueprintChallenges";
import { BlueprintMasterAcademy } from "../components/BlueprintMasterAcademy";
import { HorrorGameProgram } from "../components/HorrorGameProgram";
import { AssessmentCenter } from "../components/AssessmentCenter";
import { LearningCoach } from "../components/LearningCoach";
import { LearningAnalytics } from "../components/LearningAnalytics";
import { BackupCenter } from "../components/BackupCenter";
import { OptimizationCenter } from "../components/OptimizationCenter";
import { NodeEncyclopedia } from "../components/NodeEncyclopedia";
import { CreatorHub } from "../components/CreatorHub";
import { TroubleshootingCenter } from "../components/TroubleshootingCenter";
import { AdminPanel } from "../components/AdminPanel";
import { StudioRoadmap } from "../components/StudioRoadmap";
import { CreatorReviewCenter } from "../components/CreatorReviewCenter";
import { WeeklySprintPlanner } from "../components/WeeklySprintPlanner";
import { TodayCommandCenter } from "../components/TodayCommandCenter";
import { ResourceLibrary } from "../components/ResourceLibrary";

type Lesson = {
  id: string;
  title: string;
  module: string;
  duration: string;
  progress: number;
  accent: string;
  level: string;
  objective: string;
  explanation: string;
  steps: string[];
  tools: string[];
  next: string;
};
type NodeItem = {
  name: string;
  tr: string;
  category: string;
  description: string;
  inputs: string[];
  outputs: string[];
  example: string;
  mistake: string;
};
type QuizQuestion = {
  question: string;
  answers: string[];
  correct: number;
  explanation: string;
};

const lessons: Lesson[] = [
  {
    id: "intro-engine",
    title: "Unreal Engine 5'e hoş geldin",
    module: "Modül 1 · Unreal Engine'e Giriş",
    duration: "15 dk",
    progress: 0,
    accent: "cyan",
    level: "Başlangıç",
    objective:
      "Unreal Engine arayüzünü tanıyıp ilk projenin çalışma mantığını kavrayacaksın.",
    explanation:
      "Unreal Engine; seviyeler, Actor'lar, varlıklar ve gameplay sistemlerinin birlikte çalıştığı bir oyun geliştirme editörüdür. Proje klasörlerini düzenli tutmak, ileride içerik üretimini hızlandırır.",
    steps: [
      "Games kategorisinden Third Person şablonunu seç.",
      "Proje adını ve kaydedileceği klasörü belirle.",
      "Content Drawer, Outliner ve Details panellerini tanı.",
      "Play in Editor ile ilk testini çalıştır.",
    ],
    tools: [
      "Project Browser",
      "Content Drawer",
      "World Outliner",
      "Play in Editor",
    ],
    next: "Viewport kontrolleri",
  },
  {
    id: "viewport",
    title: "Viewport kontrolleri",
    module: "Modül 2 · Editör ve Sahne",
    duration: "12 dk",
    progress: 0,
    accent: "blue",
    level: "Başlangıç",
    objective: "Sahnede güvenli ve hızlı biçimde hareket edeceksin.",
    explanation:
      "Viewport, seviyeni üç boyutlu olarak düzenlediğin alandır. Sağ tık + WASD kamera hareketi, F ile seçili Actor'a odaklanma ve transform gizmosu temel çalışma alışkanlıklarıdır.",
    steps: [
      "Viewport'a sağ tıklayıp W, A, S, D ile hareket et.",
      "Bir Actor seçip F ile odaklan.",
      "Translate, Rotate ve Scale modlarını kısayollarla değiştir.",
      "Grid ve rotation snapping ayarlarını kontrol et.",
    ],
    tools: [
      "Viewport",
      "Transform Gizmo",
      "Grid Snapping",
      "World / Local Space",
    ],
    next: "Actor yerleştirme ve transform",
  },
  {
    id: "actors",
    title: "Actor yerleştirme ve transform",
    module: "Modül 3 · Level Design",
    duration: "20 dk",
    progress: 0,
    accent: "blue",
    level: "Başlangıç",
    objective:
      "Sahneye düzenli biçimde Actor yerleştirip transform değerlerini yöneteceksin.",
    explanation:
      "Actor, seviyeye yerleştirilebilen temel nesnedir. Location, Rotation ve Scale değerleri bir Actor'ın dünyadaki konumunu ve görünümünü belirler.",
    steps: [
      "Place Actors panelinden Static Mesh ekle.",
      "Details panelinde transform değerlerini düzenle.",
      "Alt tuşuyla kopya al ve snap ayarlarını kullan.",
      "Outliner klasörleriyle sahneyi grupla.",
    ],
    tools: ["Actor", "Static Mesh", "Details", "World Outliner"],
    next: "Material Editor'a giriş",
  },
  {
    id: "materials",
    title: "Material Editor'a giriş",
    module: "Modül 4 · Material Sistemi",
    duration: "24 dk",
    progress: 0,
    accent: "violet",
    level: "Başlangıç",
    objective:
      "Bir yüzeyin Base Color ve Roughness değerlerini kontrol edeceksin.",
    explanation:
      "Material, bir yüzeyin ışıkla nasıl etkileşeceğini tanımlar. Base Color rengi, Metallic metalik davranışı, Roughness ise yüzeyin ne kadar parlak veya mat görüneceğini kontrol eder.",
    steps: [
      "Content Drawer'da Material oluştur.",
      "Material Editor'da Constant3Vector ekle.",
      "Renk değerini Base Color pinine bağla.",
      "Material Instance oluşturarak parametreleri düzenle.",
    ],
    tools: ["Material Editor", "Base Color", "Metallic", "Roughness"],
    next: "Material Instance ve parametreler",
  },
  {
    id: "lighting",
    title: "Lighting ve Lumen temelleri",
    module: "Modül 5 · Lighting ve Rendering",
    duration: "26 dk",
    progress: 0,
    accent: "orange",
    level: "Başlangıç",
    objective:
      "Sahne ışıklarını kurup Lumen'ın dinamik aydınlatma davranışını test edeceksin.",
    explanation:
      "Unreal Engine 5'te Lumen, dinamik global illumination ve reflection sistemidir. Işık türünü, yoğunluğu ve renk sıcaklığını sahnenin amacıyla birlikte düşünmelisin.",
    steps: [
      "Directional Light ve Sky Atmosphere ekle.",
      "Lumen GI ayarını Project Settings'ten kontrol et.",
      "Exposure ve ışık yoğunluğunu dengeli ayarla.",
      "Farklı saat koşullarını Play in Editor'da karşılaştır.",
    ],
    tools: ["Directional Light", "Sky Atmosphere", "Lumen", "Exposure"],
    next: "Blueprint nedir?",
  },
  {
    id: "blueprint-intro",
    title: "Blueprint nedir?",
    module: "Modül 6 · Blueprint Temelleri",
    duration: "18 dk",
    progress: 0,
    accent: "cyan",
    level: "Başlangıç",
    objective: "Blueprint sınıflarını ve Event Graph mantığını anlayacaksın.",
    explanation:
      "Blueprint, Unreal Engine içinde C++ yazmadan görsel düğümlerle gameplay mantığı kurmanı sağlayan node tabanlı bir sistemdir. Event Graph, olayları ve fonksiyon çağrılarını birbirine bağladığın çalışma alanıdır.",
    steps: [
      "Content Drawer içinden Blueprint Class oluştur.",
      "Event Graph'a Event BeginPlay ekle.",
      "Bir değişken oluştur ve Get/Set düğümleriyle değerini yönet.",
      "Oyunu Play in Editor ile çalıştırıp akışı gözlemle.",
    ],
    tools: ["Blueprint Class", "Event Graph", "Event BeginPlay", "Get / Set"],
    next: "Branch ile koşullu akış",
  },
  {
    id: "input",
    title: "Enhanced Input ile oyuncu kontrolü",
    module: "Modül 7 · Input ve Gameplay",
    duration: "28 dk",
    progress: 0,
    accent: "cyan",
    level: "Orta",
    objective:
      "Modern Enhanced Input sistemiyle hareket ve etkileşim aksiyonları tanımlayacaksın.",
    explanation:
      "Enhanced Input, input mapping ve action asset'leriyle klavye, gamepad ve farklı cihazları aynı gameplay akışında yönetir.",
    steps: [
      "Input Action ve Input Mapping Context oluştur.",
      "Move ve Look action'larını karaktere bağla.",
      "Mapping Context'i BeginPlay'de local player'a ekle.",
      "Etkileşim action'ı ile bir Blueprint event'i tetikle.",
    ],
    tools: [
      "Enhanced Input",
      "Input Action",
      "Mapping Context",
      "Player Controller",
    ],
    next: "Event BeginPlay ve değişkenler",
  },
  {
    id: "beginplay",
    title: "Event BeginPlay ve değişkenler",
    module: "Modül 8 · Blueprint İleri Akışlar",
    duration: "22 dk",
    progress: 0,
    accent: "cyan",
    level: "Başlangıç",
    objective:
      "Oyun başladığında çalışan güvenilir bir başlangıç akışı kuracaksın.",
    explanation:
      "Event BeginPlay, Actor oyun dünyasına başladığında bir kez tetiklenir. Başlangıç değerlerini ayarlamak, referansları almak ve ilk UI durumunu kurmak için uygundur.",
    steps: [
      "Event BeginPlay node'unu Event Graph'a ekle.",
      "Boolean değişkeni varsayılan değerle oluştur.",
      "Set [VariableName] node'u ile başlangıç değerini ata.",
      "Print String ile akışın bir kez çalıştığını doğrula.",
    ],
    tools: ["Event BeginPlay", "Boolean", "Set [VariableName]", "Print String"],
    next: "Branch ile koşul kontrolü",
  },
  {
    id: "ui",
    title: "UMG ile temel kullanıcı arayüzü",
    module: "Modül 9 · UI ve UMG",
    duration: "25 dk",
    progress: 0,
    accent: "violet",
    level: "Orta",
    objective:
      "Oyuncuya sağlık ve görev bilgisini gösteren bir Widget kuracaksın.",
    explanation:
      "UMG, Unreal'ın User Interface sistemi ve Widget Blueprint çalışma alanıdır. UI mantığını görünümden ayırmak, büyüyen projelerde bakımı kolaylaştırır.",
    steps: [
      "Widget Blueprint oluştur ve Canvas Panel ekle.",
      "Progress Bar ve Text widget'larını yerleştir.",
      "Widget'ı Create Widget ile oluşturup Viewport'a ekle.",
      "Değerleri event veya binding ile güncelle.",
    ],
    tools: ["UMG", "Widget Blueprint", "Canvas Panel", "Progress Bar"],
    next: "Animation Blueprint'e giriş",
  },
  {
    id: "animation",
    title: "Animation Blueprint'e giriş",
    module: "Modül 10 · Karakter ve Animasyon",
    duration: "30 dk",
    progress: 0,
    accent: "violet",
    level: "Orta",
    objective: "Karakter hızına göre idle ve walk geçişleri kuracaksın.",
    explanation:
      "Animation Blueprint, karakterin hareket durumunu AnimGraph ve State Machine üzerinden görsel olarak yönetir.",
    steps: [
      "Skeletal Mesh için Animation Blueprint oluştur.",
      "Speed değişkenini Event Graph'ta güncelle.",
      "Idle/Walk state machine geçiş koşullarını yaz.",
      "Animasyon blend'ini Preview ve PIE'da test et.",
    ],
    tools: ["Animation Blueprint", "AnimGraph", "State Machine", "Blend Space"],
    next: "Niagara parçacıklarına giriş",
  },
  {
    id: "niagara",
    title: "Niagara ile parçacık efektleri",
    module: "Modül 11 · VFX ve Niagara",
    duration: "27 dk",
    progress: 0,
    accent: "orange",
    level: "Orta",
    objective:
      "Basit bir kıvılcım veya duman efektini Niagara ile sahneye ekleyeceksin.",
    explanation:
      "Niagara, parçacık simülasyonlarını modüler emitter ve system varlıklarıyla oluşturur. Performans için spawn rate ve bounds ayarları önemlidir.",
    steps: [
      "Niagara System oluştur ve emitter ekle.",
      "Spawn rate ve lifetime değerlerini ayarla.",
      "Sprite material ve renk modüllerini düzenle.",
      "System'i Actor veya Blueprint üzerinden tetikle.",
    ],
    tools: ["Niagara System", "Emitter", "Particle", "Bounds"],
    next: "Ses ve MetaSounds",
  },
  {
    id: "audio",
    title: "Ses ve MetaSounds temelleri",
    module: "Modül 12 · Ses Tasarımı",
    duration: "21 dk",
    progress: 0,
    accent: "orange",
    level: "Orta",
    objective:
      "Bir etkileşim sesini konumsal ve kontrollü biçimde oynatacaksın.",
    explanation:
      "MetaSounds, ses üretimini node tabanlı ve yüksek kontrolle tasarlamayı sağlar. Attenuation ayarları sesin dünyadaki mesafe davranışını belirler.",
    steps: [
      "Sound Wave veya MetaSound Source oluştur.",
      "Attenuation asset'i ile mesafe davranışını tanımla.",
      "Play Sound at Location node'unu kullan.",
      "Ses seviyesini ve concurrency sınırını test et.",
    ],
    tools: ["MetaSounds", "Sound Wave", "Attenuation", "Concurrency"],
    next: "AI ve davranış ağaçları",
  },
  {
    id: "ai",
    title: "AI Perception ve Behavior Tree",
    module: "Modül 13 · Yapay Zekâ",
    duration: "34 dk",
    progress: 0,
    accent: "red",
    level: "İleri",
    objective: "Oyuncuyu gören basit bir AI takip davranışı kuracaksın.",
    explanation:
      "AI Controller, Blackboard ve Behavior Tree birlikte çalışarak karar akışlarını yönetir. Perception sistemi duyular üzerinden veri üretir.",
    steps: [
      "AI Controller ve Blackboard oluştur.",
      "Sight sense ile oyuncu algısını tanımla.",
      "Blackboard'a hedef Actor anahtarı ekle.",
      "Behavior Tree'de Move To ve takip koşulunu kur.",
    ],
    tools: ["AI Controller", "Blackboard", "Behavior Tree", "AI Perception"],
    next: "Save Game ile kayıt",
  },
  {
    id: "save",
    title: "Save Game ile ilerleme kaydı",
    module: "Modül 14 · Sistemler ve Kayıt",
    duration: "29 dk",
    progress: 0,
    accent: "green",
    level: "İleri",
    objective:
      "Oyuncu ayarlarını ve basit görev durumunu Save Game asset'ine yazacaksın.",
    explanation:
      "Save Game sistemi, oyun oturumları arasında korunacak veriyi tanımlı bir sınıf üzerinden saklar. Kaydetme ve yükleme hatalarını test etmek gerekir.",
    steps: [
      "SaveGame sınıfı oluştur ve değişkenleri tanımla.",
      "Create Save Game Object ile varsayılan kayıt üret.",
      "Save Game to Slot ile slot'a yaz.",
      "Does Save Game Exist ve Load Game from Slot ile geri yükle.",
    ],
    tools: [
      "SaveGame",
      "Save Game to Slot",
      "Load Game from Slot",
      "Slot Name",
    ],
    next: "Packaging ve yayınlama",
  },
  {
    id: "packaging",
    title: "Packaging ve platform ayarları",
    module: "Modül 15 · Build ve Yayınlama",
    duration: "23 dk",
    progress: 0,
    accent: "blue",
    level: "Orta",
    objective:
      "Projenin test build'ini üretip platform ayarlarını kontrol edeceksin.",
    explanation:
      "Packaging, editör projesini çalıştırılabilir bir oyuna dönüştürür. Target platform, shipping/development konfigürasyonu ve cooking ayarları çıktıyı etkiler.",
    steps: [
      "Project Settings'te Maps & Modes değerlerini kontrol et.",
      "Packaging Settings'te platformu seç.",
      "Development build ile ilk paketini üret.",
      "Çıktıyı temiz bir makinede açıp logları kontrol et.",
    ],
    tools: ["Project Settings", "Packaging", "Cooking", "Development Build"],
    next: "Profiling ve optimizasyon",
  },
  {
    id: "optimization",
    title: "Profiling ve performans temelleri",
    module: "Modül 16 · Optimizasyon",
    duration: "31 dk",
    progress: 0,
    accent: "green",
    level: "İleri",
    objective:
      "Frame time ve draw call değerlerini ölçerek darboğazı bulacaksın.",
    explanation:
      "Optimizasyon varsayımla değil ölçümle yapılır. Stat Unit, Unreal Insights ve GPU Visualizer hangi sistemin maliyet ürettiğini anlamaya yardımcı olur.",
    steps: [
      "Stat Unit ile Game, Draw ve GPU sürelerini ölç.",
      "Unreal Insights trace alıp pahalı fonksiyonu bul.",
      "Texture, mesh ve shadow maliyetlerini ayrı test et.",
      "Değişiklikten önce ve sonra aynı senaryoyu karşılaştır.",
    ],
    tools: ["Stat Unit", "Unreal Insights", "GPU Visualizer", "Profiling"],
    next: "İlk bitirme projesi",
  },
  {
    id: "collision-interaction",
    title: "Collision ve Line Trace ile etkileşim",
    module: "Modül 3 · Level Design",
    duration: "24 dk",
    progress: 0,
    accent: "blue",
    level: "Başlangıç",
    objective: "Collision kanallarını ve kamera merkezli Line Trace akışını kullanarak güvenilir bir etkileşim hedefi bulacaksın.",
    explanation: "Etkileşim sistemlerinin temeli, oyuncunun neye baktığını güvenilir biçimde belirlemektir. Collision profile, trace channel ve Hit Result birlikte tasarlanmalıdır.",
    steps: [
      "Etkileşimli Actor için özel collision response ve Interactable etiketi tanımla.",
      "Kamera konumundan ileri doğru Line Trace by Channel gönder.",
      "Break Hit Result ile Hit Actor ve Impact Point değerlerini oku.",
      "Geçerli hedefte outline veya prompt göster; geçersiz hedefte temizle.",
    ],
    tools: ["Collision Preset", "Line Trace by Channel", "Break Hit Result", "Gameplay Tag"],
    next: "Material Editor'a giriş",
  },
  {
    id: "blueprint-functions",
    title: "Blueprint Functions ve arayüz tasarımı",
    module: "Modül 6 · Blueprint Temelleri",
    duration: "26 dk",
    progress: 0,
    accent: "cyan",
    level: "Orta",
    objective: "Tekrarlanan Blueprint akışlarını Function, Macro ve temiz input/output sözleşmeleriyle sadeleştireceksin.",
    explanation: "Büyüyen graph'larda okunabilirlik, yalnızca node sayısını azaltmak değil, sorumlulukları doğru sınırlar içinde tutmaktır. Function pure/impure davranışı ve veri akışı bilinçli seçilmelidir.",
    steps: [
      "Tekrarlanan kapı kontrol akışını bir Function içine taşı.",
      "Input ve output pinlerini isimlendir; gizli dış state kullanımını azalt.",
      "Pure Function ile execution gerektiren Function farkını test et.",
      "Bir Macro ile ortak debug akışını grupla ve graph okunabilirliğini karşılaştır.",
    ],
    tools: ["Function", "Macro", "Input/Output Pins", "Pure Function"],
    next: "Enhanced Input ile oyuncu kontrolü",
  },
  {
    id: "blueprint-communication",
    title: "Blueprint iletişimi: Interface ve Event Dispatcher",
    module: "Modül 8 · Blueprint İleri Akışlar",
    duration: "29 dk",
    progress: 0,
    accent: "cyan",
    level: "Orta",
    objective: "Blueprint sınıflarını Cast bağımlılığını büyütmeden Interface ve Event Dispatcher ile konuşturacaksın.",
    explanation: "Actor iletişimi doğrudan Cast zincirlerine bağlandığında sistem kırılganlaşır. Interface çağrıları ortak davranış sözleşmesi, Dispatcher'lar ise olay aboneliği sağlar.",
    steps: [
      "BPI_Interactable içinde Interact ve Get Interaction Text fonksiyonlarını tanımla.",
      "Kapı ve sandık Blueprint'lerinde aynı interface'i farklı davranışlarla uygula.",
      "Player Controller'ı belirli bir sınıfa Cast etmeden interface message gönder.",
      "Kapı açıldığında Dispatcher yayınla ve UI prompt'unu güvenli biçimde güncelle.",
    ],
    tools: ["Blueprint Interface", "Event Dispatcher", "Message Call", "Cast"],
    next: "Event BeginPlay ve değişkenler",
  },
  {
    id: "data-assets",
    title: "Struct, Data Table ve Data Asset ile veri tasarımı",
    module: "Modül 8 · Blueprint İleri Akışlar",
    duration: "32 dk",
    progress: 0,
    accent: "violet",
    level: "İleri",
    objective: "Gameplay verisini Blueprint graph'ına gömmek yerine yeniden kullanılabilir veri asset'leriyle yöneteceksin.",
    explanation: "Item, görev ve düşman değerleri çoğaldığında hard-coded değişkenler iterasyonu yavaşlatır. Struct ortak şemayı, Data Table satırları, Data Asset ise okunabilir tasarım paketini temsil eder.",
    steps: [
      "ItemData struct içinde ID, display name, icon ve value alanlarını tanımla.",
      "Data Table'a en az üç item satırı ekle ve Row Name kuralını belirle.",
      "Blueprint'te Get Data Table Row ile eksik satır sonucunu kontrol et.",
      "Bir Primary Data Asset ile tek bir item ailesini düzenleyip runtime'da oku.",
    ],
    tools: ["Struct", "Data Table", "Data Asset", "Get Data Table Row"],
    next: "UMG ile temel kullanıcı arayüzü",
  },
  {
    id: "ui-menus",
    title: "UMG menüleri, focus ve ekran akışı",
    module: "Modül 9 · UI ve UMG",
    duration: "27 dk",
    progress: 0,
    accent: "violet",
    level: "Orta",
    objective: "Pause, ayarlar ve geri dönüş akışlarını input mode ve klavye/gamepad focus kurallarıyla tamamlayacaksın.",
    explanation: "Bir menünün görünmesi yeterli değildir; oyuncu input'unun kime gittiği, focus'un nerede olduğu ve gameplay input'unun ne zaman kilitlendiği açıkça yönetilmelidir.",
    steps: [
      "WBP_PauseMenu içinde Resume, Settings ve Quit butonlarını oluştur.",
      "Set Input Mode Game and UI ile cursor ve focus davranışını ayarla.",
      "Pause Game açıldığında gameplay input'unun durduğunu, UI input'unun sürdüğünü test et.",
      "Gamepad ile butonlar arasında focus dolaşımını ve ESC geri dönüşünü doğrula.",
    ],
    tools: ["Widget Blueprint", "Set Input Mode", "Set Focus", "Pause Game"],
    next: "Animation Blueprint'e giriş",
  },
  {
    id: "animation-montages",
    title: "Animation Montage ve Anim Notify",
    module: "Modül 10 · Karakter ve Animasyon",
    duration: "31 dk",
    progress: 0,
    accent: "violet",
    level: "İleri",
    objective: "Saldırı veya etkileşim animasyonunu Montage slot'u ve Notify zamanlamasıyla gameplay event'ine bağlayacaksın.",
    explanation: "Locomotion State Machine sürekli hareketi yönetirken Montage, tek seferlik aksiyonlar için katmanlı bir oynatma yüzeyi sunar. Hasar anı gibi olaylar animasyon zaman çizelgesinden çıkabilir.",
    steps: [
      "Animasyon sekansını uygun Slot içine yerleştirip Montage oluştur.",
      "Karakterin Anim Instance'ında Montage Play çağrısını tetikle.",
      "Anim Notify ile hasar penceresi veya ses olayının tam zamanını işaretle.",
      "Montage blend in/out değerlerini değiştirerek locomotion geçişini yumuşat.",
    ],
    tools: ["Animation Montage", "Slot", "Anim Notify", "Montage Play"],
    next: "Niagara ile parçacık efektleri",
  },
  {
    id: "ai-patrol",
    title: "AI devriye, hedef kaybı ve algı debug",
    module: "Modül 13 · Yapay Zekâ",
    duration: "36 dk",
    progress: 0,
    accent: "red",
    level: "İleri",
    objective: "AI'nın devriye noktaları arasında hareket etmesini, oyuncuyu kaybedince son konumu araştırmasını ve algıyı debug etmesini sağlayacaksın.",
    explanation: "İyi bir AI yalnızca oyuncuyu gördüğünde tepki vermez; hedef kaybı, bekleme, geri dönüş ve algı sınırları da okunabilir bir durum makinesi oluşturur.",
    steps: [
      "Nav Mesh Bounds Volume ile yürünebilir alanı üret ve P tuşuyla kontrol et.",
      "PatrolPoints listesinden sıradaki hedefi seçip Move To ile devriye kur.",
      "Sight kaybolduğunda LastKnownLocation yaz ve kısa bir araştırma süresi başlat.",
      "AI Debugger ile perception, path ve Blackboard değerlerini canlı izle.",
    ],
    tools: ["Nav Mesh", "Move To", "AI Debugger", "LastKnownLocation"],
    next: "Save Game ile ilerleme kaydı",
  },
  {
    id: "save-versioning",
    title: "Save Game sürümleme ve güvenli migration",
    module: "Modül 14 · Sistemler ve Kayıt",
    duration: "30 dk",
    progress: 0,
    accent: "green",
    level: "İleri",
    objective: "Save Game şemasını değiştirirken eski kayıtları güvenli varsayılanlarla açacak bir sürümleme yaklaşımı kuracaksın.",
    explanation: "Oyuncunun kayıt dosyası oyunun mevcut class'ından daha eski olabilir. SchemaVersion alanı, eksik alanları doldurmak ve yeni sürüme kontrollü geçmek için basit ama kritik bir sözleşmedir.",
    steps: [
      "SaveGame sınıfına SchemaVersion ve MigrationFlags alanlarını ekle.",
      "Load sonrası sürümü kontrol et; eski kayıt için eksik alanlara varsayılan ata.",
      "Slot yazımını geçici slot'a yapıp başarıdan sonra ana slotu değiştirme yaklaşımını tasarla.",
      "Bozuk kayıt, eksik alan ve yeni sürüm senaryolarını ayrı test slot'larında doğrula.",
    ],
    tools: ["SaveGame", "SchemaVersion", "Migration", "Slot Validation"],
    next: "Packaging ve platform ayarları",
  },
];
const lessonEvidence: Record<
  string,
  {
    prerequisites: string;
    deliverable: string;
    commonMistakes: string[];
    sources: { label: string; url: string }[];
  }
> = {
  "intro-engine": {
    prerequisites: "Unreal Engine 5 ve Epic Games Launcher kurulumu.",
    deliverable:
      "Third Person şablonundan açılan projede PIE ile çalışan bir başlangıç sahnesi.",
    commonMistakes: [
      "Proje klasörünü OneDrive gibi senkron klasörde tutmak.",
      "PIE yerine yalnızca editör görünümünü test etmek.",
    ],
    sources: [
      {
        label: "Epic Games · General Essentials",
        url: "https://dev.epicgames.com/community/learning/paths/1dd/unreal-engine-general-essentials",
      },
      {
        label: "Epic Games · Games Essentials",
        url: "https://dev.epicgames.com/community/learning/paths/8rL/games-essentials-for-unreal-engine",
      },
    ],
  },
  viewport: {
    prerequisites: "Bir UE5 projesi ve temel editör pencereleri.",
    deliverable:
      "Sahnede seçili Actor’a odaklanılmış, snapping ayarları kontrollü bir çalışma alanı.",
    commonMistakes: [
      "World ve Local transform uzayını karıştırmak.",
      "Snap ayarlarını kapalı bırakıp hassas yerleşim beklemek.",
    ],
    sources: [
      {
        label: "Epic Games · General Essentials",
        url: "https://dev.epicgames.com/community/learning/paths/1dd/unreal-engine-general-essentials",
      },
    ],
  },
  actors: {
    prerequisites: "Viewport ve Content Drawer kullanımı.",
    deliverable:
      "En az üç düzenlenmiş Static Mesh Actor ve temizlenmiş Outliner klasörü.",
    commonMistakes: [
      "Actor transform değerlerini Details yerine rastgele sürüklemek.",
      "Pivot ve collision davranışını test etmemek.",
    ],
    sources: [
      {
        label: "Epic Games · Quickstart",
        url: "https://dev.epicgames.com/community/learning/courses/pGR/unreal-engine-quickstart",
      },
    ],
  },
  materials: {
    prerequisites: "Static Mesh yerleştirme ve temel renk bilgisi.",
    deliverable:
      "Parametreli bir Material Parent ve en az iki Material Instance.",
    commonMistakes: [
      "Metallic ve Roughness değerlerini her yüzeyde 1 yapmak.",
      "Instance yerine parent materyali sürekli değiştirmek.",
    ],
    sources: [
      {
        label: "Epic Games · Introduction to Materials",
        url: "https://dev.epicgames.com/community/learning/courses/VRo/unreal-engine-introduction-to-materials",
      },
    ],
  },
  lighting: {
    prerequisites: "Sahne, kamera ve temel material kurulumu.",
    deliverable:
      "Directional Light, Sky Atmosphere ve Lumen ile karşılaştırılmış iki aydınlatma durumu.",
    commonMistakes: [
      "Exposure değerini ışık yoğunluğuyla telafi etmek.",
      "Lumen’ın her platformda aynı maliyete sahip olduğunu varsaymak.",
    ],
    sources: [
      {
        label: "Epic Games · Introduction to Lighting",
        url: "https://dev.epicgames.com/community/learning/courses/651/unreal-engine-introduction-to-lighting",
      },
      {
        label: "Epic Games · UE5.0 Release Notes",
        url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-engine-5.0-release-notes?application_version=5.0",
      },
    ],
  },
  "blueprint-intro": {
    prerequisites: "UE5 editöründe Content Drawer ve Actor kullanımı.",
    deliverable:
      "Bir Blueprint Actor içinde BeginPlay, değişken ve Print String akışı.",
    commonMistakes: [
      "Exec kablosu ile data pinini ayırt edememek.",
      "Blueprint’i Compile etmeden PIE testine geçmek.",
    ],
    sources: [
      {
        label: "Epic Games · Blueprint Visual Scripting",
        url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/blueprint-visual-scripting?application_version=4.27",
      },
      {
        label: "Epic Games · Blueprint Introduction",
        url: "https://dev.epicgames.com/community/learning/courses/55M/unreal-engine-blueprint-introduction",
      },
    ],
  },
  input: {
    prerequisites: "Blueprint Event Graph ve Player Controller temelleri.",
    deliverable:
      "Move veya Interact Input Action’ı Mapping Context üzerinden çalışan karakter akışı.",
    commonMistakes: [
      "Mapping Context’i local player’a eklememek.",
      "Started, Triggered ve Completed durumlarını aynı amaçla kullanmak.",
    ],
    sources: [
      {
        label: "Epic Games · UE5.2 Release Notes",
        url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-engine-5.2-release-notes?application_version=5.2",
      },
    ],
  },
  ui: {
    prerequisites: "Blueprint değişkenleri ve temel gameplay event’leri.",
    deliverable:
      "Create Widget ve Add to Viewport ile görünen, oyun verisini gösteren bir Widget Blueprint.",
    commonMistakes: [
      "Widget oluşturup Viewport’a eklememek.",
      "Her frame pahalı binding kullanmak.",
    ],
    sources: [
      {
        label: "Epic Games · UMG and Blueprints",
        url: "https://dev.epicgames.com/community/learning/courses/X0R/unreal-engine-creating-user-interfaces-with-umg-and-blueprints",
      },
      {
        label: "Epic Games · UE5.0 Release Notes",
        url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-engine-5.0-release-notes?application_version=5.0",
      },
    ],
  },
  niagara: {
    prerequisites: "Actor yerleştirme ve material instance bilgisi.",
    deliverable:
      "Sahne ışığına tepki veren ve en az bir parametresi dışarı açılmış Niagara System.",
    commonMistakes: [
      "Bounds değerlerini küçültüp parçacıkları erken kırpmak.",
      "Spawn rate’i ölçmeden yükseltmek.",
    ],
    sources: [
      {
        label: "Epic Games · Niagara Introduction",
        url: "https://dev.epicgames.com/community/learning/courses/RlA/unreal-engine-niagara-introduction",
      },
    ],
  },
  audio: {
    prerequisites: "Blueprint event’leri ve sahneye Actor yerleştirme.",
    deliverable:
      "Konumsal attenuation kullanan tetiklenebilir bir MetaSound/Sound akışı.",
    commonMistakes: [
      "Attenuation olmadan mesafe davranışı beklemek.",
      "Ses concurrency sınırlarını test etmemek.",
    ],
    sources: [
      {
        label: "Epic Games · UE5.0 Release Notes",
        url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-engine-5.0-release-notes?application_version=5.0",
      },
    ],
  },
  "collision-interaction": {
    prerequisites: "Actor yerleştirme, temel collision ayarları ve Blueprint event akışı.",
    deliverable: "Kapı ve sandığı ayırt eden, hedef değişiminde prompt güncelleyen Line Trace etkileşimi.",
    commonMistakes: ["Trace channel response ayarını kontrol etmemek.", "Geçersiz Hit Actor sonrası eski prompt'u temizlememek."],
    sources: [{ label: "Epic Games · Collision and Physics", url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/collision-in-unreal-engine" }],
  },
  "blueprint-functions": {
    prerequisites: "Event Graph, değişkenler ve temel execution/data pinleri.",
    deliverable: "İki farklı durumda kullanılan, açık input/output sözleşmesine sahip Blueprint Function.",
    commonMistakes: ["Function içine gereğinden fazla global state taşımak.", "Pure Function ile yan etkili gameplay işlemi yapmak."],
    sources: [{ label: "Epic Games · Blueprint Functions", url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/blueprint-functions-in-unreal-engine" }],
  },
  "blueprint-communication": {
    prerequisites: "Blueprint class, Cast ve Event Dispatcher temelleri.",
    deliverable: "Kapı ve sandığın ortak Blueprint Interface ile çalıştığı, UI'nın Dispatcher ile güncellendiği akış.",
    commonMistakes: ["Interface message yerine her yerde somut sınıfa Cast etmek.", "Dispatcher'ı birden fazla kez bind ederek çift event üretmek."],
    sources: [{ label: "Epic Games · Blueprint Interfaces", url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/blueprint-interfaces-in-unreal-engine" }],
  },
  "data-assets": {
    prerequisites: "Blueprint değişkenleri, Struct mantığı ve Content Browser kullanımı.",
    deliverable: "Graph değiştirmeden yeni item eklenebilen Data Table tabanlı pickup prototipi.",
    commonMistakes: ["Row Name değerlerini benzersiz tutmamak.", "Eksik satır sonucunu kontrol etmeden veriyi kullanmak."],
    sources: [{ label: "Epic Games · Data Driven Gameplay Elements", url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/data-driven-gameplay-elements-in-unreal-engine" }],
  },
  "ui-menus": {
    prerequisites: "UMG Widget Blueprint, Enhanced Input ve temel Player Controller akışı.",
    deliverable: "Klavye ve gamepad ile kullanılabilen, pause/resume/focus akışı tamamlanmış menü.",
    commonMistakes: ["Pause sırasında input mode'u geri yüklememek.", "İlk focus widget'ını atlamayıp gamepad testini yapmamak."],
    sources: [{ label: "Epic Games · UMG UI Designer", url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/umg-ui-designer" }],
  },
  "animation-montages": {
    prerequisites: "Skeletal Mesh, Animation Blueprint ve temel State Machine kurulumu.",
    deliverable: "Anim Notify ile tek bir hit event'i üreten, locomotion'a dönen Montage saldırısı.",
    commonMistakes: ["Montage Slot ile AnimGraph Slot node'unu eşleştirmemek.", "Hasarı input event'inde verip animasyon zamanını yok saymak."],
    sources: [{ label: "Epic Games · Animation Montages", url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/animation-montage-in-unreal-engine" }],
  },
  "ai-patrol": {
    prerequisites: "AI Controller, Blackboard, Behavior Tree ve AI Perception temelleri.",
    deliverable: "Devriye, takip, son konum araştırması ve devriyeye dönüş davranışlarına sahip AI.",
    commonMistakes: ["Nav Mesh'i yeniden oluşturmadan Move To test etmek.", "Hedef kaybında Blackboard TargetActor değerini temizlememek."],
    sources: [{ label: "Epic Games · AI Debugging", url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/ai-debugging-in-unreal-engine" }],
  },
  "save-versioning": {
    prerequisites: "Save Game slot, Load/Save akışı ve temel veri doğrulama.",
    deliverable: "v1 kayıtlarını v2 şemasına güvenli varsayılanlarla taşıyan migration akışı.",
    commonMistakes: ["SchemaVersion alanı olmadan eski kayıt varsaymak.", "Başarısız yazımda ana slotu doğrudan ezmek."],
    sources: [{ label: "Epic Games · Saving and Loading Your Game", url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/saving-and-loading-your-game-in-unreal-engine" }],
  },
  optimization: {
    prerequisites: "Çalışan bir test sahnesi ve tekrarlanabilir test adımı.",
    deliverable:
      "Aynı senaryonun önce/sonra Stat Unit veya Insights ölçüm karşılaştırması.",
    commonMistakes: [
      "Ölçmeden optimizasyon yapmak.",
      "CPU, GPU ve draw maliyetlerini tek bir sayı sanmak.",
    ],
    sources: [
      {
        label: "Epic Games · Optimization Tools",
        url: "https://dev.epicgames.com/community/learning/courses/d00/unreal-engine-optimization-examining-tools-and-techniques",
      },
    ],
  },
};
const defaultEvidence = {
  prerequisites: "Önceki modülün temel kavramları.",
  deliverable:
    "Ders adımlarını tamamlayan ve PIE/Preview ile doğrulanan küçük bir prototip.",
  commonMistakes: [
    "Compile/Save adımlarını atlamak.",
    "Sonucu yalnızca editörde görüp oyun içinde test etmemek.",
  ],
  sources: [
    {
      label: "Epic Games · Games Essentials",
      url: "https://dev.epicgames.com/community/learning/paths/8rL/games-essentials-for-unreal-engine",
    },
  ],
};

const nodes: NodeItem[] = [
  {
    name: "Branch",
    tr: "Koşul düğümü",
    category: "Flow Control",
    description:
      "Bir Boolean değerine göre execution akışını True veya False çıkışına yönlendirir.",
    inputs: ["Exec", "Condition (Boolean)"],
    outputs: ["True Exec", "False Exec"],
    example: "Fener açık mı? True ise ışığı kapat, False ise aç.",
    mistake: "Condition pinine Boolean bağlamadan Branch kullanmaya çalışmak.",
  },
  {
    name: "Event BeginPlay",
    tr: "Oyun başlangıcı olayı",
    category: "Events",
    description:
      "Actor oyun dünyasına ilk kez başladığında bir kez tetiklenir.",
    inputs: ["Yok; event node'dur"],
    outputs: ["Exec"],
    example: "Başlangıçta sağlık değerini 100 yapmak.",
    mistake:
      "Her frame çalışacağını sanmak; sürekli işlemler için Tick kullanılır ama dikkatli ölçülmelidir.",
  },
  {
    name: "Get Player Character",
    tr: "Oyuncu karakterini al",
    category: "Actor",
    description:
      "Belirtilen Player Index için oyuncunun Character referansını döndürür.",
    inputs: ["Player Index"],
    outputs: ["Return Value (Character)"],
    example: "Oyuncuya envanter bileşeninden erişmek.",
    mistake:
      "Return Value'yu doğru Character sınıfına Cast etmeden özel değişkenlere erişmeye çalışmak.",
  },
  {
    name: "Line Trace By Channel",
    tr: "Kanal üzerinden ışın izleme",
    category: "Collision",
    description:
      "Start ve End noktaları arasında bir çarpışma kanalı üzerinden tek bir ışın gönderir.",
    inputs: ["Start", "End", "Trace Channel", "Actors to Ignore"],
    outputs: ["Return Value", "Out Hit"],
    example:
      "Kamera merkezinden kapıya ışın gönderip etkileşim hedefini bulmak.",
    mistake:
      "Start ve End noktalarını aynı vermek veya Collision ayarlarını kontrol etmemek.",
  },
  {
    name: "Set [VariableName]",
    tr: "Değişken değerini ata",
    category: "Variables",
    description:
      "Seçtiğin değişkenin değerini yeni bir değerle günceller. Unreal'da node adı değişkenin gerçek adıyla görünür.",
    inputs: ["Exec", "Yeni değer"],
    outputs: ["Exec"],
    example: "IsFlashlightOn Boolean değerini True yapmak.",
    mistake:
      "Get ile Set'i karıştırmak veya değişkeni yanlış Blueprint sınıfında oluşturmak.",
  },
  {
    name: "Timeline",
    tr: "Zaman çizelgesi",
    category: "Animation",
    description:
      "Float veya Vector track değerlerini zaman içinde oynatarak kontrollü değişim üretir.",
    inputs: ["Play / Reverse", "Update"],
    outputs: ["Update", "Finished", "Track values"],
    example: "Bir kapının 0'dan 90 dereceye yumuşak açılması.",
    mistake:
      "Update pinini bağlamamak veya Timeline uzunluğunu animasyon ihtiyacına göre ayarlamamak.",
  },
  {
    name: "EnhancedInputAction",
    tr: "Gelişmiş input aksiyonu",
    category: "Input",
    description:
      "Enhanced Input Action event'i; Started, Triggered ve Completed durumlarıyla oyuncu girdisini Blueprint'e taşır.",
    inputs: ["Action Value", "Triggered"],
    outputs: ["Started", "Triggered", "Completed"],
    example: "E tuşu ile etkileşim başlatmak.",
    mistake:
      "Input Mapping Context'i local player'a eklemeden event'in çalışmasını beklemek.",
  },
  {
    name: "Cast To",
    tr: "Sınıfa dönüştür",
    category: "Actor",
    description:
      "Bir Object referansının hedef Blueprint sınıfıyla uyumlu olup olmadığını kontrol eder ve tiplenmiş referans üretir.",
    inputs: ["Object"],
    outputs: ["As Target", "Cast Failed"],
    example:
      "Get Player Character sonucunu BP_PlayerCharacter sınıfına Cast etmek.",
    mistake:
      "Yanlış sınıfa Cast etmek veya başarısız Cast akışını hiç ele almamak.",
  },
  {
    name: "Create Widget",
    tr: "Widget oluştur",
    category: "UI",
    description:
      "Bir Widget Blueprint instance'ı oluşturur; ekranda görünmesi için Add to Viewport ile eklenmelidir.",
    inputs: ["Class", "Owning Player"],
    outputs: ["Return Value (Widget)"],
    example: "Başlangıçta sağlık arayüzünü oluşturmak.",
    mistake:
      "Widget oluşturup Add to Viewport çağırmadığı için ekranda görünmesini beklemek.",
  },
  {
    name: "Get Blackboard Value as Object",
    tr: "Blackboard nesne değerini al",
    category: "AI",
    description:
      "AI Controller'ın Blackboard bileşenindeki Object anahtarını okur ve hedef referansı döndürür.",
    inputs: ["Key Name"],
    outputs: ["Object Value"],
    example: "AI'nın gördüğü hedef Actor'u Move To task'ına vermek.",
    mistake:
      "Blackboard key türünü Object yerine farklı tanımlamak veya key adını yanlış yazmak.",
  },
];

const modules = [
  ["01", "Unreal Engine'e Giriş", "12 ders"],
  ["02", "Editör ve Sahne", "14 ders"],
  ["03", "Level Design", "17 ders"],
  ["04", "Material Sistemi", "18 ders"],
  ["05", "Lighting ve Rendering", "20 ders"],
  ["06", "Blueprint Temelleri", "29 ders"],
  ["07", "Input ve Gameplay", "15 ders"],
  ["08", "Blueprint İleri Akışlar", "24 ders"],
  ["09", "UI ve UMG", "18 ders"],
  ["10", "Karakter ve Animasyon", "20 ders"],
  ["11", "VFX ve Niagara", "14 ders"],
  ["12", "Ses Tasarımı", "12 ders"],
  ["13", "Yapay Zekâ", "22 ders"],
  ["14", "Sistemler ve Kayıt", "17 ders"],
  ["15", "Build ve Yayınlama", "11 ders"],
  ["16", "Optimizasyon", "18 ders"],
];
const projects = [
  {
    title: "İlk 3D sahnem",
    tag: "Başlangıç",
    detail: "Viewport, Actor yerleştirme ve temel transform.",
  },
  {
    title: "Etkileşimli kapı",
    tag: "Blueprint",
    detail: "Line Trace + Interface ile E tuşu etkileşimi.",
  },
  {
    title: "Basit korku oyunu",
    tag: "İleri",
    detail: "Işık, ses, envanter ve düşman AI sistemi.",
  },
];
const quizQuestions: QuizQuestion[] = [
  {
    question:
      "Bir Actor oyuna ilk kez girdiğinde yalnızca bir kere çalışan event hangisidir?",
    answers: ["Event Tick", "Event BeginPlay", "Construction Script"],
    correct: 1,
    explanation:
      "BeginPlay, Actor oyun dünyasına başladığında bir kez tetiklenir. Construction Script editör/instance oluşturma aşamasında da çalışabilir.",
  },
  {
    question: "Bir kapıyı yumuşak biçimde açmak için hangi araç en uygundur?",
    answers: ["Timeline", "Print String", "Get Player Character"],
    correct: 0,
    explanation:
      "Timeline, değeri zaman içinde değiştirir; kapı rotasyonunu veya konumunu bu değerle sürmek için kullanılır.",
  },
  {
    question: "Branch node'unun Condition pini hangi tür değer bekler?",
    answers: ["Vector", "Boolean", "String"],
    correct: 1,
    explanation:
      "Branch, Boolean koşula göre True veya False execution çıkışlarından birini çalıştırır.",
  },
  {
    question:
      "Unreal Engine 5'te dinamik global illumination için hangi sistem kullanılır?",
    answers: ["Lumen", "Niagara", "UMG"],
    correct: 0,
    explanation:
      "Lumen, UE5'in dinamik global illumination ve reflection çözümüdür; Niagara parçacık, UMG ise arayüz sistemidir.",
  },
  {
    question:
      "Enhanced Input içinde fiziksel tuş ile gameplay aksiyonu arasındaki eşleştirme nerede yapılır?",
    answers: ["Input Mapping Context", "Material Instance", "Behavior Tree"],
    correct: 0,
    explanation:
      "Input Mapping Context, bir veya daha fazla Input Action için klavye/gamepad eşleştirmelerini taşır.",
  },
  {
    question:
      "AI Perception ve Behavior Tree arasında hedef bilgisini taşımak için genellikle hangi asset kullanılır?",
    answers: ["Blackboard", "Data Table", "Widget Blueprint"],
    correct: 0,
    explanation:
      "Blackboard, AI sisteminin hedef Actor gibi çalışma zamanı anahtarlarını saklar ve Behavior Tree task/decorator'larına sunar.",
  },
];

function readRecord(key: string, fallback: Record<string, number>) {
  if (typeof window === "undefined") return fallback;
  try {
    const stored = window.localStorage.getItem(key);
    return stored ? { ...fallback, ...JSON.parse(stored) } : fallback;
  } catch {
    return fallback;
  }
}
function readLocal<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const stored = window.localStorage.getItem(key);
    return stored ? (JSON.parse(stored) as T) : fallback;
  } catch {
    return fallback;
  }
}
function formatStudyDuration(seconds: number) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return hours ? `${hours}s ${minutes}dk` : `${minutes}dk`;
}
function ProgressBar({
  value,
  color = "cyan",
}: {
  value: number;
  color?: string;
}) {
  return (
    <div
      className="progress-track"
      role="progressbar"
      aria-label={`İlerleme yüzde ${value}`}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={`progress-fill ${color}`}
        style={{ width: `${value}%` }}
      />
    </div>
  );
}
function Brand() {
  return (
    <div className="brand">
      <div className="brand-mark" aria-hidden="true">
        UA
      </div>
      <div>
        <strong>UNREAL</strong>
        <span>ACADEMY</span>
      </div>
    </div>
  );
}

export default function Home() {
  const [active, setActive] = useState("Genel Bakış");
  const [menuOpen, setMenuOpen] = useState(false);
  const [globalQuery, setGlobalQuery] = useState("");
  const [nodeQuery, setNodeQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [nodeCategory, setNodeCategory] = useState("Tümü");
  const [selectedNode, setSelectedNode] = useState<NodeItem | null>(nodes[0]);
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [lessonProgress, setLessonProgress] = useState<Record<string, number>>(
    () =>
      readRecord(
        "unreal-academy-lesson-progress-v2",
        Object.fromEntries(lessons.map(lesson => [lesson.id, 0]))
      )
  );
  const [completedProjects, setCompletedProjects] = useState<string[]>(() => {
    const current = readLocal<unknown>("unreal-academy-projects-v2", null);
    const legacy = readLocal<unknown>(
      "unreal-academy-effectiveProjects-v2",
      []
    );
    const value = Array.isArray(current) ? current : legacy;
    return Array.isArray(value)
      ? value.filter((item): item is string => typeof item === "string")
      : [];
  });
  const [notes, setNotes] = useState<Record<string, string>>(() =>
    readLocal("unreal-academy-lesson-notes-v1", {})
  );
  const [recentLessons, setRecentLessons] = useState<string[]>(() =>
    readLocal("unreal-academy-recent-lessons-v1", [])
  );
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizAnswer, setQuizAnswer] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizComplete, setQuizComplete] = useState(false);
  const [quizRecord, setQuizRecord] = useState<QuizRecord>(() =>
    readLocal("unreal-academy-quiz-scores-v1", {
      last: 0,
      best: 0,
      total: quizQuestions.length,
    })
  );
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [reducedHints, setReducedHints] = useState(false);
  const [studySnapshot, setStudySnapshot] = useState<StudyRecord>(() =>
    readLocal("unreal-academy-study-time-v1", {
      totalSeconds: 0,
      todaySeconds: 0,
      date: "",
      daily: {},
    })
  );
  const { logout } = useAuth();
  const currentUserQuery = trpc.auth.me.useQuery();
  const publishedContentQuery = trpc.content.published.useQuery();
  const remoteProgressQuery = trpc.learner.getLessonProgress.useQuery(
    undefined,
    { enabled: Boolean(currentUserQuery.data) }
  );
  const remoteStateQuery = trpc.learner.getState.useQuery(undefined, {
    enabled: Boolean(currentUserQuery.data),
  });
  const saveLessonProgress = trpc.learner.saveLessonProgress.useMutation();
  const saveLearnerState = trpc.learner.saveState.useMutation();
  const categories = [
    "Tümü",
    "Flow Control",
    "Events",
    "Input",
    "Variables",
    "Actor",
    "Collision",
    "Animation",
    "UI",
    "AI",
  ];
  const effectiveLessons = useMemo(() => {
    const record = publishedContentQuery.data?.find(
      item => item.contentKey === "lesson-overrides"
    );
    if (!record) return lessons;
    try {
      const payload = JSON.parse(record.payload) as {
        published?: boolean;
        lessons?: Record<string, Partial<Lesson>>;
      };
      if (payload.published !== true || !payload.lessons) return lessons;
      return lessons.map(lesson => {
        const override = payload.lessons?.[lesson.id];
        if (!override || typeof override !== "object") return lesson;
        const safe = { ...override } as Partial<Lesson>;
        if (typeof safe.title !== "string") delete safe.title;
        if (typeof safe.objective !== "string") delete safe.objective;
        if (typeof safe.explanation !== "string") delete safe.explanation;
        if (typeof safe.duration !== "string") delete safe.duration;
        if (typeof safe.level !== "string") delete safe.level;
        if (
          !Array.isArray(safe.steps) ||
          !safe.steps.every(item => typeof item === "string")
        )
          delete safe.steps;
        if (
          !Array.isArray(safe.tools) ||
          !safe.tools.every(item => typeof item === "string")
        )
          delete safe.tools;
        return { ...lesson, ...safe };
      });
    } catch {
      return lessons;
    }
  }, [publishedContentQuery.data]);
  const effectiveQuizQuestions = useMemo(() => {
    const record = publishedContentQuery.data?.find(
      item => item.contentKey === "authoring-quiz"
    );
    if (!record) return quizQuestions;
    try {
      const payload = JSON.parse(record.payload) as {
        published?: boolean;
        items?: unknown[];
      };
      if (
        payload.published !== true ||
        !Array.isArray(payload.items) ||
        !payload.items.length
      )
        return quizQuestions;
      const valid = payload.items.filter((item): item is QuizQuestion => {
        const value = item as Partial<QuizQuestion>;
        return (
          typeof value.question === "string" &&
          Array.isArray(value.answers) &&
          value.answers.length >= 2 &&
          value.answers.every(answer => typeof answer === "string") &&
          typeof value.correct === "number" &&
          value.correct >= 0 &&
          value.correct < value.answers.length &&
          typeof value.explanation === "string"
        );
      });
      return valid.length ? valid : quizQuestions;
    } catch {
      return quizQuestions;
    }
  }, [publishedContentQuery.data]);
  const effectiveProjects = useMemo(() => {
    const record = publishedContentQuery.data?.find(
      item => item.contentKey === "authoring-projects"
    );
    if (!record) return projects;
    try {
      const payload = JSON.parse(record.payload) as {
        published?: boolean;
        items?: unknown[];
      };
      const valid =
        payload.items?.filter((item): item is (typeof projects)[number] => {
          const value = item as Partial<(typeof projects)[number]>;
          return (
            typeof value.title === "string" &&
            typeof value.tag === "string" &&
            typeof value.detail === "string"
          );
        }) ?? [];
      return payload.published === true && valid.length ? valid : projects;
    } catch {
      return projects;
    }
  }, [publishedContentQuery.data]);
  const effectiveNodes = useMemo(() => {
    const record = publishedContentQuery.data?.find(
      item => item.contentKey === "authoring-nodes"
    );
    if (!record) return nodes;
    try {
      const payload = JSON.parse(record.payload) as {
        published?: boolean;
        items?: unknown[];
      };
      if (
        payload.published !== true ||
        !Array.isArray(payload.items) ||
        !payload.items.length
      )
        return nodes;
      const valid = payload.items.filter((item): item is NodeItem => {
        const value = item as Partial<NodeItem>;
        return (
          typeof value.name === "string" &&
          typeof value.tr === "string" &&
          typeof value.category === "string" &&
          typeof value.description === "string" &&
          Array.isArray(value.inputs) &&
          Array.isArray(value.outputs) &&
          typeof value.example === "string" &&
          typeof value.mistake === "string"
        );
      });
      return valid.length ? valid : nodes;
    } catch {
      return nodes;
    }
  }, [publishedContentQuery.data]);
  const overallProgress = Math.round(
    Object.values(lessonProgress).reduce((sum, value) => sum + value, 0) /
      effectiveLessons.length
  );
  const completedLessons = Object.values(lessonProgress).filter(
    value => value >= 100
  ).length;
  const currentQuestion =
    effectiveQuizQuestions[quizIndex % effectiveQuizQuestions.length];
  const studyRecord = studySnapshot;
  const todayKey = new Date().toISOString().slice(0, 10);
  const todayStudySeconds =
    studyRecord.date === todayKey
      ? studyRecord.todaySeconds
      : (studyRecord.daily?.[todayKey] ?? 0);
  const dailyGoalSeconds = 60 * 60;
  const dailyGoalPercent = Math.min(
    100,
    Math.round((todayStudySeconds / dailyGoalSeconds) * 100)
  );
  const weekActivity = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setHours(12, 0, 0, 0);
    date.setDate(date.getDate() - (6 - index));
    const key = date.toISOString().slice(0, 10);
    const dayIndex = date.getDay() === 0 ? 6 : date.getDay() - 1;
    return {
      key,
      label: ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"][dayIndex],
      seconds:
        studyRecord.daily?.[key] ??
        (key === studyRecord.date ? studyRecord.todaySeconds : 0),
    };
  });
  const weeklySeconds = weekActivity.reduce((sum, day) => sum + day.seconds, 0);
  const challengeRecord = readLocal<Record<string, boolean>>(
    "unreal-academy-blueprint-challenges-v1",
    {}
  );
  const challengeSummary = {
    completed: Object.values(challengeRecord).filter(Boolean).length,
    total: 20,
  };
  const filteredNodes = useMemo(
    () =>
      effectiveNodes.filter(
        node =>
          (nodeCategory === "Tümü" || node.category === nodeCategory) &&
          `${node.name} ${node.tr}`
            .toLowerCase()
            .includes(nodeQuery.toLowerCase())
      ),
    [effectiveNodes, nodeCategory, nodeQuery]
  );
  const globalResults = useMemo(() => {
    const query = globalQuery.trim().toLowerCase();
    if (!query) return [];
    return [
      ...effectiveLessons
        .filter(item =>
          `${item.title} ${item.module}`.toLowerCase().includes(query)
        )
        .map(item => ({
          title: item.title,
          meta: item.module,
          kind: "Ders",
          target: "continue-learning",
        })),
      ...effectiveNodes
        .filter(item => `${item.name} ${item.tr}`.toLowerCase().includes(query))
        .map(item => ({
          title: item.name,
          meta: item.tr,
          kind: "Node",
          target: "blueprint-lab",
        })),
      ...effectiveProjects
        .filter(item =>
          `${item.title} ${item.detail}`.toLowerCase().includes(query)
        )
        .map(item => ({
          title: item.title,
          meta: item.detail,
          kind: "Proje",
          target: "effectiveProjects",
        })),
    ].slice(0, 5);
  }, [globalQuery, effectiveLessons, effectiveNodes, effectiveProjects]);
  useEffect(() => {
    localStorage.setItem(
      "unreal-academy-lesson-progress-v2",
      JSON.stringify(lessonProgress)
    );
  }, [lessonProgress]);
  useEffect(() => {
    localStorage.setItem(
      "unreal-academy-projects-v2",
      JSON.stringify(completedProjects)
    );
    localStorage.setItem(
      "unreal-academy-effectiveProjects-v2",
      JSON.stringify(completedProjects)
    );
  }, [completedProjects]);
  useEffect(() => {
    localStorage.setItem(
      "unreal-academy-lesson-notes-v1",
      JSON.stringify(notes)
    );
  }, [notes]);
  useEffect(() => {
    localStorage.setItem(
      "unreal-academy-recent-lessons-v1",
      JSON.stringify(recentLessons)
    );
  }, [recentLessons]);
  useEffect(() => {
    localStorage.setItem(
      "unreal-academy-quiz-scores-v1",
      JSON.stringify(quizRecord)
    );
  }, [quizRecord]);
  useEffect(() => {
    const updateStudy = (event: Event) => {
      const detail = (event as CustomEvent<StudyRecord>).detail;
      if (detail) setStudySnapshot(detail);
    };
    const syncStorage = () =>
      setStudySnapshot(
        readLocal("unreal-academy-study-time-v1", {
          totalSeconds: 0,
          todaySeconds: 0,
          date: "",
          daily: {},
        })
      );
    window.addEventListener("unreal-academy-study-updated", updateStudy);
    window.addEventListener("storage", syncStorage);
    return () => {
      window.removeEventListener("unreal-academy-study-updated", updateStudy);
      window.removeEventListener("storage", syncStorage);
    };
  }, []);
  useEffect(() => {
    if (!remoteProgressQuery.data) return;
    const remoteByLesson = new Map(
      remoteProgressQuery.data.map(item => [item.lessonId, item.progress])
    );
    setLessonProgress(current =>
      Object.fromEntries(
        Object.entries(current).map(([lessonId, progress]) => [
          lessonId,
          Math.max(progress, remoteByLesson.get(lessonId) ?? 0),
        ])
      )
    );
    Object.entries(lessonProgress).forEach(([lessonId, progress]) => {
      if (progress > (remoteByLesson.get(lessonId) ?? 0))
        saveLessonProgress.mutate({ lessonId, progress });
    });
  }, [remoteProgressQuery.data]);
  useEffect(() => {
    if (!remoteStateQuery.data) return;
    const states = new Map(
      remoteStateQuery.data.map(item => [item.stateKey, item.payload])
    );
    try {
      const remoteProjects = JSON.parse(states.get("projects") ?? "null");
      if (Array.isArray(remoteProjects))
        setCompletedProjects(current =>
          Array.from(
            new Set([
              ...current,
              ...remoteProjects.filter(
                (item): item is string => typeof item === "string"
              ),
            ])
          )
        );
      const remoteQuiz = JSON.parse(
        states.get("quiz") ?? "null"
      ) as Partial<QuizRecord> | null;
      if (remoteQuiz && typeof remoteQuiz.best === "number")
        setQuizRecord(current => ({
          last: Math.max(current.last, remoteQuiz.last ?? 0),
          best: Math.max(current.best, remoteQuiz.best ?? 0),
          total: Math.max(
            current.total,
            remoteQuiz.total ?? effectiveQuizQuestions.length
          ),
        }));
      const remoteNotes = JSON.parse(states.get("notes") ?? "null") as Record<
        string,
        unknown
      > | null;
      if (remoteNotes && typeof remoteNotes === "object") {
        const validNotes = Object.entries(remoteNotes).reduce<
          Record<string, string>
        >((result, [key, value]) => {
          if (typeof value === "string") result[key] = value;
          return result;
        }, {});
        setNotes(current => ({ ...validNotes, ...current }));
      }
      const remoteRecent = JSON.parse(states.get("recent") ?? "null");
      if (Array.isArray(remoteRecent))
        setRecentLessons(current =>
          Array.from(
            new Set([
              ...current,
              ...remoteRecent.filter(
                (item): item is string => typeof item === "string"
              ),
            ])
          ).slice(0, 8)
        );
      const remoteAssessment = JSON.parse(states.get("assessment") ?? "null");
      if (remoteAssessment && typeof remoteAssessment === "object")
        window.dispatchEvent(
          new CustomEvent("unreal-academy-assessment-sync", {
            detail: remoteAssessment,
          })
        );
      const remoteNodes = JSON.parse(states.get("nodes") ?? "null");
      if (remoteNodes && typeof remoteNodes === "object")
        window.dispatchEvent(
          new CustomEvent("unreal-academy-effectiveNodes-sync", {
            detail: remoteNodes,
          })
        );
    } catch {
      // Preserve local-first state when a remote record is malformed.
    }
  }, [remoteStateQuery.data]);
  useEffect(() => {
    if (!remoteStateQuery.data) return;
    const remotePayload = remoteStateQuery.data.find(
      item => item.stateKey === "study"
    )?.payload;
    if (!remotePayload) return;
    try {
      const remoteStudy = JSON.parse(remotePayload) as StudyRecord;
      if (typeof remoteStudy.totalSeconds !== "number") return;
      const daily = { ...(studySnapshot.daily ?? {}) };
      Object.entries(remoteStudy.daily ?? {}).forEach(([key, seconds]) => {
        daily[key] = Math.max(daily[key] ?? 0, seconds);
      });
      const merged = {
        totalSeconds: Math.max(
          studySnapshot.totalSeconds,
          remoteStudy.totalSeconds
        ),
        todaySeconds: Math.max(
          studySnapshot.todaySeconds,
          remoteStudy.todaySeconds
        ),
        date: studySnapshot.date || remoteStudy.date,
        daily,
      };
      setStudySnapshot(merged);
      window.dispatchEvent(
        new CustomEvent("unreal-academy-study-sync", { detail: merged })
      );
    } catch {
      // Preserve the local timer when a remote study record is malformed.
    }
  }, [remoteStateQuery.data]);
  useEffect(() => {
    setQuizIndex(0);
    setQuizAnswer(null);
    setQuizScore(0);
    setQuizComplete(false);
  }, [effectiveQuizQuestions.length]);
  useEffect(() => {
    if (!currentUserQuery.data) return;
    const timer = window.setTimeout(
      () =>
        saveLearnerState.mutate({ stateKey: "study", payload: studySnapshot }),
      3000
    );
    return () => window.clearTimeout(timer);
  }, [studySnapshot, currentUserQuery.data]);
  useEffect(() => {
    if (!currentUserQuery.data) return;
    const timer = window.setTimeout(
      () => saveLearnerState.mutate({ stateKey: "notes", payload: notes }),
      700
    );
    return () => window.clearTimeout(timer);
  }, [notes, currentUserQuery.data]);
  useEffect(() => {
    const saveAssessment = (event: Event) => {
      if (currentUserQuery.data)
        saveLearnerState.mutate({
          stateKey: "assessment",
          payload: (event as CustomEvent).detail,
        });
    };
    const saveNodes = (event: Event) => {
      if (currentUserQuery.data)
        saveLearnerState.mutate({
          stateKey: "nodes",
          payload: (event as CustomEvent).detail,
        });
    };
    window.addEventListener(
      "unreal-academy-assessment-updated",
      saveAssessment
    );
    window.addEventListener("unreal-academy-effectiveNodes-updated", saveNodes);
    return () => {
      window.removeEventListener(
        "unreal-academy-assessment-updated",
        saveAssessment
      );
      window.removeEventListener(
        "unreal-academy-effectiveNodes-updated",
        saveNodes
      );
    };
  }, [currentUserQuery.data, saveLearnerState]);
  const scrollTo = (id: string) =>
    document
      .getElementById(id)
      ?.scrollIntoView({
        behavior: reducedHints ? "auto" : "smooth",
        block: "start",
      });
  const navigate = (label: string) => {
    setActive(label);
    setMenuOpen(false);
    if (label === "Genel Bakış")
      window.scrollTo({ top: 0, behavior: reducedHints ? "auto" : "smooth" });
    if (label === "Blueprint Lab") scrollTo("blueprint-lab");
    if (label === "Studio Mode") scrollTo("studio-mode");
    if (label === "Review Center") scrollTo("creator-review");
    if (label === "Projeler") scrollTo("effectiveProjects");
    if (label === "Eğitimler") scrollTo("curriculum");
    if (label === "Sözlük") scrollTo("glossary");
    if (label === "Hata Merkezi") scrollTo("troubleshooting");
    if (label === "Ayarlar") setSettingsOpen(true);
  };
  const navigateFromOverflow = (label: string) => {
    setMoreOpen(false);
    setActive(label);
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        const targetId = {
          "Blueprint Lab": "blueprint-lab",
          "Review Center": "creator-review",
          Sözlük: "glossary",
          "Hata Merkezi": "troubleshooting",
        }[label];
        if (targetId) scrollTo(targetId);
      });
    });
  };
  const openGlobalResult = (result: { kind: string; target: string }) => {
    navigate(
      result.kind === "Ders"
        ? "Eğitimler"
        : result.kind === "Node"
          ? "Blueprint Lab"
          : "Projeler"
    );
    scrollTo(result.target);
    setSearchFocused(false);
  };
  const openLesson = (lesson: Lesson) => {
    setSelectedLesson({
      ...lesson,
      progress: lessonProgress[lesson.id] ?? lesson.progress,
    });
    setRecentLessons(current => {
      const next = [lesson.id, ...current.filter(id => id !== lesson.id)].slice(
        0,
        8
      );
      if (currentUserQuery.data)
        saveLearnerState.mutate({ stateKey: "recent", payload: next });
      return next;
    });
    setActive("Eğitimler");
  };
  const completeLesson = () => {
    if (!selectedLesson) return;
    setLessonProgress(current => ({ ...current, [selectedLesson.id]: 100 }));
    setSelectedLesson(current =>
      current ? { ...current, progress: 100 } : current
    );
    if (currentUserQuery.data)
      saveLessonProgress.mutate({ lessonId: selectedLesson.id, progress: 100 });
  };
  const toggleProject = (title: string) =>
    setCompletedProjects(current => {
      const next = current.includes(title)
        ? current.filter(item => item !== title)
        : [...current, title];
      if (currentUserQuery.data)
        saveLearnerState.mutate({ stateKey: "projects", payload: next });
      return next;
    });
  const updateQuizRecord = (record: QuizRecord) => {
    setQuizRecord(record);
    if (currentUserQuery.data)
      saveLearnerState.mutate({ stateKey: "quiz", payload: record });
  };
  const submitQuiz = (answer: number) => {
    if (quizAnswer !== null) return;
    setQuizAnswer(answer);
    if (answer === currentQuestion.correct) setQuizScore(score => score + 1);
  };
  const nextQuiz = () => {
    if (quizIndex === effectiveQuizQuestions.length - 1) setQuizComplete(true);
    else {
      setQuizIndex(index => index + 1);
      setQuizAnswer(null);
    }
  };
  const resetQuiz = () => {
    setQuizIndex(0);
    setQuizAnswer(null);
    setQuizScore(0);
    setQuizComplete(false);
  };
  const switchAccount = async () => {
    try {
      await logout();
    } finally {
      startLogin();
    }
  };

  return (
    <div className="app-shell">
      <aside
        className={`sidebar ${menuOpen ? "open" : ""}`}
        aria-label="Ana navigasyon"
      >
        <div className="sidebar-top">
          <Brand />
          <button
            className="icon-button mobile-close"
            aria-label="Menüyü kapat"
            onClick={() => setMenuOpen(false)}
          >
            <X size={18} />
          </button>
        </div>
        <div className="workspace-switcher">
          <div className="avatar small">E</div>
          <div>
            <b>Egew'in çalışma alanı</b>
            <small>
              {currentUserQuery.data
                ? "Hesapla senkronize"
                : "Bu cihazda kayıtlı"}
            </small>
          </div>
          <ChevronRight size={15} />
        </div>
        <nav className="nav-list">
          <small className="nav-label">ÇALIŞMA ALANI</small>
          {[
            { label: "Genel Bakış", icon: Gauge },
            { label: "Eğitimler", icon: BookOpen },
            { label: "Studio Mode", icon: Sparkles },
            { label: "Projeler", icon: FolderKanban },
          ].map(({ label, icon: Icon }) => (
            <button
              key={label}
              aria-current={active === label ? "page" : undefined}
              className={`nav-item ${active === label ? "active" : ""}`}
              onClick={() => navigate(label)}
            >
              <Icon size={17} />
              <span>{label}</span>
              {label === "Blueprint Lab" && <em>NEW</em>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <button className="nav-item" onClick={() => navigate("Ayarlar")}>
            <Settings2 size={17} />
            <span>Ayarlar</span>
          </button>
          <div className="streak-mini">
            <Flame size={16} />
            <div>
              <b>7 gün seri</b>
              <small>Bugün hedefini tamamla</small>
            </div>
          </div>
        </div>
      </aside>
      {menuOpen && (
        <button
          className="sidebar-scrim"
          aria-label="Menüyü kapat"
          onClick={() => setMenuOpen(false)}
        />
      )}
      <main id="main-content" className="main-content">
        <header className="topbar">
          <button
            className="icon-button menu-trigger"
            aria-label="Menüyü aç"
            onClick={() => setMenuOpen(true)}
          >
            <Menu size={20} />
          </button>
          <div className="breadcrumb">
            <span>Çalışma alanı</span>
            <ChevronRight size={14} />
            <b>{active}</b>
          </div>
          <div className="topbar-product-status"><span /> Unreal Academy <small>PRODUCTION LEARNING SYSTEM</small></div>
          <div className="top-actions">
            <label className="global-search">
              <Search size={16} />
              <span className="visually-hidden">Platformda ara</span>
              <input
                type="search"
                enterKeyHint="search"
                autoComplete="off"
                value={globalQuery}
                onFocus={() => setSearchFocused(true)}
                onChange={event => setGlobalQuery(event.target.value)}
                placeholder="Ara..."
                onKeyDown={event => {
                  if (event.key === "Escape") {
                    setGlobalQuery("");
                    setSearchFocused(false);
                  }
                  if (event.key === "Enter" && globalResults[0]) {
                    event.preventDefault();
                    openGlobalResult(globalResults[0]);
                  }
                }}
              />
              <kbd>⌘ K</kbd>
            </label>
            {searchFocused && globalQuery.trim() && (
              <div
                className="search-popover"
                role="listbox"
                aria-label="Arama sonuçları"
              >
                {globalResults.length ? (
                  globalResults.map(result => (
                    <button
                      key={`${result.kind}-${result.title}`}
                      role="option"
                      onMouseDown={event => event.preventDefault()}
                      onClick={() => openGlobalResult(result)}
                    >
                      {result.kind === "Ders" ? (
                        <BookOpen size={14} />
                      ) : result.kind === "Node" ? (
                        <Code2 size={14} />
                      ) : (
                        <FolderKanban size={14} />
                      )}
                      <span>
                        <b>{result.title}</b>
                        <small>{result.meta}</small>
                      </span>
                      <em>{result.kind}</em>
                    </button>
                  ))
                ) : (
                  <p className="search-empty">
                    Sonuç bulunamadı. Farklı bir terim deneyin.
                  </p>
                )}
              </div>
            )}
            <div className="notification-wrap">
              <button
                className="icon-button"
                aria-expanded={notificationsOpen}
                aria-label="Bildirimleri aç"
                onClick={() => setNotificationsOpen(open => !open)}
              >
                <Bell size={18} />
                <i />
              </button>
              {notificationsOpen && (
                <div className="notification-popover">
                  <div>
                    <b>Bildirimler</b>
                    <BellRing size={14} />
                  </div>
                  <p>
                    <CheckCircle2 size={15} /> Blueprint Başlangıcı rozetini
                    kazandın.
                  </p>
                  <p>
                    <Flame size={15} /> 7 günlük öğrenme serin devam ediyor.
                  </p>
                </div>
              )}
            </div>
            <div className="more-menu-wrap">
              <button type="button" className="icon-button" aria-label="Daha fazla bölüm aç" aria-haspopup="menu" aria-expanded={moreOpen} onClick={() => setMoreOpen(open => !open)}>
                <MoreHorizontal size={19} />
              </button>
              {moreOpen && (
                <div className="more-menu" role="menu">
                  <div className="more-menu-heading"><span>DAHA FAZLA</span><small>Çalışma alanı araçları</small></div>
                  {[{ label: "Blueprint Lab", icon: Code2 }, { label: "Review Center", icon: Award }, { label: "Sözlük", icon: Compass }, { label: "Hata Merkezi", icon: Wrench }].map(({ label, icon: Icon }) => (
                    <button key={label} type="button" role="menuitem" onClick={() => navigateFromOverflow(label)}><Icon size={15} /><span>{label}</span><ChevronRight size={13} /></button>
                  ))}
                </div>
              )}
            </div>
            <div className="avatar" aria-label="Egew profili">
              E
            </div>
          </div>
        </header>
        <div className="page-wrap" data-view={active}>
          {currentUserQuery.data?.role === "admin" && (
            <AdminPanel
              lessons={effectiveLessons}
              quizQuestions={effectiveQuizQuestions}
              projects={effectiveProjects}
              nodes={effectiveNodes}
            />
          )}
          {publishedContentQuery.isLoading && (
            <div className="content-status loading-status" role="status">
              <span className="status-spinner" aria-hidden="true" /> Yayınlanan
              içerikler kontrol ediliyor; hazır olduğunda güncellenecek.
            </div>
          )}
          {publishedContentQuery.isError && (
            <div className="content-status error-status" role="alert">
              <CircleHelp size={15} /> Yayınlanan içeriklere ulaşılamadı.
              Cihazdaki güncel ders içerikleri gösteriliyor.
            </div>
          )}
          <section className="hero-section" aria-labelledby="welcome-title">
            <div>
              <p className="eyebrow">
                <span className="status-dot" /> UNREAL ACADEMY · PRODUCTION LEARNING SYSTEM
              </p>
              <h1 id="welcome-title">
                Bugün oyununun
                <br />
                <span>bir parçasını daha</span> inşa et.
              </h1>
              <p className="hero-copy">
                Unreal Engine öğrenimini gerçek üretim disiplinine dönüştür. Blueprint mantığını öğren, oynanabilir sistemler kur ve portfolyona koyabileceğin projeler çıkar.
              </p>
              <div className="hero-actions">
                <button className="primary-button" onClick={() => scrollTo("continue-learning")}><Play size={16} fill="currentColor" /> Öğrenmeye devam et <ArrowRight size={16} /></button>
                <button className="outline-button" onClick={() => scrollTo("studio-mode")}><Rocket size={15} /> Studio Mode</button>
              </div>
              <div className="hero-proof"><span><b>16</b> modül</span><span><b>281</b> uygulamalı ders</span><span><b>3</b> üretim yolu</span></div>
            </div>
            <div className="hero-visual" aria-hidden="true">
              <div className="orbit orbit-one" />
              <div className="orbit orbit-two" />
              <div className="hero-orb">
                <span>{overallProgress}</span>
                <small>% tamamlandı</small>
              </div>
              <div className="hero-code">
                <span>Event BeginPlay</span>
                <b>→</b>
                <span className="cyan-text">Set Ready</span>
              </div>
            </div>
          </section>
          <div className="academy-proof-strip" aria-label="Platform özellikleri">
            <div><ShieldCheck size={16} /><span><b>Gerçek proje akışı</b><small>Fikirden oynanabilir build'e</small></span></div>
            <div><Target size={16} /><span><b>Yaparak öğren</b><small>Her derste checkpoint ve teslim</small></span></div>
            <div><Award size={16} /><span><b>Portfolyo odaklı</b><small>Review Center ile son kalite kapısı</small></span></div>
          </div>
          <section className="metric-grid" aria-label="Öğrenme özeti">
            <div className="metric-card featured">
              <div className="metric-icon cyan">
                <Zap size={17} />
              </div>
              <div>
                <span>Genel ilerleme</span>
                <strong>
                  {overallProgress}
                  <span>%</span>
                </strong>
              </div>
              <ProgressBar value={overallProgress} />
            </div>
            <div className="metric-card">
              <div className="metric-icon purple">
                <BookOpen size={17} />
              </div>
              <div>
                <span>Tamamlanan ders</span>
                <strong>
                  {completedLessons} <small>/ {effectiveLessons.length}</small>
                </strong>
              </div>
              <p className="metric-note">
                <span className="up">
                  {completedLessons ? "Kayıtlı" : "Başla"}
                </span>{" "}
                ilerleme
              </p>
            </div>
            <div className="metric-card">
              <div className="metric-icon orange">
                <Clock3 size={17} />
              </div>
              <div>
                <span>Toplam çalışma</span>
                <strong>{formatStudyDuration(studyRecord.totalSeconds)}</strong>
              </div>
              <p className="metric-note">Bu cihazda kayıtlı</p>
            </div>
            <div className="metric-card">
              <div className="metric-icon green">
                <Target size={17} />
              </div>
              <div>
                <span>Günlük hedef</span>
                <strong>
                  {Math.floor(todayStudySeconds / 60)} <small>/ 60 dk</small>
                </strong>
              </div>
              <ProgressBar value={dailyGoalPercent} color="green" />
            </div>
          </section>
          <ProgressDashboard
            lessons={effectiveLessons}
            progress={lessonProgress}
            onOpenLesson={lesson =>
              openLesson(
                effectiveLessons.find(item => item.id === lesson.id) ??
                  effectiveLessons[0]
              )
            }
            onViewCurriculum={() => {
              navigate("Eğitimler");
              scrollTo("curriculum");
            }}
          />
          <TodayCommandCenter
            lessons={effectiveLessons}
            progress={lessonProgress}
            studyMinutes={Math.floor(studyRecord.totalSeconds / 60)}
            onOpenLesson={lesson => {
              const fullLesson = effectiveLessons.find(item => item.id === lesson.id);
              if (fullLesson) openLesson(fullLesson);
            }}
          />
          <ResourceLibrary />
          <WeeklySprintPlanner />
          <StudioRoadmap
            onOpenLesson={lessonId => {
              const lesson = effectiveLessons.find(item => item.id === lessonId);
              if (lesson) openLesson(lesson);
            }}
          />
          <CreatorReviewCenter />
          <StudentTools
            lessons={effectiveLessons}
            selectedLessonId={selectedLesson?.id}
            projects={effectiveProjects}
            completedLessons={completedLessons}
            totalLessons={effectiveLessons.length}
            completedProjects={completedProjects}
            onToggleProject={toggleProject}
            quizScore={quizScore}
            quizTotal={effectiveQuizQuestions.length}
            quizComplete={quizComplete}
            quizRecord={quizRecord}
            onQuizRecordChange={updateQuizRecord}
            notes={notes}
            onNotesChange={setNotes}
          />
          <div className="content-grid" id="continue-learning">
            <div className="main-column">
              <section className="panel">
                <div className="section-heading">
                  <div>
                    <p className="eyebrow">DEVAM ET</p>
                    <h2>Son ziyaret ettiklerin</h2>
                  </div>
                  <button
                    className="text-button"
                    onClick={() => {
                      navigate("Eğitimler");
                      scrollTo("curriculum");
                    }}
                  >
                    Tüm dersler <ArrowRight size={14} />
                  </button>
                </div>
                <div className="lesson-list">
                  {effectiveLessons.slice(0, 3).map(lesson => (
                    <button
                      className="lesson-row"
                      key={lesson.id}
                      onClick={() => openLesson(lesson)}
                    >
                      <div className={`lesson-number ${lesson.accent}`}>
                        {lesson.id === "blueprint-intro"
                          ? "01"
                          : lesson.id === "viewport"
                            ? "02"
                            : "03"}
                      </div>
                      <div className="lesson-info">
                        <strong>{lesson.title}</strong>
                        <span>{lesson.module}</span>
                        <ProgressBar
                          value={lessonProgress[lesson.id] ?? lesson.progress}
                          color={lesson.accent}
                        />
                      </div>
                      <div className="lesson-meta">
                        <span>
                          {lessonProgress[lesson.id] ?? lesson.progress}%
                        </span>
                        <small>{lesson.duration}</small>
                      </div>
                      <ChevronRight size={16} />
                    </button>
                  ))}
                </div>
              </section>
              <section className="panel" id="curriculum">
                <div className="section-heading">
                  <div>
                    <p className="eyebrow">YOL HARİTASI</p>
                    <h2>Unreal Engine 5 müfredatı</h2>
                  </div>
                  <span className="count-label">16 modül · 281 ders</span>
                </div>
                <div className="module-grid">
                  {modules.map(([id, title, count], index) => {
                    const progress =
                      lessonProgress[effectiveLessons[index]?.id] ?? 0;
                    return (
                      <button
                        className="module-card"
                        key={id}
                        onClick={() =>
                          openLesson(
                            effectiveLessons[index % effectiveLessons.length]
                          )
                        }
                      >
                        <span className="module-id">{id}</span>
                        <div>
                          <strong>{title}</strong>
                          <small>{count}</small>
                        </div>
                        <div className="module-progress">
                          <span>{progress}%</span>
                          <ProgressBar
                            value={Number(progress)}
                            color={Number(progress) > 0 ? "cyan" : "muted"}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            </div>
            <aside className="right-column">
              <section className="panel daily-card">
                <div className="section-heading">
                  <div>
                    <p className="eyebrow">BUGÜNÜN GÖREVİ</p>
                    <h2>Bir Blueprint akışı kur</h2>
                  </div>
                  <Sparkles size={18} className="sparkle" />
                </div>
                <p>
                  Bir <b>Branch</b> node'u ile oyuncunun fenerini açıp kapatan
                  basit bir akış oluştur.
                </p>
                <div className="task-check">
                  <span>+120 XP</span>
                  <button
                    className="primary-button compact"
                    onClick={() => {
                      navigate("Blueprint Lab");
                      scrollTo("blueprint-lab");
                    }}
                  >
                    Görevi aç <ArrowRight size={14} />
                  </button>
                </div>
              </section>
              <section className="panel weekly-card">
                <div className="section-heading">
                  <div>
                    <p className="eyebrow">BU HAFTA</p>
                    <h2>Öğrenme ritmin</h2>
                  </div>
                  <BarChart3 size={18} />
                </div>
                <div
                  className="week-chart"
                  aria-label="Son 7 gün gerçek çalışma grafiği"
                >
                  {weekActivity.map((day, index) => (
                    <div className="day" key={day.key}>
                      <div
                        className={`bar ${day.key === todayKey ? "today" : ""}`}
                        style={{
                          height: `${day.seconds ? Math.max(4, Math.min(100, Math.round((day.seconds / dailyGoalSeconds) * 100))) : 0}%`,
                        }}
                      />
                      <small>{day.label}</small>
                    </div>
                  ))}
                </div>
                <div className="weekly-total">
                  <strong>{formatStudyDuration(weeklySeconds)}</strong>
                  <span>
                    haftalık toplam · günlük hedefe göre{" "}
                    <b>
                      {Math.min(
                        100,
                        Math.round(
                          (weeklySeconds / (dailyGoalSeconds * 7)) * 100
                        )
                      )}
                      %
                    </b>
                  </span>
                </div>
              </section>
              <section className="panel achievement-card">
                <div className="achievement-icon">
                  <Award size={21} />
                </div>
                <div>
                  <p className="eyebrow">ÖĞRENME DURUMU</p>
                  <h3>
                    {completedLessons
                      ? "İlerlemen kaydediliyor"
                      : "İlk rozetini kazan"}
                  </h3>
                  <span>
                    {completedLessons
                      ? `${completedLessons} ders tamamlandı`
                      : "Bir dersi tamamladığında burada görünecek"}
                  </span>
                </div>
                <Trophy size={17} />
              </section>
            </aside>
          </div>
          <section className="panel blueprint-section" id="blueprint-lab">
            <div className="section-heading">
              <div>
                <p className="eyebrow">BLUEPRINT LABORATUVARI</p>
                <h2>Node kütüphanesi</h2>
                <p className="section-subtitle">
                  İngilizce node adını öğren, Türkçe mantığını kavra.
                </p>
              </div>
              <button
                className="outline-button"
                onClick={() => {
                  setSelectedNode(effectiveNodes[0]);
                  scrollTo("blueprint-lab");
                }}
              >
                <Layers3 size={15} /> Akış örnekleri
              </button>
            </div>
            <div className="lab-layout">
              <div className="node-browser">
                <div className="lab-search">
                  <Search size={16} />
                  <input
                    aria-label="Node ara"
                    value={nodeQuery}
                    onChange={event => setNodeQuery(event.target.value)}
                    placeholder="Node ara..."
                  />
                </div>
                <div className="category-list">
                  {categories.map(category => (
                    <button
                      key={category}
                      className={nodeCategory === category ? "selected" : ""}
                      onClick={() => setNodeCategory(category)}
                    >
                      {category}
                      <span>
                        {category === "Tümü"
                          ? effectiveNodes.length
                          : effectiveNodes.filter(
                              node => node.category === category
                            ).length}
                      </span>
                    </button>
                  ))}
                </div>
                <div className="node-list">
                  {filteredNodes.map(node => (
                    <button
                      className={`node-item ${selectedNode?.name === node.name ? "selected" : ""}`}
                      key={node.name}
                      onClick={() => setSelectedNode(node)}
                    >
                      <span className="node-symbol">◆</span>
                      <span>
                        <b>{node.name}</b>
                        <small>{node.tr}</small>
                      </span>
                      <ChevronRight size={14} />
                    </button>
                  ))}
                </div>
              </div>
              <div className="node-detail">
                {selectedNode && (
                  <>
                    <div className="detail-top">
                      <span className="node-badge">
                        {selectedNode.category}
                      </span>
                      <span className="node-code">UE5 / CORE</span>
                    </div>
                    <h3>{selectedNode.name}</h3>
                    <p className="translation">{selectedNode.tr}</p>
                    <p>{selectedNode.description}</p>
                    <div className="node-spec-grid">
                      <div>
                        <small>GİRİŞ PINLERİ</small>
                        <b>{selectedNode.inputs.join(" · ")}</b>
                      </div>
                      <div>
                        <small>ÇIKIŞ PINLERİ</small>
                        <b>{selectedNode.outputs.join(" · ")}</b>
                      </div>
                    </div>
                    <div className="blueprint-flow">
                      <div className="flow-node event">
                        Exec <span>→</span>
                      </div>
                      <div className="flow-line" />
                      <div className="flow-node">
                        {selectedNode.name}
                        <small>Node</small>
                      </div>
                      <div className="flow-line" />
                      <div className="flow-node output">
                        Done <span>●</span>
                      </div>
                    </div>
                    <div className="node-example">
                      <b>Gerçek kullanım</b>
                      <span>{selectedNode.example}</span>
                      <small>
                        <CircleHelp size={13} /> Sık hata:{" "}
                        {selectedNode.mistake}
                      </small>
                    </div>
                    <div className="detail-footer">
                      <span>
                        <Save size={14} /> Teknik açıklama kaynağı: UE5 node
                        davranışı
                      </span>
                      <button
                        className="text-button"
                        onClick={() => openLesson(effectiveLessons[0])}
                      >
                        Dersi aç <ArrowRight size={14} />
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </section>
          <BlueprintChallenges
            selectedNodeName={selectedNode?.name}
            onOpenNode={name => {
              const node = effectiveNodes.find(item => item.name === name);
              if (node) {
                setSelectedNode(node);
                setNodeCategory("Tümü");
                setNodeQuery("");
                scrollTo("blueprint-lab");
              }
            }}
            onOpenLessonById={id => {
              const lesson = effectiveLessons.find(item => item.id === id);
              if (lesson) openLesson(lesson);
            }}
          />
          <BlueprintMasterAcademy
            onOpenNode={name => {
              const node = effectiveNodes.find(item => item.name === name);
              if (node) {
                setSelectedNode(node);
                setNodeCategory("Tümü");
                setNodeQuery("");
                scrollTo("blueprint-lab");
              }
            }}
            onOpenLesson={id => {
              const lesson = effectiveLessons.find(item => item.id === id);
              if (lesson) openLesson(lesson);
            }}
          />
          <HorrorGameProgram
            onOpenLesson={id => {
              const lesson = effectiveLessons.find(item => item.id === id);
              if (lesson) openLesson(lesson);
            }}
          />
          <AssessmentCenter
            onOpenLesson={id => {
              const lesson = effectiveLessons.find(item => item.id === id);
              if (lesson) openLesson(lesson);
            }}
          />
          <LearningCoach
            completedLessons={completedLessons}
            totalLessons={effectiveLessons.length}
            overallProgress={overallProgress}
            studyMinutes={Math.floor(studyRecord.totalSeconds / 60)}
            onOpenLesson={id => {
              const lesson = effectiveLessons.find(item => item.id === id);
              if (lesson) openLesson(lesson);
            }}
          />
          <LearningAnalytics
            lessons={effectiveLessons}
            progress={lessonProgress}
            study={studyRecord}
            completedProjects={completedProjects.length}
          />
          <BackupCenter />
          <OptimizationCenter
            onOpenLesson={id => {
              const lesson = effectiveLessons.find(item => item.id === id);
              if (lesson) openLesson(lesson);
            }}
          />
          <NodeEncyclopedia />
          <TroubleshootingCenter
            onOpenLesson={id => {
              const lesson = effectiveLessons.find(item => item.id === id);
              if (lesson) openLesson(lesson);
            }}
          />
          <CreatorHub
            completedLessons={completedLessons}
            totalLessons={effectiveLessons.length}
            quizBestScore={quizRecord.best}
            completedProjects={completedProjects.length}
            studySeconds={studyRecord.totalSeconds}
            challengeSummary={challengeSummary}
          />
          <div className="bottom-grid" id="effectiveProjects">
            <section className="panel quiz-card">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">HIZLI BİLGİ TESTİ</p>
                  <h2>Öğrendiklerini yokla</h2>
                </div>
                <span className="quiz-progress">
                  {quizComplete
                    ? `${quizScore} / ${effectiveQuizQuestions.length}`
                    : `${quizIndex + 1} / ${effectiveQuizQuestions.length}`}
                </span>
              </div>
              {quizComplete ? (
                <div className="quiz-result">
                  <CheckCircle2 size={28} />
                  <h3>Test tamamlandı</h3>
                  <p>
                    {effectiveQuizQuestions.length} soruda <b>{quizScore}</b>{" "}
                    doğru yaptın.
                  </p>
                  <button className="outline-button" onClick={resetQuiz}>
                    <RotateCcw size={14} /> Tekrar çöz
                  </button>
                </div>
              ) : (
                <>
                  <p className="question">{currentQuestion.question}</p>
                  <div className="answer-list">
                    {currentQuestion.answers.map((answer, index) => (
                      <button
                        key={answer}
                        className={
                          quizAnswer === index
                            ? index === currentQuestion.correct
                              ? "correct"
                              : "wrong"
                            : quizAnswer !== null &&
                                index === currentQuestion.correct
                              ? "correct"
                              : ""
                        }
                        disabled={quizAnswer !== null}
                        aria-pressed={quizAnswer === index}
                        onClick={() => submitQuiz(index)}
                      >
                        <span>{String.fromCharCode(65 + index)}</span>
                        {answer}
                        {quizAnswer !== null &&
                          index === currentQuestion.correct && (
                            <Check size={16} />
                          )}
                      </button>
                    ))}
                  </div>
                  {quizAnswer !== null && (
                    <div
                      className={`quiz-feedback ${quizAnswer === currentQuestion.correct ? "correct" : "wrong"}`}
                      role="status"
                    >
                      {quizAnswer === currentQuestion.correct
                        ? "Doğru. "
                        : "Bu cevap doğru değil. "}
                      {currentQuestion.explanation}
                      <button className="text-button" onClick={nextQuiz}>
                        {quizIndex === effectiveQuizQuestions.length - 1
                          ? "Sonucu gör"
                          : "Sonraki soru"}{" "}
                        <ArrowRight size={14} />
                      </button>
                    </div>
                  )}
                </>
              )}
            </section>
            <section className="panel effectiveProjects-card">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">PROJE MERKEZİ</p>
                  <h2>Üret, test et, tamamla</h2>
                </div>
                <button
                  className="text-button"
                  onClick={() => {
                    navigate("Projeler");
                    scrollTo("effectiveProjects");
                  }}
                >
                  Tüm projeler <ArrowRight size={14} />
                </button>
              </div>
              <div className="project-list">
                {effectiveProjects.map(project => (
                  <button
                    className="project-row"
                    key={project.title}
                    aria-pressed={completedProjects.includes(project.title)}
                    onClick={() => toggleProject(project.title)}
                  >
                    <span
                      className={`project-check ${completedProjects.includes(project.title) ? "done" : ""}`}
                    >
                      {completedProjects.includes(project.title) && (
                        <Check size={13} />
                      )}
                    </span>
                    <span>
                      <b>{project.title}</b>
                      <small>{project.detail}</small>
                    </span>
                    <em>{project.tag}</em>
                  </button>
                ))}
              </div>
            </section>
          </div>
          <section className="panel glossary-section" id="glossary">
            <div className="section-heading">
              <div>
                <p className="eyebrow">SÖZLÜK</p>
                <h2>Unreal Engine terimleri</h2>
                <p className="section-subtitle">
                  İngilizce terim, Türkçe karşılık ve kullanım amacı tek yerde.
                </p>
              </div>
              <Compass size={18} />
            </div>
            <div className="glossary-grid">
              {[
                ["Actor", "Sahnedeki herhangi bir varlık"],
                ["Pawn", "Oyuncu veya AI tarafından kontrol edilebilen Actor"],
                ["Character", "Yürüme bileşeni olan Pawn"],
                ["Component", "Actor'a eklenen işlevsel parça"],
                ["Widget", "UMG arayüz öğesi"],
                [
                  "Game Mode",
                  "Oyunun kurallarını ve sınıflarını belirleyen yapı",
                ],
              ].map(([term, definition]) => (
                <div className="glossary-item" key={term}>
                  <b>{term}</b>
                  <span>{definition}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>
      {selectedLesson && (
        <div
          className="modal-backdrop"
          role="presentation"
          onMouseDown={event => {
            if (event.target === event.currentTarget) setSelectedLesson(null);
          }}
        >
          <article
            className="lesson-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="lesson-title"
          >
            <button
              className="modal-close icon-button"
              aria-label="Dersi kapat"
              onClick={() => setSelectedLesson(null)}
            >
              <X size={18} />
            </button>
            <div className="lesson-modal-header">
              <span className={`lesson-number ${selectedLesson.accent}`}>
                UE5
              </span>
              <div>
                <p className="eyebrow">
                  {selectedLesson.module} · {selectedLesson.level}
                </p>
                <h2 id="lesson-title">{selectedLesson.title}</h2>
                <span>
                  {selectedLesson.duration} · İlerleme:{" "}
                  {selectedLesson.progress}%
                </span>
              </div>
            </div>
            <ProgressBar
              value={selectedLesson.progress}
              color={selectedLesson.accent}
            />
            {(() => {
              const deep =
                extendedLessonContent[selectedLesson.id] ??
                defaultExtendedLessonContent;
              const dive =
                lessonDeepDive[selectedLesson.id] ?? {
                  practice: deep.workflow.slice(0, 2),
                  debugChecklist: deep.checkpoints.slice(0, 3),
                  stretchGoal: deep.assignment,
                };
              const evidence =
                lessonEvidence[selectedLesson.id] ?? defaultEvidence;
              return (
                <div className="lesson-content">
                  <h3>Bu derste ne öğreneceksin?</h3>
                  <p>{selectedLesson.objective}</p>
                  <p className="lesson-lead">{deep.summary}</p>
                  <h3>Konu anlatımı</h3>
                  <p>{selectedLesson.explanation}</p>
                  <div className="lesson-concepts">
                    <h3>Temel kavramlar</h3>
                    {deep.concepts.map(concept => (
                      <div className="lesson-concept" key={concept.term}>
                        <strong>{concept.term}</strong>
                        <p>{concept.explanation}</p>
                      </div>
                    ))}
                  </div>
                  <h3>Ön koşul</h3>
                  <p>{evidence.prerequisites}</p>
                  <h3>Uygulama workflow'u</h3>
                  <ol>
                    {deep.workflow.map(step => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                  <h3>Ders adımları</h3>
                  <ol>
                    {selectedLesson.steps.map(step => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                  <h3>Kontrol noktaları</h3>
                  <ul>
                    {deep.checkpoints.map(checkpoint => (
                      <li key={checkpoint}>{checkpoint}</li>
                    ))}
                  </ul>
                  <div className="lesson-concepts">
                    <h3>Derinleşme planı</h3>
                    <div className="lesson-concept">
                      <strong>Tekrar pratiği</strong>
                      <ul>
                        {dive.practice.map(item => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="lesson-concept">
                      <strong>Debug kontrol listesi</strong>
                      <ul>
                        {dive.debugChecklist.map(item => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="lesson-concept">
                      <strong>Bir sonraki seviye</strong>
                      <p>{dive.stretchGoal}</p>
                    </div>
                  </div>
                  <h3>Mini proje görevi</h3>
                  <p>{deep.assignment}</p>
                  <h3>Beklenen çıktı</h3>
                  <p>{evidence.deliverable}</p>
                  <h3>Teslim ölçütleri</h3>
                  <ul>
                    {deep.successCriteria.map(criteria => (
                      <li key={criteria}>{criteria}</li>
                    ))}
                  </ul>
                  <h3>Yaygın hatalar</h3>
                  <ul>
                    {evidence.commonMistakes.map(mistake => (
                      <li key={mistake}>{mistake}</li>
                    ))}
                  </ul>
                  <h3>Kullanılan araçlar</h3>
                  <div className="tool-tags">
                    {selectedLesson.tools.map(tool => (
                      <span key={tool}>{tool}</span>
                    ))}
                  </div>
                  <h3>Epic Games kaynakları</h3>
                  <div className="lesson-sources">
                    {evidence.sources.map(source => (
                      <a
                        href={source.url}
                        target="_blank"
                        rel="noreferrer"
                        key={source.url}
                      >
                        {source.label} <ArrowRight size={13} />
                      </a>
                    ))}
                  </div>
                </div>
              );
            })()}
            <div className="lesson-modal-footer">
              <span>
                Sonraki ders: <b>{selectedLesson.next}</b>
              </span>
              <button className="primary-button" onClick={completeLesson}>
                {selectedLesson.progress >= 100 ? (
                  <Check size={16} />
                ) : (
                  <Save size={16} />
                )}{" "}
                {selectedLesson.progress >= 100
                  ? "Tamamlandı"
                  : "Dersi tamamla"}
              </button>
            </div>
          </article>
        </div>
      )}
      {settingsOpen && (
        <div
          className="modal-backdrop"
          role="presentation"
          onMouseDown={event => {
            if (event.target === event.currentTarget) setSettingsOpen(false);
          }}
        >
          <article
            className="settings-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="settings-title"
          >
            <div className="section-heading">
              <div>
                <p className="eyebrow">ÇALIŞMA ALANI</p>
                <h2 id="settings-title">Ayarlar</h2>
              </div>
              <button
                className="icon-button"
                aria-label="Ayarları kapat"
                onClick={() => setSettingsOpen(false)}
              >
                <X size={18} />
              </button>
            </div>
            <label className="setting-row">
              <span>
                <b>Azaltılmış hareket</b>
                <small>Geçişleri ve yumuşak kaydırmayı azalt.</small>
              </span>
              <input
                type="checkbox"
                checked={reducedHints}
                onChange={event => setReducedHints(event.target.checked)}
              />
            </label>
            <label className="setting-row">
              <span>
                <b>Otomatik ilerleme kaydı</b>
                <small>Ders tamamlandığında bu cihazda kaydet.</small>
              </span>
              <input type="checkbox" checked readOnly />
            </label>
            <button className="outline-button" onClick={switchAccount}>
              Hesap değiştir
            </button>
            <button
              className="primary-button"
              onClick={() => setSettingsOpen(false)}
            >
              <SlidersHorizontal size={15} /> Kaydet ve kapat
            </button>
          </article>
        </div>
      )}
    </div>
  );
}
