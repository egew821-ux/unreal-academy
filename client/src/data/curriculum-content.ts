export type ExtendedLessonContent = {
  summary: string;
  concepts: { term: string; explanation: string }[];
  workflow: string[];
  checkpoints: string[];
  assignment: string;
  successCriteria: string[];
};

export type LessonDeepDive = {
  practice: string[];
  debugChecklist: string[];
  stretchGoal: string;
};

/**
 * Her ders için kart özetinden ayrı, uygulamaya dönük öğretim gövdesi.
 * Terimler Epic Games dokümanlarındaki İngilizce adlarıyla korunur.
 */
export const extendedLessonContent: Record<string, ExtendedLessonContent> = {
  "intro-engine": {
    summary: "Bu derste Unreal Editor'ı yalnızca tanımayacak, ilk projenin dosya–level–Actor ilişkisini kurup çalışan bir PIE döngüsüyle doğrulayacaksın.",
    concepts: [
      { term: "Project", explanation: "Ayarlar, asset'ler, haritalar ve kaynak kodu için ortak çalışma alanıdır. Proje klasörünü taşımadan önce Unreal Editor'ı kapatmak ve düzenli bir klasör standardı kullanmak önemlidir." },
      { term: "Level / Map", explanation: "Oyunun oynanan veya düzenlenen dünyasıdır. Actor'lar level içinde yaşar; birden fazla map menü, oyun alanı ve test sahnesi olarak ayrılabilir." },
      { term: "PIE (Play In Editor)", explanation: "Editörden çıkmadan oyunun çalışma zamanını simüle eder. Editör görünümünde doğru duran bir sistemin gerçek runtime davranışını kontrol etmek için temel test döngüsüdür." }
    ],
    workflow: [
      "Games > Third Person şablonuyla Blueprint projesi oluştur; proje adında boşluk ve özel karakter kullanma.",
      "Content Drawer içinde Maps, Blueprints, Materials ve UI klasörlerini oluştur; asset'leri tek bir klasöre yığma.",
      "World Outliner'da başlangıç Actor'larını seçerek Details panelindeki transform ve component bilgilerini incele.",
      "Play, Simulate ve Stop arasındaki farkı test et; PIE sırasında yapılan geçici değişikliklerin kalıcı olmadığını gözlemle.",
      "Projeyi kapatıp yeniden açarak map'in, klasörlerin ve başlangıç ayarlarının korunduğunu doğrula."
    ],
    checkpoints: ["Project Browser'da doğru hedef platformu seçebiliyorum.", "Bir asset'in Content Browser'daki yolunu açıklayabiliyorum.", "PIE ile açılan karakteri hareket ettirebiliyor ve oyunu durdurabiliyorum.", "Editor state ile runtime state arasındaki farkı biliyorum."],
    assignment: "Kendi proje adınla küçük bir test map'i oluştur. Map'e üç Static Mesh ve bir ışık yerleştir, sonra PIE ekran görüntüsünü ve Content klasör ağacını teslim notuna ekle.",
    successCriteria: ["Proje yeniden açıldığında map doğru yükleniyor.", "Outliner'da anlamlı isimlendirme ve klasörleme var.", "PIE sırasında kamera/karakter çalışıyor.", "Content klasörlerinde yinelenen veya kayıp asset yok."]
  },
  viewport: {
    summary: "Viewport'u bir kamera gibi değil, sahne düzenleme aracı gibi kullanmayı öğreneceksin: seçim, odaklanma, transform uzayı, snapping ve görünüm kontrolü aynı çalışma rutininin parçalarıdır.",
    concepts: [
      { term: "Perspective / Orthographic", explanation: "Perspective derinliği ve kamera hissini gösterir; Orthographic görünüm ölçüm ve hizalama için perspektif bozulmasını kaldırır." },
      { term: "Transform Gizmo", explanation: "Translate, Rotate ve Scale modlarını eksen bazında uygular. World Space dünya eksenlerini, Local Space Actor'ın kendi eksenlerini kullanır." },
      { term: "Snapping", explanation: "Actor'ları grid, dönüş açısı veya ölçek adımlarına oturtur. Tekrarlanabilir level design için rastgele sürüklemeden daha güvenilirdir." }
    ],
    workflow: ["Sağ tık + WASD ile viewport kamerasını hareket ettir ve mouse wheel ile hızını değiştir.", "Bir Actor seç, F ile odaklan; ardından Alt + sol mouse ile orbit ve orta mouse ile pan dene.", "W/E/R kısayollarıyla Translate/Rotate/Scale modlarını değiştir.", "Grid, Rotation ve Scale snapping değerlerini değiştirip aynı Actor'ın sonuçlarını karşılaştır.", "World/Local Space ve Pivot/Center seçeneklerini kullanarak bir prop grubunu hizala."],
    checkpoints: ["Seçili Actor'a kaybolmadan geri dönebiliyorum.", "World ve Local eksenlerinin ne zaman kullanılacağını açıklayabiliyorum.", "Snapping ile iki prop'u aynı hizada yerleştirebiliyorum.", "Viewport gizmo değişikliğini Details panelindeki değerle kontrol ediyorum."],
    assignment: "Üç kutu ve iki silindirden oluşan küçük bir platform düzenle. Aynı grid ve rotation snapping ayarlarıyla tekrar edilebilir bir pattern oluştur.",
    successCriteria: ["Objeler zemine gömülmüyor veya havada kalmıyor.", "Aynı ölçüdeki objeler aynı grid'e hizalı.", "Transform değerleri Details panelinde okunabilir.", "Sahne farklı viewport açılarında anlaşılabilir görünüyor."]
  },
  actors: {
    summary: "Actor'ı yalnızca sahneye bırakılan model olarak değil, component'lerden oluşan ve runtime'da davranış kazanabilen bir temel sınıf olarak ele alacaksın.",
    concepts: [
      { term: "Actor", explanation: "Level'e yerleştirilebilen temel nesnedir. Static Mesh, Light, Camera ve Blueprint class'ları Actor ailesinin farklı kullanım biçimleridir." },
      { term: "Component", explanation: "Actor'a işlev veya görünüm ekleyen parçadır. Bir Static Mesh Component görsel temsil sağlarken Collision veya Audio Component farklı sorumluluk taşır." },
      { term: "Instance", explanation: "Aynı class veya asset'in level içindeki örneğidir. Class'taki ortak değişiklikler ile instance override'larının farkını takip etmek gerekir." }
    ],
    workflow: ["Place Actors panelinden temel mesh'ler ekle ve her birine Mesh_Floor_A, Mesh_Wall_A gibi anlamlı ad ver.", "Details > Transform altında Location, Rotation ve Scale değerlerini tablo gibi düzenle.", "Duplicate ile tekrar eden parçalar oluştur; Alt sürükleme ile kopya davranışını karşılaştır.", "Collision görünümünü test et; oyuncunun mesh'in içinden geçip geçmediğini PIE'da kontrol et.", "World Outliner'da klasörler ve parent-child ilişkileriyle sahneyi okunabilir tut."],
    checkpoints: ["Actor ile asset arasındaki farkı anlatabiliyorum.", "Bir Actor'a component ekleyip Details panelinden düzenleyebiliyorum.", "Instance override'ın class asset'ini değiştirmediğini biliyorum.", "Collision sorununu yalnızca görünüşe bakarak değil PIE ile test ediyorum."],
    assignment: "Bir 'training_room' sahnesi kur: zemin, iki duvar, kapı boşluğu, üç dekor prop. Her Actor'ı isimlendir ve collision'ı oyuncu hareketiyle test et.",
    successCriteria: ["Oyuncu zemin üzerinde kalıyor.", "Duvar ve dekor collision sonuçları beklenen gibi.", "Outliner'da en az üç mantıklı klasör var.", "Transform değerleri tekrar üretilebilir biçimde kaydedilmiş."]
  },
  materials: {
    summary: "PBR Material mantığını okuyacak, Material Parent ile Material Instance sorumluluklarını ayıracak ve bir yüzeyi parametrelerle yeniden kullanacaksın.",
    concepts: [
      { term: "PBR", explanation: "Physically Based Rendering, yüzeyin ışıkla fiziksel olarak tutarlı tepki vermesini hedefler. Base Color rengi; Metallic metalik davranışı; Roughness yansımanın dağınıklığını belirler." },
      { term: "Material Parent", explanation: "Grafiğin ve ortak kuralların bulunduğu ana materyaldir. Karmaşık graph'ı tek tek mesh'lerde tekrarlamak yerine burada tutmak daha sürdürülebilirdir." },
      { term: "Material Instance", explanation: "Parent graph'ını yeniden compile etmeden açığa çıkarılmış parameter değerlerini değiştirir. Renk varyasyonları ve sanatçı iterasyonu için verimlidir." }
    ],
    workflow: ["Material oluştur, Shading Model ve Blend Mode ayarlarının yüzey amacına uygun olduğunu kontrol et.", "Constant3Vector'ı Base Color'a bağla; Metallic'i metal olmayan yüzeylerde 0'a yakın tut.", "Scalar Parameter ile Roughness, Vector Parameter ile renk tanımla.", "Material Instance oluşturup aynı mesh üzerinde iki farklı görünüm üret.", "Material Editor preview küresindeki sonucu sahne ışığı altında da test et."],
    checkpoints: ["Base Color, Metallic ve Roughness farkını örnekle açıklayabiliyorum.", "Parent graph ile Instance parametresini karıştırmıyorum.", "Blend Mode değişiminin şeffaflık ve maliyete etkisini biliyorum.", "Material'ı sahnede farklı ışık açılarında değerlendiriyorum."],
    assignment: "Ahşap, metal ve boyalı yüzey için tek bir parent materyal ailesi kur. En az üç instance üret ve her birinde parametrelerin neden farklı olduğunu yaz.",
    successCriteria: ["Üç instance aynı parent'ı kullanıyor.", "Parameter isimleri anlaşılır.", "Yüzeyler ışık altında ayırt edilebilir.", "Şeffaflık gerekiyorsa Blend Mode bilinçli seçilmiş."]
  },
  lighting: {
    summary: "Lighting çalışmasında amaç yalnızca sahneyi aydınlatmak değil; ışık türü, yön, exposure, reflection ve performans arasındaki ilişkiyi ölçerek görsel bir karar vermektir.",
    concepts: [
      { term: "Directional Light", explanation: "Uzak bir güneş gibi paralel ışın üretir; yönü ve açısı gölge yönünü belirler. Dış mekân başlangıç aydınlatmasında sık kullanılır." },
      { term: "Lumen", explanation: "UE5'in dinamik global illumination ve reflection çözümüdür. Sahne veya ışık değişimlerine hızlı tepki verir; hedef platform maliyeti ayrıca ölçülmelidir." },
      { term: "Exposure", explanation: "Kameranın algıladığı parlaklık aralığını etkiler. Yanlış exposure'ı ışık yoğunluğunu rastgele artırarak telafi etmek renk ve gölge dengesini bozar." }
    ],
    workflow: ["Directional Light, Sky Atmosphere ve gerekirse Sky Light ekleyerek gün ışığı temeli oluştur.", "Project Settings ve post-process ayarlarında Lumen GI/reflections seçimini kontrol et.", "Bir key light, fill light ve rim light düzeniyle okunabilir bir hero prop oluştur.", "Exposure compensation'ı sabitle; sonra yalnızca ışık yoğunluğu ve rengiyle karşılaştırma yap.", "Lumen açık/kapalı ve farklı kalite ayarlarında görüntü ile frame time farkını not et."],
    checkpoints: ["Key/fill/rim ışık rollerini ayırabiliyorum.", "Lumen'ın dinamik tepki sağladığını ama ücretsiz performans olmadığını biliyorum.", "Gölge yönünü ışık rotasyonuyla kontrol edebiliyorum.", "Görüntü kalitesi ile frame time arasında ölçüme dayalı seçim yapıyorum."],
    assignment: "Aynı sahnenin gün, gün batımı ve korku atmosferi olmak üzere üç lighting varyantını üret. Her varyant için ışık ayarlarını ve gözlemlediğin performansı kaydet.",
    successCriteria: ["Hero prop her varyantta okunabilir.", "Gölge yönleri tutarlı.", "Exposure ile renk dengesizliği oluşmuyor.", "En az bir ölçüm veya karşılaştırma notu var."]
  },
  "blueprint-intro": {
    summary: "Blueprint graph'ını node koleksiyonu olarak değil, execution akışı ile data akışının birlikte çalıştığı görsel bir program olarak okuyacaksın.",
    concepts: [
      { term: "Blueprint Class", explanation: "Bir Actor, Pawn veya Component davranışını görsel olarak tanımlayan class'tır. Level Blueprint'e göre yeniden kullanılabilir ve test edilebilir bir yapı sunar." },
      { term: "Execution Pin", explanation: "Beyaz kablo, node'ların hangi sırayla çalışacağını taşır. Data pinleri ise değer taşır; ikisini bağlamak aynı anlama gelmez." },
      { term: "Variable", explanation: "State tutar. Get değeri okur, Set değeri değiştirir. Public/Instance Editable gibi erişim ayarları class dışından nasıl düzenlenebileceğini belirler." }
    ],
    workflow: ["Actor Blueprint oluştur, Components paneline Static Mesh ekle ve root component ilişkisini incele.", "Event BeginPlay'den Print String'e execution kablosu bağla; Compile ve PIE ile doğrula.", "Boolean ve Float değişken oluştur, default değer ver; Get/Set düğümlerini bağla.", "Branch ile Boolean state'e göre iki farklı Print String sonucu üret.", "Tekrarlanan akışı Function içine al ve input/output pinleriyle sadeleştir."],
    checkpoints: ["Level Blueprint ile Actor Blueprint kullanım amacını ayırabiliyorum.", "Exec ve data pinlerini doğru bağlıyorum.", "Compile hatasını runtime testinden önce fark ediyorum.", "Bir değişkenin default, instance ve runtime değerlerini ayırabiliyorum."],
    assignment: "BP_ToggleLight adlı Actor Blueprint oluştur. E tuşu daha sonra eklenecek şekilde, şimdilik BeginPlay ve bir Boolean state ile iki farklı debug mesajı üret.",
    successCriteria: ["Graph soldan sağa okunabilir.", "Değişken isimleri anlamlı.", "Branch iki sonucu da test edilebilir.", "Compile ve PIE hatasız çalışıyor."]
  },
  input: {
    summary: "Enhanced Input ile fiziksel cihaz tuşlarını doğrudan gameplay koduna gömmek yerine Action ve Mapping Context katmanlarıyla esnek bir kontrol sistemi kuracaksın.",
    concepts: [
      { term: "Input Action", explanation: "Oyuncunun niyetini temsil eder: Move, Look, Jump veya Interact. Klavye ve gamepad gibi cihazlardan bağımsız bir gameplay sözleşmesidir." },
      { term: "Input Mapping Context", explanation: "Action'ların fiziksel tuşlarla eşleşmesini ve önceliğini taşır. Menü ve gameplay için farklı context'ler etkinleştirilebilir." },
      { term: "Trigger / Modifier", explanation: "Trigger aksiyonun ne zaman etkinleşeceğini, Modifier ise gelen değerin nasıl dönüştürüleceğini belirler." }
    ],
    workflow: ["IA_Move, IA_Look ve IA_Interact Input Action asset'lerini uygun value type ile oluştur.", "IMC_Player içinde klavye ve gamepad eşleşmeleri tanımla; aynı Action'a birden fazla key ekle.", "BeginPlay veya uygun local player başlangıcında Mapping Context'i ekle.", "Started, Triggered ve Completed event'lerini farklı kullanım amaçlarıyla test et.", "Gamepad dead zone ve modifier değerlerini değiştirerek edge case davranışını gözlemle."],
    checkpoints: ["Action ile fiziksel key mapping farkını açıklayabiliyorum.", "Context'in runtime'da eklenmediğinde neden event'in çalışmadığını biliyorum.", "Hold, press ve release davranışlarını ayırıyorum.", "Klavye ve gamepad'i aynı gameplay event'ine bağlayabiliyorum."],
    assignment: "Interact sistemi prototipi oluştur: E ve gamepad face button aynı IA_Interact Action'ını tetiklesin; ekranda 'Etkileşim algılandı' mesajı göster.",
    successCriteria: ["İki cihaz aynı event'e ulaşıyor.", "Mapping Context yalnızca bir kez ekleniyor.", "Started/Completed davranışı tutarlı.", "Input yokken sistem gereksiz Tick kullanmıyor."]
  },
  beginplay: {
    summary: "Runtime başlangıcını deterministik kurmayı, değişkenleri doğru yerde başlatmayı ve BeginPlay ile her frame çalışan Tick'i birbirine karıştırmamayı öğreneceksin.",
    concepts: [
      { term: "BeginPlay", explanation: "Actor veya component oyun dünyasında başladığında tetiklenir. Referans alma, başlangıç state'i kurma ve ilk UI hazırlığı için uygundur." },
      { term: "Construction Script", explanation: "Editor'da instance değiştiğinde de çalışabilir; görsel önizleme ve construction-time kurulum için kullanılır, runtime başlangıcıyla aynı şey değildir." },
      { term: "Tick", explanation: "Her frame çalışabilir ve pahalı işlemler için risklidir. Sürekli ölçüm veya zaman tabanlı davranış gerekmedikçe event/timer tercih edilmelidir." }
    ],
    workflow: ["IsReady, Health ve InteractionCount değişkenlerini oluştur; default değerleri bilinçli seç.", "BeginPlay'de state'i kur, Print String ile yalnızca bir kez çalıştığını doğrula.", "Bir Branch ile IsReady true/false akışlarını ayır.", "Tick yerine Timer by Event veya input event ile tekrarlanan davranışı karşılaştır.", "Editor'da instance override yaptığında runtime default ile farkı test et."],
    checkpoints: ["BeginPlay, Construction Script ve Tick farkını açıklayabiliyorum.", "State başlangıç değerlerini tek yerde kuruyorum.", "Branch koşulunu debug mesajıyla doğruluyorum.", "Sürekli çalışan akışın maliyetini sorguluyorum."],
    assignment: "Hazır olma state'i olan bir kapı kontrolcüsü kur. BeginPlay'de kapı kapalı başlasın; bir debug input ile hazır/kapalı durumunu değiştir ve Branch sonucu yazdır.",
    successCriteria: ["Başlangıç state'i her PIE oturumunda deterministik.", "Event akışı tek seferlik işlemleri tekrar etmiyor.", "Değişken isimleri ve default değerler açıklanabilir.", "Tick gereksiz yere kullanılmıyor."]
  },
  ui: {
    summary: "UMG ile yalnızca ekrana widget koymayacak, oyun verisini UI'ya taşıyan temiz bir Widget Blueprint akışı ve temel menü etkileşimi kuracaksın.",
    concepts: [
      { term: "Widget Blueprint", explanation: "UI hiyerarşisini ve widget'a ait görsel/etkileşim mantığını tanımlar. Canvas, Overlay, Size Box ve diğer container'lar yerleşimi düzenler." },
      { term: "Create Widget / Add to Viewport", explanation: "Create Widget instance üretir; Add to Viewport onu görünür katmana ekler. Birini yapıp diğerini unutmak sık görülen hatadır." },
      { term: "Binding ve Event", explanation: "Binding değeri sık okuyabilir; event tabanlı güncelleme yalnızca veri değiştiğinde çalıştığı için çoğu gameplay UI'sında daha kontrollüdür." }
    ],
    workflow: ["WBP_HUD oluştur; root Canvas yerine gerektiğinde Overlay/Size Box ile responsive hiyerarşi kur.", "Health Progress Bar, objective Text ve etkileşim prompt'u ekle.", "Player Controller veya HUD başlangıcında Create Widget ile instance üretip Add to Viewport çağır.", "Bir custom event ile Health değerini güncelle; binding ve event tabanlı yaklaşımı karşılaştır.", "DPI scaling ve farklı ekran oranlarında anchor/size davranışını test et."],
    checkpoints: ["Widget instance ile Widget class farkını biliyorum.", "UI'nın gameplay actor'ına doğrudan bağımlılığını azaltabiliyorum.", "Binding'in her frame maliyetini değerlendirebiliyorum.", "Klavyeyle menü butonlarına erişimi test ediyorum."],
    assignment: "Can, görev metni ve 'Devam et' butonu içeren bir HUD oluştur. Can değiştiğinde yalnızca ilgili widget güncellensin; 390px genişlikte taşma yapmasın.",
    successCriteria: ["Widget PIE'da bir kez ekleniyor.", "Can değeri değişince progress bar doğru güncelleniyor.", "Metin okunabilir ve ekran dışına taşmıyor.", "Buton hover/focus/click durumları ayırt edilebilir."]
  },
  animation: {
    summary: "Animation Blueprint içinde karakter hızını gameplay'den okuyup State Machine ve Blend Space ile idle/walk/run geçişlerine dönüştüreceksin.",
    concepts: [
      { term: "AnimGraph", explanation: "Pose'ların ve animasyon düğümlerinin runtime'da birleştirildiği graph'tır. State Machine çıktısı burada karakterin final pozuna bağlanır." },
      { term: "State Machine", explanation: "Idle, Walk ve Run gibi durumları ve bu durumlar arasındaki geçiş koşullarını düzenler." },
      { term: "Blend Space", explanation: "Speed gibi sürekli bir değeri animasyonlar arasında yumuşak geçişe çevirir; ani state kesilmelerini azaltır." }
    ],
    workflow: ["Skeletal Mesh'e uygun Animation Blueprint oluştur ve Preview Mesh'i kontrol et.", "Event Graph'ta Try Get Pawn Owner üzerinden karakter hızını al.", "Velocity'den Vector Length üret; Speed değişkenini güncelle.", "Idle/Locomotion State Machine kur ve Speed eşiklerini transition rule olarak tanımla.", "Turn, jump ve air state'lerini eklemeden önce temel locomotion'ı PIE'da sabitle."],
    checkpoints: ["Skeletal Mesh ile Animation Blueprint eşleşmesini kontrol ediyorum.", "Speed'in world velocity'den türetildiğini açıklayabiliyorum.", "Transition rule'ların neden bir eşik kullandığını biliyorum.", "Animasyon titremesini hız, root motion ve update sıklığıyla araştırıyorum."],
    assignment: "Idle–Walk–Run locomotion sistemi kur. Speed 0, 150 ve 350 civarında üç pozun geçişini kaydet; karakter dururken ayak kaymasını gözlemle.",
    successCriteria: ["Preview ve PIE aynı temel davranışı gösteriyor.", "Geçişler keskin değil, kontrollü.", "Speed değeri debug edilebilir.", "Yanlış skeleton veya boş pose hatası yok."]
  },
  niagara: {
    summary: "Niagara'da emitter ve system ayrımını anlayıp basit bir kıvılcım/duman efektini spawn, lifetime, material ve parametrelerle kontrol edeceksin.",
    concepts: [
      { term: "Emitter", explanation: "Parçacıkların spawn, update ve render davranışını tanımlayan modüler parçadır." },
      { term: "Niagara System", explanation: "Bir veya daha fazla emitter'ı bir araya getirir; sahnede tetiklenen asıl efekt asset'idir." },
      { term: "Bounds", explanation: "Efektin görünür kabul edilen hacmini tanımlar. Çok küçük bounds parçacığı erken keser; çok büyük bounds performans maliyetini artırabilir." }
    ],
    workflow: ["Yeni Niagara System oluştur ve hazır bir emitter'ı incele; her module'ün spawn/update/render aşamasını ayır.", "Spawn Rate, Lifetime, Initial Size ve Initial Velocity değerlerini tek tek değiştir.", "Sprite Renderer material'ını düzenle; renk ve opacity'nin parçacık ömrüyle ilişkisini kur.", "Expose Parameters ile sanatçı ayarlarını system seviyesine çıkar.", "Efekti Actor component ve Blueprint event üzerinden spawn/destroy ederek test et."],
    checkpoints: ["Emitter ile System farkını açıklayabiliyorum.", "Spawn rate ile particle lifetime'ın toplam yoğunluğu nasıl etkilediğini biliyorum.", "Material ve renderer ayarlarının görünüşe etkisini izliyorum.", "Bounds ve GPU/CPU maliyeti arasındaki ilişkiyi sorguluyorum."],
    assignment: "Oyuncu yaklaştığında görünen küçük bir kamp ateşi efekti üret. Alev rengi, spawn rate ve lifetime parametrelerini system dışından ayarlanabilir yap.",
    successCriteria: ["Efekt spawn ve destroy edilebiliyor.", "Parametreler yeniden compile etmeden test ediliyor.", "Parçacıklar kameradan gereksiz uzakta çalışmıyor.", "Bounds parçacıkları kesmiyor."]
  },
  audio: {
    summary: "Ses tasarımında asset'i oynatmanın ötesine geçip konum, attenuation, concurrency ve MetaSounds parametreleriyle kontrollü bir runtime ses olayı kuracaksın.",
    concepts: [
      { term: "Sound Wave / MetaSound Source", explanation: "Sound Wave kayıtlı ses verisidir; MetaSound Source ise node graph ile üretim, işleme ve parametre kontrolü sağlayan ses kaynağıdır." },
      { term: "Attenuation", explanation: "Dünya içindeki sesin mesafe, spatialization ve cone davranışını tanımlar. 2D UI sesi ile 3D dünya sesi aynı ayara ihtiyaç duymaz." },
      { term: "Concurrency", explanation: "Aynı sesin kaç instance'ının eşzamanlı çalabileceğini ve limit aşıldığında hangisinin duracağını kontrol eder." }
    ],
    workflow: ["Bir etkileşim Sound Wave'i ve gerekirse MetaSound Source oluştur; asset'i Content klasöründe düzenle.", "Attenuation asset'inde spatialization ve falloff eğrisini ayarla.", "Play Sound at Location ile sesi dünyada tetikle; UI sesi için 2D yaklaşımı ayrıca test et.", "MetaSound graph'ında volume veya pitch parametresi expose et ve Blueprint'ten gönder.", "Aynı sesi hızlı tekrarlayarak concurrency limitini ve ses yığılmasını gözlemle."],
    checkpoints: ["2D ve 3D ses farkını açıklayabiliyorum.", "Attenuation ile uzaklık davranışını ayarlayabiliyorum.", "MetaSound parametresini runtime'da değiştirebiliyorum.", "Ses limitini kontrol etmeden spam üretmiyorum."],
    assignment: "Bir kapı etkileşimi için açılma, kapanma ve kilitli sesleri tasarla. Seslerin konumdan gelmesini ve hızlı tekrarın concurrency ile sınırlanmasını sağla.",
    successCriteria: ["Ses doğru dünya konumundan geliyor.", "Uzaklaşınca ses davranışı doğal azalıyor.", "Kilitli durumda yanlış açılma sesi çalmıyor.", "Hızlı tetikleme ses duvarı oluşturmuyor."]
  },
  ai: {
    summary: "AI Perception'dan gelen duyusal veriyi Blackboard'a yazıp Behavior Tree içinde takip kararına dönüştüreceksin; sistemin kaybetme ve durma durumlarını da tasarlayacaksın.",
    concepts: [
      { term: "AI Controller", explanation: "Pawn'ın karar ve kontrol katmanıdır. Perception component, Blackboard ve Behavior Tree'yi birlikte yönetebilir." },
      { term: "Blackboard", explanation: "AI çalışma zamanındaki hedef Actor, konum ve durum anahtarlarını taşır. Key türü Behavior Tree task'larının beklediği veriyle uyumlu olmalıdır." },
      { term: "Behavior Tree", explanation: "Selector, Sequence, Decorator ve Task düğümleriyle karar akışı kurar. Başarılı takip kadar hedef kaybı da ağacın parçasıdır." }
    ],
    workflow: ["AI Controller, AI Character/Pawn ve Blackboard asset'lerini oluştur; Auto Possess ayarını kontrol et.", "Blackboard'da TargetActor Object ve gerekirse LastKnownLocation Vector key'leri tanımla.", "AI Perception component'e Sight sense ekle; görüş yarıçapı, peripheral angle ve lose sight değerlerini ayarla.", "On Target Perception Updated event'inde hedefi Blackboard'a yaz veya temizle.", "Behavior Tree'de hedef varsa Move To, yoksa devriye/idle Sequence'i çalıştır."],
    checkpoints: ["AI Controller'ın Pawn'ı kontrol ettiğini biliyorum.", "Perception verisini Blackboard key'ine bağlayabiliyorum.", "Selector ve Sequence davranışını örnekleyebiliyorum.", "Hedef kaybolduğunda AI'nın sonsuza kadar eski hedefi takip etmediğini test ediyorum."],
    assignment: "Bir devriye AI'ı oluştur. Oyuncuyu gördüğünde takip etsin, görüş kaybolunca son konuma gitsin ve kısa süre sonra devriyeye dönsün.",
    successCriteria: ["AI doğru Pawn tarafından possessed.", "Görüş alanı ve mesafe ayarlanmış.", "TargetActor eklenip temizleniyor.", "Hedef kaybı için bitiş davranışı var."]
  },
  save: {
    summary: "Save Game sistemiyle hangi verinin kalıcı olması gerektiğini seçip slot'a yazma, varlık kontrolü, yükleme ve sürüm uyumluluğu için temel bir kayıt akışı kuracaksın.",
    concepts: [
      { term: "SaveGame Class", explanation: "Kaydedilecek değişkenleri tanımlayan veri sınıfıdır. Runtime Actor referansı yerine kalıcı olması gereken basit değerler, isimler ve durumlar tercih edilir." },
      { term: "Slot", explanation: "Kayıt dosyasının isimlendirilmiş hedefidir. Profile_01 gibi sabit ve açık bir slot adı kullanmak testte yanlış kaydı yükleme riskini azaltır." },
      { term: "Save / Load Boundary", explanation: "Kaydetme isteği ile oyun state'ini uygulama anını ayırmak gerekir. Load sonrası level, UI ve Actor state'leri yeniden kurulmalıdır." }
    ],
    workflow: ["SG_PlayerProgress sınıfı oluştur; coins, completedDoors ve lastMap gibi serializable alanlar tanımla.", "Create Save Game Object ile varsayılan kayıt oluştur ve alanları mevcut state'ten doldur.", "Save Game to Slot ile açık bir slot adına yaz; başarı sonucunu logla.", "Does Save Game Exist ile ilk açılış ve kayıtlı kullanıcı akışını ayır.", "Load Game from Slot sonrası cast et, state'i Actor/UI sistemlerine uygula ve bozuk slot senaryosunu test et."],
    checkpoints: ["Kaydedilebilir veri ile runtime object referansını ayırıyorum.", "Slot adı ve kullanıcı/harita kapsamını açıklayabiliyorum.", "İlk açılışta kayıt yok akışını ele alıyorum.", "Load sonrası UI'nın eski değerde kalmadığını kontrol ediyorum."],
    assignment: "Basit görev sistemi için tamamlanan görev ID'lerini ve oyuncunun coin sayısını kaydet. Oyunu kapatıp açma yerine test slot'unu silerek ilk açılış ve mevcut kayıt akışlarını doğrula.",
    successCriteria: ["Kayıt yoksa varsayılan state geliyor.", "Kayıt varsa doğru slot yükleniyor.", "Load sonrası gameplay ve UI aynı state'i gösteriyor.", "Bozuk veya eksik veri güvenli varsayılanla ele alınıyor."]
  },
  packaging: {
    summary: "Packaging'i tek düğmeli export olarak değil; map listesi, cooking, platform, configuration ve temiz makine testlerinden oluşan bir teslim pipeline'ı olarak öğreneceksin.",
    concepts: [
      { term: "Cooking", explanation: "İçerikleri hedef platformun kullanacağı biçime hazırlar. Paket içine girmesi gereken map ve asset kapsamı doğru tanımlanmalıdır." },
      { term: "Development / Shipping", explanation: "Development debug ve log kolaylığı sağlar; Shipping son kullanıcıya daha yakın, debug bilgisi azaltılmış yapılandırmadır." },
      { term: "Maps & Modes", explanation: "Başlangıç map'i ve oyun modunun hangi sınıflarla açılacağını belirler. Paketlenen harita listesine eklenmeyen level build'de bulunmayabilir." }
    ],
    workflow: ["Project Settings'te Game Instance, GameMode ve Maps & Modes değerlerini kontrol et.", "Packaging Settings'te hedef platformu ve Development/Shipping konfigürasyonunu seç.", "Pakete girecek map'leri açıkça listele; kullanılmayan test map'lerini ayır.", "Development build üret, log ve Saved klasöründeki çıktıyı incele.", "Temiz bir makinede veya ayrı kullanıcı profilinde aç; eksik asset, input ve başlangıç map hatalarını not et."],
    checkpoints: ["Editor'da çalışan map'in neden build'e girmeyebileceğini biliyorum.", "Development ile Shipping farkını açıklayabiliyorum.", "Cook başarısızlığını log'dan araştırabiliyorum.", "Build'i yalnızca kendi makinemde değil temiz ortamda test ediyorum."],
    assignment: "TrainingRoom map'ini Development build olarak paketle. Başlangıç ekranından map'e gir, input ve sesleri test et; çıkan ilk üç log uyarısını sınıflandır.",
    successCriteria: ["Build hedef platformda açılıyor.", "Doğru başlangıç map'i geliyor.", "Input ve asset'ler eksiksiz.", "Build çıktısı ve test notu arşivlenmiş."]
  },
  optimization: {
    summary: "Performans sorununu tahminle değil, aynı senaryoda tekrarlanabilir ölçümle ayıracak; CPU, GPU, draw call ve memory maliyetlerinin farklı kök nedenlerini inceleyeceksin.",
    concepts: [
      { term: "Frame Time", explanation: "Bir frame'in tamamlanma süresidir. Game, Draw ve GPU sürelerini ayrı okumak darboğazın hangi tarafta olduğunu gösterir." },
      { term: "Stat Unit", explanation: "Anlık temel süreleri hızlıca gösterir. Tek örnek yerine aynı kamera ve hareket senaryosunda karşılaştırmalı ölçüm yapılmalıdır." },
      { term: "Unreal Insights / GPU Visualizer", explanation: "Insights CPU ve trace olaylarını derinleştirir; GPU Visualizer render pass maliyetlerini ayırmaya yardımcı olur." }
    ],
    workflow: ["Test sahnesi, çözünürlük ve kamera hareketini sabitle; önce baseline kaydı al.", "Stat Unit ile Frame, Game, Draw ve GPU sürelerini not et.", "GPU Visualizer veya Unreal Insights trace alarak pahalı pass/function bölgesini bul.", "Tek bir değişiklik yap: texture, shadow, mesh instance veya Niagara spawn rate.", "Aynı senaryoyu tekrar çalıştır; kalite kaybı ve frame time farkını birlikte değerlendir."],
    checkpoints: ["CPU-bound ve GPU-bound farkını temel düzeyde ayırabiliyorum.", "Baseline olmadan optimizasyon yapmıyorum.", "Tek değişiklik/tek ölçüm prensibini uyguluyorum.", "Görüntü kalitesi düşüşünü performans kazancıyla birlikte değerlendiriyorum."],
    assignment: "Kendi training room sahnende üç ölçüm al: düşük/yüksek shadow, farklı Niagara spawn rate ve bir texture değişimi. Önce/sonra değerleri ve görsel etkileri tabloya yaz.",
    successCriteria: ["Test koşulları aynı.", "En az üç ölçüm kaydedilmiş.", "Darboğaz hipotezi ölçümle desteklenmiş.", "Optimizasyon sonrası görsel kalite bilinçli değerlendirilmiş."]
  },
  "collision-interaction": {
    summary: "Bu derste oyuncunun baktığı nesneyi Collision ve Line Trace ile bulup, yalnızca gerçekten etkileşilebilir hedeflerde geri bildirim üreten bir temel kuracaksın.",
    concepts: [
      { term: "Collision Channel", explanation: "Trace ve fizik sorgularının hangi nesneleri göreceğini belirler. Özel kanal kullanmak, görünür mesh ile etkileşim kuralını birbirinden ayırır." },
      { term: "Hit Result", explanation: "Trace'in çarptığı Actor, component, konum ve yüzey bilgilerini taşır. Bu veriyi filtrelemeden doğrudan kullanmak yanlış hedef geri bildirimi üretebilir." },
      { term: "Gameplay Tag", explanation: "Bir Actor'ın Interactable gibi anlamını sınıf cast'i yapmadan ifade eder. Birden fazla Blueprint sınıfının ortak davranışa katılmasını kolaylaştırır." }
    ],
    workflow: ["Trace başlangıç ve bitiş noktalarını kamera yönüyle hesapla; Actor konumunu doğrudan kullanma.", "Visibility yerine amaca özel bir trace channel seç ve collision response'ları tek tek test et.", "Out Hit içindeki Hit Actor'ı Is Valid ve tag kontrolünden geçir.", "Hedef değiştiğinde prompt'u güncelle; hedef yok olduğunda eski prompt'u temizle."],
    checkpoints: ["Trace uzunluğunu ve kanalını bilinçli seçiyorum.", "Hit Result içinden güvenli hedef çıkarıyorum.", "Geçersiz hedefte UI geri bildirimini temizliyorum.", "Collision debug görünümünü kullanarak sorunu ayırıyorum."],
    assignment: "Bir kapı, sandık ve dekor prop'u aynı sahneye koy. Yalnızca kapı ve sandıkta etkileşim prompt'u göster; dekorun trace'i engellemediğini doğrula.",
    successCriteria: ["Kapı ve sandık doğru algılanıyor.", "Dekor yanlış hedef olarak raporlanmıyor.", "Hedef değişiminde prompt takılı kalmıyor.", "Collision ayarları kısa bir notla belgelenmiş."]
  },
  "blueprint-functions": {
    summary: "Graph'ı büyütmeden yeniden kullanılabilir davranışlar tasarlayacak, hangi verinin Function'a girip çıktığını açık bir sözleşmeyle belirleyeceksin.",
    concepts: [
      { term: "Function", explanation: "Belirli bir sorumluluğu olan, input/output pinleriyle çağrılabilen Blueprint alt akışıdır. Debug ve tekrar kullanım için graph'ı bölümlere ayırır." },
      { term: "Pure Function", explanation: "Execution pinleri olmadan yalnızca veri üretir. Yan etki oluşturmayan hesaplamalar için okunaklıdır; gameplay state değiştiren işler pure yapılmamalıdır." },
      { term: "Macro", explanation: "Execution akışını da kapsayan yeniden kullanılabilir graph parçasıdır. Kısa ortak akışlarda yararlı, karmaşık iş kurallarında ise Function kadar sınırlandırılabilir değildir." }
    ],
    workflow: ["Önce tekrar eden akışın sorumluluğunu tek cümleyle yaz.", "Function input/output pinlerini varsayılan değerler ve isimlerle tanımla.", "Function içindeki Cast ve global referansları azaltarak test edilebilirliği artır.", "Aynı davranışı Macro ile kurup node okunabilirliği ve debug adımını karşılaştır."],
    checkpoints: ["Bir Function'ın tek sorumluluğunu açıklayabiliyorum.", "Pure Function'ı state değiştiren işte kullanmıyorum.", "Output pinlerini anlamlı adlandırıyorum.", "Function çağrısını iki farklı Actor'da yeniden kullanıyorum."],
    assignment: "Bir kapı için CanOpen fonksiyonu ve OpenDoor fonksiyonu tasarla. Ana graph yalnızca input, kontrol ve sonuç akışını gösterecek kadar sade kalsın.",
    successCriteria: ["Tekrarlanan node grubu kaldırılmış.", "Input/output sözleşmesi okunabilir.", "Fonksiyon iki farklı durumda test edilmiş.", "Hata durumu veya false sonucu ele alınmış."]
  },
  "blueprint-communication": {
    summary: "Cast zincirlerini azaltarak kapı, sandık ve UI gibi sistemlerin ortak bir iletişim sözleşmesi üzerinden haberleşmesini sağlayacaksın.",
    concepts: [
      { term: "Blueprint Interface", explanation: "Farklı sınıfların aynı fonksiyon imzasını uygulamasını sağlar. Çağıran taraf hedefin somut sınıfını bilmeden mesaj gönderebilir." },
      { term: "Event Dispatcher", explanation: "Bir olayın dinleyicilere yayınlanmasını sağlar. Yayıncı dinleyicinin kim olduğunu bilmez; bu da UI ve gameplay sistemlerinin bağını gevşetir." },
      { term: "Direct Cast", explanation: "Özel sınıf özelliklerine erişim için kullanışlıdır ancak her Actor'ın aynı sınıfa dönüşeceğini varsayarsa bağımlılık ve bakım maliyeti üretir." }
    ],
    workflow: ["Interface fonksiyonlarını davranış odaklı ve küçük tut.", "Kapı ile sandığın Interact çağrısına verdiği farklı sonucu test et.", "Dispatcher'ı BeginPlay'de bir kez bind et ve EndPlay'de temizleme ihtiyacını kontrol et.", "Interface olmayan hedefte güvenli false akışı üret; başarısız mesajı oyunu durdurmasın."],
    checkpoints: ["Interface message ile doğrudan Cast farkını biliyorum.", "Dispatcher'ı doğru yaşam döngüsünde bağlıyorum.", "Aynı çağrıyı farklı Actor sınıflarında çalıştırıyorum.", "Bağlantı kopukluğunu debug mesajıyla bulabiliyorum."],
    assignment: "Kapı açıldığında Objective Widget'ına Dispatcher ile bildirim gönder. Aynı interface'i bir sandıkta farklı ses ve sonuçla uygula.",
    successCriteria: ["Kapı ve sandık ortak sözleşmeyle çalışıyor.", "UI somut kapı sınıfını bilmiyor.", "Dispatcher iki kez bind edilip çift mesaj üretmiyor.", "Geçersiz hedef oyunu kırmıyor."]
  },
  "data-assets": {
    summary: "Veri ile davranışı ayırarak item ve görev içeriklerini graph'a yeni node eklemeden çoğaltabileceğin bir data-driven prototip kuracaksın.",
    concepts: [
      { term: "Struct", explanation: "Birbiriyle ilişkili alanları ortak bir veri şekli altında toplar. Data Table satırlarının kolonları çoğunlukla struct üzerinden tanımlanır." },
      { term: "Data Table", explanation: "Aynı struct şemasına sahip satırları isimle erişilebilir hale getirir. Çok sayıda benzer içerik için hızlı düzenleme sağlar." },
      { term: "Primary Data Asset", explanation: "Tek bir tasarım varlığını kimlik, referans ve metadata ile paketler. Asset Browser ve içerik organizasyonu için daha anlamlı olabilir." }
    ],
    workflow: ["Struct alanlarının runtime'da gerçekten ihtiyaç duyulan veriyle sınırlı olduğundan emin ol.", "Row Name için benzersiz ve koddan okunabilir bir adlandırma kuralı kullan.", "Get Data Table Row başarısız olduğunda güvenli varsayılan item döndür veya işlemi durdur.", "Data Asset'i UI, pickup ve envanter akışında aynı kaynaktan okut."],
    checkpoints: ["Veriyi Blueprint graph'ından ayırıyorum.", "Eksik Data Table satırını kontrol ediyorum.", "Aynı item verisini birden fazla sistemde kullanıyorum.", "Struct değişikliğinin tüketicilere etkisini kontrol ediyorum."],
    assignment: "Üç item'lı küçük bir pickup kataloğu kur. Pickup Actor yalnızca Row Name alsın; isim, ikon ve değer bilgisini Data Table'dan okuyup UI'da göstersin.",
    successCriteria: ["Yeni item eklemek için graph değişmiyor.", "Eksik satır güvenli ele alınıyor.", "UI ve pickup aynı veriyi kullanıyor.", "Row Name ve struct alanları belgelenmiş."]
  },
  "ui-menus": {
    summary: "Pause menüsünü yalnızca görsel olarak değil, oyun durumu, input odağı ve klavye/gamepad erişilebilirliğiyle birlikte tasarlayacaksın.",
    concepts: [
      { term: "Input Mode", explanation: "Input'un yalnızca game'e, yalnızca UI'ya veya ikisine birden gönderileceğini belirler. Pause ekranında bu karar açık olmalıdır." },
      { term: "Focus", explanation: "Klavye ve gamepad kullanıcılarının hangi widget ile etkileştiğini gösterir. İlk focus atanmadığında menü fare olmadan kullanılamayabilir." },
      { term: "Pause State", explanation: "Oyunun zaman akışını durdurur ancak UI animasyonu veya menü input'u için bilinçli istisnalar gerekebilir." }
    ],
    workflow: ["Pause açılmadan önce mevcut input mode ve cursor durumunu kaydet.", "Create Widget sonrası Add to Viewport, Set Input Mode ve Set Keyboard Focus sırasını koru.", "Resume ve ESC akışında menüyü kaldır, input mode'u geri yükle ve oyunu devam ettir.", "Mouse, klavye ve gamepad ile aynı menüyü baştan sona test et."],
    checkpoints: ["Pause sırasında karakter hareket etmiyor.", "İlk focus görünür ve gamepad ile ilerlenebiliyor.", "Resume sonrası gameplay input'u geri geliyor.", "Menü tekrar açıldığında duplicate widget oluşmuyor."],
    assignment: "Resume, Settings ve Quit butonları olan bir pause menüsü üret. Ayarlar alt panelinden dönünce focus ana menüdeki doğru butona geri gelsin.",
    successCriteria: ["Pause/resume state'i tutarlı.", "Klavye ve gamepad ile menü tamamlanıyor.", "Focus kaybolmuyor.", "Her açılışta tek widget instance var."]
  },
  "animation-montages": {
    summary: "Locomotion sistemini bozmadan tek seferlik saldırı veya etkileşim animasyonunu oynatacak ve animasyon zamanını gameplay event'ine bağlayacaksın.",
    concepts: [
      { term: "Montage Slot", explanation: "Animasyonun AnimGraph içinde hangi katmana karışacağını belirler. Full Body ve üst gövde slotları farklı gameplay ihtiyaçlarına hizmet eder." },
      { term: "Anim Notify", explanation: "Animasyonun belirli karesinde event üretir. Hasar, ayak sesi veya efekt gibi zaman duyarlı olayları timer tahmini yerine animasyonla eşler." },
      { term: "Blend In/Out", explanation: "Montage'un mevcut poza yumuşak girip çıkmasını sağlar. Aşırı uzun veya kısa değerler tepki hissini bozabilir." }
    ],
    workflow: ["Montage slot'unu karakterin AnimGraph'ındaki Slot node ile eşleştir.", "Input event'ten Montage Play çağır ve oynatma sırasında yeni input davranışını karar ver.", "Notify State ile saldırı aktif penceresini tanımla; hasarı yalnızca bu pencerede uygula.", "Animasyon farklı hızlarda oynatıldığında Notify zamanlamasını tekrar gözden geçir."],
    checkpoints: ["Montage doğru slotta oynuyor.", "Locomotion geçişi kırılmıyor.", "Hasar yalnızca notify penceresinde oluşuyor.", "Blend değerlerini hissiyat ve ölçümle ayarlıyorum."],
    assignment: "Bir yakın dövüş saldırısı prototipi kur. Saldırı tuşu Montage oynatsın, Anim Notify ile tek bir hit event'i yayınlasın ve saldırı bitince locomotion'a dönsün.",
    successCriteria: ["Aynı saldırı spam ile sınırsız hasar vermiyor.", "Animasyon ve hit zamanı uyumlu.", "Karakter hareketi bilinçli kısıtlanmış.", "Montage bittiğinde state temizleniyor."]
  },
  "ai-patrol": {
    summary: "Oyuncuyu arayan ve kaybettiğinde anlamlı davranan bir AI devriyesi kuracak, Navigation ve Perception sorunlarını debug araçlarıyla ayıracaksın.",
    concepts: [
      { term: "Nav Mesh", explanation: "AI'nın yürüyebileceği alanı temsil eder. Behavior Tree doğru olsa bile navmesh eksik veya güncel değilse Move To başarısız olabilir." },
      { term: "Last Known Location", explanation: "Hedef görünmez olduğunda AI'nın son araştıracağı konumdur. Bu bilgi temizlenmezse AI eski hedefi sonsuza kadar canlı sanabilir." },
      { term: "AI Debugger", explanation: "Perception, Blackboard, path ve behavior tree durumlarını oyun sırasında görünür kılar. Tahmin yerine canlı state okumayı sağlar." }
    ],
    workflow: ["Patrol point Actor'larını isimlendir ve controller'ın referans listesini doğrula.", "Nav Mesh bounds değiştiğinde yeniden build ederek yeşil yürünebilir alanı kontrol et.", "Stimulus başarılı ve başarısız olduğunda Blackboard key'lerini ayrı ayrı izle.", "Araştırma timer'ı bitince hedefi temizle ve devriye index'ini deterministik ilerlet."],
    checkpoints: ["AI navmesh üzerinde ilerliyor.", "Oyuncu görülünce hedef yazılıyor.", "Hedef kaybolunca son konum araştırılıyor.", "Araştırma bitince eski hedef temizleniyor."],
    assignment: "Üç noktalı devriye kur. AI oyuncuyu görünce takip etsin, görüş kaybolunca son konuma gitsin ve beş saniye sonra sıradaki devriye noktasına dönsün.",
    successCriteria: ["Devriye döngüsü tekrar edilebilir.", "Görüş kaybı sonsuz takip üretmiyor.", "Move To başarısızlığı log/debug ile ayırt ediliyor.", "Blackboard state'i her geçişte doğru."]
  },
  "save-versioning": {
    summary: "Kayıt formatı değiştiğinde oyuncu ilerlemesini kaybetmeden eski slotları yeni şemaya taşıyacak kontrollü bir migration akışı tasarlayacaksın.",
    concepts: [
      { term: "SchemaVersion", explanation: "Kaydın hangi veri sözleşmesiyle üretildiğini gösteren sayıdır. Load sırasında hangi migration adımlarının çalışacağını belirler." },
      { term: "Atomic Save", explanation: "Kayıt tamamlanmadan ana slotu bozmamak için önce geçici hedefe yazma ve başarı sonrası değiştirme yaklaşımıdır." },
      { term: "Safe Default", explanation: "Eksik veya bozuk alan geldiğinde oyunun çökmesi yerine kullanılacak kontrollü başlangıç değeridir." }
    ],
    workflow: ["Yeni alan eklemeden önce mevcut slot şemasını ve varsayılanını yazılı hale getir.", "Load sonrası version switch ile küçük ve tekrar çalıştırılabilir migration adımları uygula.", "Geçici slot yazımının başarı sonucunu doğrulamadan ana slotu değiştirme.", "Bozuk JSON, eksik alan ve gelecekteki bilinmeyen sürüm senaryolarını test et."],
    checkpoints: ["Eski kayıt yeni sürümde açılıyor.", "Eksik alan güvenli varsayılan alıyor.", "Kayıt yazımı yarıda kalırsa ana slot korunuyor.", "Migration birden fazla kez çalıştırıldığında veri bozulmuyor."],
    assignment: "Önce coin ve görev listesi içeren v1 save üret, sonra playtime alanı ekleyerek v2'ye geçir. Her iki sürümün load testini ve migration notunu teslim et.",
    successCriteria: ["v1 slot v2 state'e dönüşüyor.", "Yeni alan doğru varsayılanla başlıyor.", "Bozuk slot oyunu kilitlemiyor.", "Version ve migration sonucu loglanıyor."]
  }
};

export const lessonDeepDive: Record<string, LessonDeepDive> = {
  "intro-engine": { practice: ["Yeni proje açılışını ve klasör standardını sıfırdan tekrar et.", "PIE, Simulate ve Standalone sonuçlarını aynı notta karşılaştır."], debugChecklist: ["Map kaydedildi mi?", "GameMode ve başlangıç map'i doğru mu?", "PIE'da kayıp asset uyarısı var mı?"], stretchGoal: "Aynı projenin Development ve Shipping ayarlarını karşılaştır." },
  viewport: { practice: ["Aynı prop setini World ve Local Space ile iki kez hizala.", "Snap kapalı/açık yerleşimin hata payını gözlemle."], debugChecklist: ["Pivot beklenen yerde mi?", "Actor zemine oturuyor mu?", "Transform değerleri tekrar üretilebilir mi?"], stretchGoal: "Tekrarlanan prop'ları bir Blueprint prefab düzenine dönüştür." },
  actors: { practice: ["Aynı mesh'i üç instance olarak kullan ve yalnızca birini override et.", "Collision görünümünde oyun rotasını kontrol et."], debugChecklist: ["Parent-child ilişkisi doğru mu?", "Instance override class asset'i değiştirmiyor mu?", "Oyuncu duvarın içinden geçiyor mu?"], stretchGoal: "Training room için yeniden kullanılabilir bir modular kit oluştur." },
  materials: { practice: ["Tek parent'tan ahşap, metal ve boyalı üç instance üret.", "Roughness değerini küçük aralıklarla değiştirip ışık altında gözlemle."], debugChecklist: ["Parameter isimleri benzersiz mi?", "Texture color space doğru mu?", "Material instance parent'a bağlı mı?"], stretchGoal: "Material Function ile ortak bir grunge kontrolü ekle." },
  lighting: { practice: ["Aynı kamerada gün, gün batımı ve gece preset'leri üret.", "Lumen açık/kapalı frame time değerlerini kaydet."], debugChecklist: ["Exposure sabit mi?", "Gölge yönü tutarlı mı?", "Karanlık alanlarda detay kayboluyor mu?"], stretchGoal: "Lighting Quality seviyelerini hedef platform için profille." },
  "blueprint-intro": { practice: ["Bir Boolean state'i BeginPlay, input ve Branch ile değiştir.", "Graph'ı soldan sağa okunacak şekilde yeniden düzenle."], debugChecklist: ["Exec pinleri doğru mu?", "Değişken default'u deterministik mi?", "Compile warning var mı?"], stretchGoal: "Aynı davranışı yeniden kullanılabilir Function'a taşı." },
  input: { practice: ["Aynı Action'ı klavye ve gamepad ile tetikle.", "Started, Triggered ve Completed mesajlarını ayrı ayrı logla."], debugChecklist: ["Mapping Context bir kez mi ekleniyor?", "Value type doğru mu?", "Hold/release davranışı beklenen mi?"], stretchGoal: "Menü ve gameplay için öncelikli iki Mapping Context tasarla." },
  beginplay: { practice: ["BeginPlay, Construction Script ve Tick mesajlarını aynı Actor'da ayır.", "Timer by Event ile Tick tabanlı davranışı ölç."], debugChecklist: ["Başlangıç state'i her PIE'da aynı mı?", "Tick gereksiz mi?", "Instance override sonucu açıklanabiliyor mu?"], stretchGoal: "Başlangıç akışını Game Instance ve Actor sorumluluklarına böl." },
  ui: { practice: ["Health, objective ve interaction prompt içeren HUD üret.", "390px ve geniş ekran görünümünü karşılaştır."], debugChecklist: ["Widget tek kez mi ekleniyor?", "Binding her frame çalışıyor mu?", "Focus ve renk kontrastı yeterli mi?"], stretchGoal: "UI güncellemelerini event-driven bir ViewModel akışına taşı." },
  animation: { practice: ["Speed değerini 0, 150 ve 350 ile test et.", "Idle/Walk/Run geçişlerini farklı yönlerde gözlemle."], debugChecklist: ["Preview Mesh doğru mu?", "Speed güncelleniyor mu?", "Transition rule titreşim üretiyor mu?"], stretchGoal: "Airborne ve turn-in-place state'lerini locomotion'a ekle." },
  niagara: { practice: ["Spawn rate ve lifetime'ı tek tek değiştirerek yoğunluk eğrisini çıkar.", "Efekti sahnede spawn/destroy eden bir event bağla."], debugChecklist: ["Bounds parçacığı kesiyor mu?", "Material opacity doğru mu?", "Emitter CPU/GPU maliyeti ölçüldü mü?"], stretchGoal: "Expose parameter ile mesafeye göre efekt yoğunluğunu azalt." },
  audio: { practice: ["Aynı sesi 2D ve 3D olarak karşılaştır.", "Concurrency limitini düşük bir değerle zorla."], debugChecklist: ["Attenuation uzaklıkta azalıyor mu?", "Ses konumdan mı geliyor?", "Spam durumunda ses duvarı oluşuyor mu?"], stretchGoal: "MetaSound parametresini gameplay state ve surface type'a bağla." },
  ai: { practice: ["Oyuncu görme, görmeme ve yeniden görme akışlarını ayrı test et.", "Blackboard değerlerinin her geçişteki durumunu not et."], debugChecklist: ["Pawn doğru Controller tarafından possessed mı?", "TargetActor temizleniyor mu?", "Move To başarısızlığı görünür mü?"], stretchGoal: "Takip sırasında ses veya ışık gibi ikinci bir duyusal ipucu ekle." },
  save: { practice: ["Kayıt yok, kayıt var ve bozuk kayıt senaryolarını ayrı dene.", "Load sonrası gameplay ve UI değerlerini birlikte kontrol et."], debugChecklist: ["Slot adı sabit mi?", "Cast başarısızlığı güvenli mi?", "Eksik alan varsayılan alıyor mu?"], stretchGoal: "Birden fazla profil slot'u ve silme/yenileme akışı ekle." },
  packaging: { practice: ["Development build üretip logları sınıflandır.", "Temiz bir makinede başlangıç map'i ve input'u doğrula."], debugChecklist: ["Map pakete dahil mi?", "Cook uyarıları incelendi mi?", "Shipping'te debug bağımlılığı kaldı mı?"], stretchGoal: "CI üzerinde tekrarlanabilir bir package checklist'i yaz." },
  optimization: { practice: ["Aynı kamera ve çözünürlükte baseline al.", "Tek değişiklik yapıp Game/Draw/GPU farkını yeniden ölç."], debugChecklist: ["Test koşulları aynı mı?", "Darboğaz CPU mu GPU mu?", "Görsel kalite kaybı ölçüldü mü?"], stretchGoal: "Unreal Insights trace'ini ekip arkadaşının okuyabileceği kısa rapora dönüştür." },
  "collision-interaction": { practice: ["Kapı, sandık ve dekoru aynı trace channel ile karşılaştır.", "Hedef değişince prompt aç/kapat akışını tekrar et."], debugChecklist: ["Start/End noktaları doğru mu?", "Collision response doğru mu?", "Hit Actor geçerli mi?"], stretchGoal: "Interface tabanlı Interact mesajını Line Trace sonucuna bağla." },
  "blueprint-functions": { practice: ["CanOpen ve OpenDoor fonksiyonlarını ayrı sorumluluklarla kur.", "Aynı Function'ı iki farklı Actor instance'ında çalıştır."], debugChecklist: ["Input/output pinleri anlamlı mı?", "Gizli global state var mı?", "Pure Function yan etki üretiyor mu?"], stretchGoal: "Function'ları otomatik test edilebilir küçük utility graph'larına ayır." },
  "blueprint-communication": { practice: ["Kapı ve sandığı aynı Interface ile farklı davranışta çalıştır.", "Dispatcher ile UI ve ses sistemini birbirinden ayır."], debugChecklist: ["Dispatcher bir kez bind mi?", "Interface olmayan hedef güvenli mi?", "Cast zinciri gereksiz mi?"], stretchGoal: "Etkileşim sözleşmesini birden fazla level'da yeniden kullan." },
  "data-assets": { practice: ["Üç item satırı oluşturup pickup ve UI'da aynı veriyi okut.", "Eksik Row Name ile güvenli fallback'i test et."], debugChecklist: ["Struct alanları tutarlı mı?", "Row Name benzersiz mi?", "Eksik veri oyunu kırıyor mu?"], stretchGoal: "Item kataloğunu Primary Data Asset ve Asset Manager ile büyüt." },
  "ui-menus": { practice: ["Pause menüsünü mouse, klavye ve gamepad ile bitir.", "Resume sonrası input mode ve focus'un geri geldiğini kontrol et."], debugChecklist: ["İlk focus atanıyor mu?", "Duplicate widget oluşuyor mu?", "Pause state temizleniyor mu?"], stretchGoal: "Ayarlar paneline ses seviyesi ve grafik kalite seçenekleri ekle." },
  "animation-montages": { practice: ["Montage'u locomotion ile aynı anda test et.", "Notify ile hit ve ses olaylarının kare zamanlarını karşılaştır."], debugChecklist: ["Slot eşleşiyor mu?", "Hasar yalnızca notify penceresinde mi?", "Montage bitince state temiz mi?"], stretchGoal: "Üst gövde slot'u ile hareket ederken saldırı oynat." },
  "ai-patrol": { practice: ["Üç devriye noktasında rota ve dönüş davranışını test et.", "AI Debugger ile Perception, Path ve Blackboard ekranlarını sırayla incele."], debugChecklist: ["Nav Mesh yeşil mi?", "LastKnownLocation temizleniyor mu?", "Move To sonucu kontrol ediliyor mu?"], stretchGoal: "AI'nın arama süresini gürültü veya alarm state'i ile değiştir." },
  "save-versioning": { practice: ["Bir v1 slot üret, yeni alan ekle ve v2 migration çalıştır.", "Yarım kalan yazımda ana slotun korunduğunu test et."], debugChecklist: ["SchemaVersion okunuyor mu?", "Bilinmeyen sürüm güvenli mi?", "Geçici slot doğrulanıyor mu?"], stretchGoal: "Migration adımlarını küçük fonksiyonlara ayırıp her sürümü ayrı test et." }
};

export const defaultExtendedLessonContent: ExtendedLessonContent = {
  summary: "Bu ders, önceki modülde öğrendiğin kavramları küçük ve test edilebilir bir Unreal Engine 5 prototipinde birleştirir.",
  concepts: [{ term: "Tekrarlanabilir workflow", explanation: "Her uygulama adımı, aynı başlangıç koşullarında yeniden çalıştırılabilecek şekilde isimlendirilir, kaydedilir ve test edilir." }],
  workflow: ["Ön koşulları kontrol et ve yeni bir test map'i aç.", "Dersi küçük adımlara böl; her adımda Compile/Save ve PIE doğrulaması yap.", "Bir sorun çıktığında son çalışan adıma dön ve tek değişiklikle tekrar dene."],
  checkpoints: ["Adımları sırayla uygulayabiliyorum.", "Sonucu PIE veya Preview'da doğruluyorum.", "Karşılaştığım hatayı ve çözümünü not ediyorum."],
  assignment: "Dersin ana kavramını kullanan küçük bir prototip üret ve hangi adımları uyguladığını kısa bir teknik notla açıkla.",
  successCriteria: ["Prototip çalışıyor.", "Asset ve Blueprint isimleri anlaşılır.", "Test sonucu kaydedilmiş."]
};
