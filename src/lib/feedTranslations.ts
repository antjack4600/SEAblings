/**
 * feedTranslations.ts — authored multilingual headlines/summaries for seeded posts.
 * Responsibility: hold hand-written translations keyed by numeric post id, with a
 * closest-base fallback map for language variants lacking a direct entry.
 * Exported API: FeedTranslation (interface), LANGUAGE_BASE, FEED_TRANSLATIONS.
 * Invariants: no runtime translation API; keys are seeded post ids; db.ts copies
 * entries into posts.translations only when that column is still empty.
 */
// src/lib/feedTranslations.ts — authored headlines and summaries for the seeded feed.
// One authored pair per seeded post per configured language. No runtime translation API.

export interface FeedTranslation {
  title: string;
  summary: string;
}

// Variants fall back to their closest authored base before English if a post
// has no entry for the exact code.
export const LANGUAGE_BASE: Record<string, string> = {
  br: "ms",
  rki: "my",
  tet: "pt",
  yue: "zh",
  ilo: "tl",
  ceb: "tl",
};

// Outer key = seeded post id; inner key = language code; each value is the
// authored title/summary pair used when a reader switches to that language.
export const FEED_TRANSLATIONS: Record<number, Record<string, FeedTranslation>> = {
  1: {
    en: { title: "Indonesian forest fires return", summary: "Fire officials in West Kalimantan report haze spreading to nearby villages and schools." },
    id: { title: "Kebakaran hutan kembali terjadi di Indonesia", summary: "Petugas pemadam kebakaran di Kalimantan Barat melaporkan kabut menyebar ke desa dan sekolah sekitar." },
    ms: { title: "Kebakaran hutan kembali di Indonesia", summary: "Pegawai bomba di Kalimantan Barat melaporkan jerebu merebak ke kampung dan sekolah berhampiran." },
    th: { title: "ไฟป่ากลับมาอีกครั้งในอินโดนีเซีย", summary: "เจ้าหน้าที่ดับเพลิงในกาลีมันตันตะวันตกรายงานว่าควันควันแพร่กระจายไปยังหมู่บ้านและโรงเรียนใกล้เคียง" },
    vi: { title: "Cháy rừng trở lại tại Indonesia", summary: "Lực lượng cứu hỏa ở Tây Kalimantan báo cáo khói lan sang các làng và trường học gần đó." },
    my: { title: "အင်ဒိုနီးရှားတွင် သစ်တောမီးလောင်မှု ပြန်လည်ဖြစ်ပွား", summary: "အနောက်ကာလီမန်တန်ရှိ မီးသတ်တပ်ဖွဲ့က မီးခိုးငွေ့များ အနီးပတ်ဝန်းကျင်ရှိ ကျေးရွာနှင့် ကျောင်းများသို့ ပျံ့နှံ့နေသည်ဟု သတင်းပို့သည်။" },
    km: { title: "ភ្លើងឆេះព្រៃឈើត្រឡប់មកវិញនៅឥណ្ឌូនេស៊ី", summary: "មន្ត្រីពន្លត់អគ្គីភ័យនៅកាលីម៉ាន់តាន់ខាងលិចរាយការណ៍ថា ផ្សែងបានរាលដាលទៅភូមិ និងសាលារៀនក្បែរៗ។" },
    tl: { title: "Bumabalik ang sunog sa kagubatan sa Indonesia", summary: "Iniulat ng mga bumbero sa Kanlurang Kalimantan ang usok na kumalat sa mga karatig na nayon at paaralan." },
    lo: { title: "ໄຟໄໝ້ປ່າກັບມາອີກໃນອິນໂດເນເຊຍ", summary: "ເຈົ້າໜ້າທີ່ດັບເພີງໃນກາລິມັນຕັນຕາເວັນຕົກ ລາຍງານວ່າ ຄວັນໄຟໄດ້ແຜ່ລາມໄປບ້ານ ແລະ ໂຮງຮຽນໃກ້ຄຽງ." },
    br: { title: "Kebakaran hutan balik di Indonesia", summary: "Pegawai bomba di Kalimantan Barat melapor jerebu merebak ke kampung dan sekolah sekitar." },
    rki: { title: "အင်ဒိုနီးရှားမှာ သစ်တောမီးလောင်မှု ပြန်ဖြစ်တယ်", summary: "အနောက်ကာလီမန်တန်မှာ မီးသတ်အရာရှိတွေက မီးခိုးတွေ ကျေးရွာနဲ့ ကျောင်းတွေဆီ ပျံ့နေတယ်လို့ ပြောတယ်။" },
    pt: { title: "Incêndios florestais regressam à Indonésia", summary: "Bombeiros em Kalimantan Ocidental relatam que a fumaça se espalhou para aldeias e escolas próximas." },
    tet: { title: "Sunu ai-hun fila fali iha Indonézia", summary: "Bombeiru sira iha Kalimantan Loromonu relata katak fuik husi sunu suma ba aldeia no eskola viziñu sira." },
    zh: { title: "印尼森林火灾再次发生", summary: "西加里曼丹的消防官员说，烟雾正扩散到附近的村庄和学校。" },
    yue: { title: "印尼森林大火再現", summary: "西加里曼丹嘅消防員話，煙霧擴散到附近嘅村落同學校。" },
    ilo: { title: "Sumurot manen ti sunog iti kabakiran idi Indonesia", summary: "Inreporta dagiti bombero idi Laud a Kalimantan a ti asap ket naiwarwaras kadagiti kaarruba a baryo ken pagadalan." },
    ceb: { title: "Mibalik ang sunog sa kagubatan sa Indonesia", summary: "Gitaho sa mga bombero sa Kasadpang Kalimantan ang aso nga mikatap sa mga silingang baryo ug eskwelahan." },
  },
  2: {
    en: { title: "Malaysian opposition plans rally in Kuala Lumpur", summary: "Opposition leaders announced a protest demonstration planned for downtown Kuala Lumpur next weekend." },
    id: { title: "Oposisi Malaysia rencanakan rally di Kuala Lumpur", summary: "Para pemimpin oposisi mengumumkan demonstrasi yang direncanakan di pusat Kuala Lumpur akhir pekan ini." },
    ms: { title: "Pembangkang Malaysia rancang perhimpunan di Kuala Lumpur", summary: "Pemimpin pembangkang mengumumkan demonstrasi yang dirancang di pusat bandar Kuala Lumpur hujung minggu ini." },
    th: { title: "ฝ่ายค้านมาเลเซียเตรียมจัดชุมนุมที่กัวลาลัมเปอร์", summary: "ผู้นำฝ่ายค้านประกาศจัดการประท้วงในย่านใจกลางกัวลาลัมเปอร์ช่วงสุดสัปดาห์หน้า" },
    vi: { title: "Phe đối lập Malaysia dự định biểu tình tại Kuala Lumpur", summary: "Các lãnh đạo phe đối lập thông báo một cuộc biểu tình dự kiến ở trung tâm Kuala Lumpur vào cuối tuần tới." },
    my: { title: "မလေးရှားအတိုက်အခံက Kuala Lumpur တွင် ဆန္ဒပြမည်", summary: "အတိုက်အခံခေါင်းဆောင်များက လာမည့် စနေနေ့တွင် မြို့လယ်ရှိ ဆန္ဒပြပွဲကို ပြုလုပ်မည်ဟု ကြေညာခဲ့သည်။" },
    km: { title: "គណបក្សប្រឆាំងម៉ាឡេស៊ីគ្រោងធ្វើបាតុកម្មនៅគូឡាឡាំពួរ", summary: "មេដឹកនាំគណបក្សប្រឆាំងបានប្រកាសធ្វើបាតុកម្មនៅកណ្តាលទីក្រុងគូឡាឡាំពួរ ចុងសប្តាហ៍ក្រោយ។" },
    tl: { title: "Plano ng oposisyon sa Malaysia ang rally sa Kuala Lumpur", summary: "Inihayag ng mga lider ng oposisyon ang isang pagprotesta sa gitnang Kuala Lumpur sa susunod na linggo." },
    lo: { title: "ຝ່າຍຄ້ານມາເລເຊຍກຽມຊຸມນຸມທີ່ກົວລາລຳເປີ", summary: "ຜູ້ນຳຝ່າຍຄ້ານປະກາດການປະທ້ວງທີ່ໃຈກາງນະຄອນກົວລາລຳເປີ ໃນທ້າຍອາທິດໜ້າ." },
    br: { title: "Pembangkang Malaysia adakan himpunan di Kuala Lumpur", summary: "Ketua pembangkang umum demonstrasi di tengah bandar Kuala Lumpur hujung minggu depan." },
    rki: { title: "မလေးရှားအတိုက်အခံတွေ ကွာလာလမ်ပူမှာ ဆန္ဒပြမယ်", summary: "အတိုက်အခံခေါင်းဆောင်တွေ မြို့လယ်မှာ လာမယ့် အပတ်ကုန်မှာ ဆန္ဒပြပွဲလုပ်မယ်လို့ ကြေညာတယ်။" },
    pt: { title: "Oposição da Malásia planeia manifestação em Kuala Lumpur", summary: "Líderes da oposição anunciaram uma manifestação no centro de Kuala Lumpur para o próximo fim de semana." },
    tet: { title: "Opozisaun Malázia planeia manifestasaun iha Kuala Lumpur", summary: "Líder opozisaun sira anunsia manifestasaun iha sentru Kuala Lumpur ba semana oin." },
    zh: { title: "马来西亚反对派计划在吉隆坡举行集会", summary: "反对派领导人宣布，将于下周末在吉隆坡市中心举行抗议活动。" },
    yue: { title: "馬來西亞反對派計劃喺吉隆坡舉行集會", summary: "反對派領導人宣布，下個周末會喺吉隆坡市中心搞抗議。" },
    ilo: { title: "Adda planon ti oposision idi Malaysia a magtan-ay iti Kuala Lumpur", summary: "Inpablaak dagiti lider ti oposision ti maysa a panagprotesta iti sentro ti Kuala Lumpur iti sumuno a Sabado." },
    ceb: { title: "Ang oposisyon sa Malaysia nagplano og rally sa Kuala Lumpur", summary: "Gipahibalo sa mga lider sa oposisyon ang usa ka protesta sa sentro sa Kuala Lumpur sa sunod nga semana." },
  },
  3: {
    en: { title: "New ferry safety rules take effect", summary: "Authorities tightened standards after several incidents on ferry routes this year." },
    id: { title: "Aturan keselamatan kapal feri baru mulai berlaku", summary: "Otoritas memperketat standar setelah beberapa insiden di rute feri tahun ini." },
    ms: { title: "Peraturan keselamatan feri baharu berkuat kuasa", summary: "Pihak berkuasa mengetatkan standard selepas beberapa insiden di laluan feri tahun ini." },
    th: { title: "กฎเกณฑ์ความปลอดภัยเรือเฟอร์รีใหม่มีผลบังคับใช้", summary: "หน่วยงานกำกับดูแลเข้มงวดมาตรฐานหลังเกิดเหตุการณ์หลายครั้งบนเส้นทางเรือเฟอร์รีในปีนี้" },
    vi: { title: "Quy định an toàn phà mới có hiệu lực", summary: "Cơ quan chức năng thắt chặt tiêu chuẩn sau một số sự cố trên các tuyến phà trong năm nay." },
    my: { title: "ကူးတို့သင်္ဘော လုံခြုံရေး စည်းမျဉ်းအသစ် စတင်အာဏာတည်", summary: "ယခုနှစ်အတွင်း ကူးတို့လမ်းကြောင်းများတွင် ဖြစ်ပွားခဲ့သော ဖြစ်စဉ်များအပြီး အာဏာပိုင်များက စံချိန်စံညွှန်းများ တင်းကျပ်လိုက်သည်။" },
    km: { title: "ច្បាប់សុវត្ថិភាពទូកដឹកអ្នកដំណើរថ្មីចូលជាធរមាន", summary: "អាជ្ញាធរបានតឹងរ៉ឹងស្តង់ដារ បន្ទាប់ពីមានហេតុការណ៍ជាច្រើននៅលើផ្លូវទូកក្នុងឆ្នាំនេះ។" },
    tl: { title: "Bagong panuntunan sa kaligtasan ng ferry ang ipinatupad", summary: "Hinigpitan ng mga awtoridad ang mga pamantayan matapos ang ilang insidente sa mga ruta ng ferry ngayong taon." },
    lo: { title: "ກົດລະບຽບຄວາມປອດໄພເຮືອຂ້າມຟາກໃໝ່ມີຜົນບັງຄັບໃຊ້", summary: "ເຈົ້າໜ້າທີ່ໄດ້ເຂັ້ມງວດມາດຕະຖານ ຫຼັງເກີດເຫດການຫຼາຍຄັ້ງໃນເສັ້ນທາງເຮືອຂ້າມຟາກປີນີ້." },
    br: { title: "Undang-undang selamat feri baru mula kuat kuasa", summary: "Pihak berkuasa mengetat standard selepas beberapa kejadian di laluan feri tahun ini." },
    rki: { title: "ကူးတို့သင်္ဘော လုံခြုံရေး နည်းဥပဒေအသစ် စတင်တယ်", summary: "ဒီနှစ်ထဲမှာ ကူးတို့လမ်းကြောင်းတွေမှာ ဖြစ်ရပ်တွေ ဖြစ်ပြီးနောက် အာဏာပိုင်တွေက စံချိန်စံညွှန်းတွေ တင်းကျပ်လိုက်တယ်။" },
    pt: { title: "Novas regras de segurança para ferry entram em vigor", summary: "As autoridades reforçaram os padrões após vários incidentes nas rotas de ferry este ano." },
    tet: { title: "Regra seguransa barku foun entersa iha prática", summary: "Autoridade sira halo padraun mais forte depois de insidente barak iha rota barku tinan ne'e." },
    zh: { title: "新的渡轮安全规定生效", summary: "今年渡轮航线发生多起事故后，当局收紧了安全标准。" },
    yue: { title: "新渡輪安全規定生效", summary: "今年渡輪航線發生多宗事故後，當局收緊咗安全標準。" },
    ilo: { title: "Bagong alagaden ti kaligtasan ti barko a ferri ket nagsimula", summary: "Hinigpitan dagiti autoridad dagiti pagalagadan kalpasan ti adu a problema kadagiti ruta ti barko iti tawen a daytoy." },
    ceb: { title: "Bag-ong mga lagda sa kaluwasan sa ferry ang epektibo na", summary: "Gihigpitan sa mga awtoridad ang mga sumbanan human sa daghang insidente sa mga ruta sa ferry karong tuiga." },
  },
  4: {
    en: { title: "Hanoi cancels outdoor markets due to floods", summary: "The city closed night markets as heavy rain caused flooding at low-lying venues." },
    id: { title: "Hanoi batalkan pasar terbuka karena banjir", summary: "Kota menutup pasar malam setelah hujan lebat menyebabkan banjir di tempat yang lebih rendah." },
    ms: { title: "Hanoi batalkan pasar terbuka akibat banjir", summary: "Bandar itu menutup pasar malam selepas hujan lebat menyebabkan banjir di kawasan rendah." },
    th: { title: "ฮานอยยกเลิกตลาดกลางแจ้งเนื่องจากน้ำท่วม", summary: "เมืองปิดตลาดนัดกลางคืนหลังฝนตกหนักทำให้น้ำท่วมในพื้นที่ต่ำ" },
    vi: { title: "Hà Nội hủy chợ ngoài trời vì lũ", summary: "Thành phố đóng cửa các chợ đêm sau khi mưa lớn gây ngập tại những địa điểm thấp." },
    my: { title: "ရေလွှမ်းမိုးမှုကြောင့် ဟနွိုင်းမြို့က ပြင်ပဈေးများ ဖျက်သိမ်း", summary: "ပြင်းထန်သော မိုးရွာသွန်းမှုကြောင့် နိမ့်ပါးသော နေရာများတွင် ရေလွှမ်းနေသဖြင့် မြို့က ညဈေးများကို ပိတ်လိုက်သည်။" },
    km: { title: "ហាណូយលុបចោលទីផ្សារក្រៅផ្ទះដោយសារទឹកជំនន់", summary: "ទីក្រុងបានបិទផ្សាររាត្រី បន្ទាប់ពីភ្លៀងធ្លាក់ខ្លាំងបណ្តាលឱ្យទឹកជំនន់នៅតំបន់ទាប។" },
    tl: { title: "Kinansela ng Hanoi ang bukas na pamilihan dahil sa baha", summary: "Isinara ng lungsod ang mga night market matapos ang malakas na ulan na nagpabaha sa mga mabababang lugar." },
    lo: { title: "ຮ່າໂນ້ຍຍົກເລີກຕະຫຼາດກາງແຈ້ງເພາະນ້ຳຖ້ວມ", summary: "ນະຄອນໄດ້ປິດຕະຫຼາດກາງຄືນ ຫຼັງຝົນຕົກໜັກເຮັດໃຫ້ນ້ຳຖ້ວມໃນພື້ນທີ່ຕ່ຳ." },
    br: { title: "Hanoi batalkan pasar terbuka sebab banjir", summary: "Bandar tutup pasar malam lepas hujan lebat buat banjir di kawasan rendah." },
    rki: { title: "ရေကြီးတာကြောင့် ဟနိုင်းက ပြင်ပဈေးတွေ ဖျက်တယ်", summary: "မိုးကြီးတာကြောင့် နိမ့်တဲ့နေရာတွေမှာ ရေလွှမ်းနေလို့ မြို့က ညဈေးတွေ ပိတ်လိုက်တယ်။" },
    pt: { title: "Hanói cancela mercados ao ar livre por inundações", summary: "A cidade fechou os mercados noturnos depois de chuva forte ter causado inundações em zonas mais baixas." },
    tet: { title: "Hanoi kansela merkadu livre sira tanba bee sai", summary: "Sidade fecha merkadu kalan sira depois de udan boot halo bee sai iha fatin baixu sira." },
    zh: { title: "河内因洪水取消露天市场", summary: "大雨导致低洼地区被淹，该市关闭了夜市。" },
    yue: { title: "河內因水浸取消露天市場", summary: "大雨令低窪地區水浸，當局關閉咗夜市。" },
    ilo: { title: "Kinansela ti Hanoi dagiti pamilian a ruar gapu iti layus", summary: "Sinara ti siudad dagiti pamilian no rabii kalpasan ti nakkel a tudo a nagpabaha iti nababa a lugar." },
    ceb: { title: "Gikansela sa Hanoi ang mga bukas nga merkado tungod sa baha", summary: "Gisira sa siyudad ang mga night market human sa kusog nga ulan nga nagpabaha sa ubos nga mga dapit." },
  },
  5: {
    en: { title: "Cambodian banks raise payment fees", summary: "Several lenders announced higher transaction fees to offset rising costs, sparking customer questions." },
    id: { title: "Bank-bank Kamboja naikkan biaya pembayaran", summary: "Beberapa pemberi pinjaman mengumumkan biaya transaksi lebih tinggi untuk menutup biaya yang meningkat, memicu pertanyaan nasabah." },
    ms: { title: "Bank di Kemboja naikkan yuran pembayaran", summary: "Beberapa pemberi pinjaman mengumumkan yuran transaksi lebih tinggi bagi mengimbangi kos yang meningkat, menimbulkan soalan pelanggan." },
    th: { title: "ธนาคารในกัมพูชาขึ้นค่าธรรมเนียมการชำระเงิน", summary: "ผู้ให้กู้รายใหญ่หลายรายประกาศขึ้นค่าธรรมเนียมธุรกรรมเพื่อชดเชยต้นทุนที่สูงขึ้น ทำให้ลูกค้าตั้งคำถาม" },
    vi: { title: "Ngân hàng Campuchia tăng phí thanh toán", summary: "Một số tổ chức cho vay thông báo tăng phí giao dịch để bù đắp chi phí tăng, gây thắc mắc từ khách hàng." },
    my: { title: "ကမ္ဘောဒီးယားဘဏ်များက ငွေလွှဲကြေး တိုးကောက်ခံ", summary: "ချေးငွေအဖွဲ့အစည်းအချို့က ကုန်ကျစရိတ်တက်လာမှုကို ဖြည့်ဆည်းရန် ငွေလွှဲကြေး တိုးကောက်မည်ဟု ကြေညာရာ ဖောက်သည်များ မေးခွန်းထုတ်နေကြသည်။" },
    km: { title: "ធនាគារកម្ពុជាដំឡើងថ្លៃសេវាទូទាត់", summary: "គ្រឹះស្ថានឱ្យខ្ចីមួយចំនួនបានប្រកាសដំឡើងថ្លៃសេវាប្រតិបត្តិការ ដើម្បីទូទាត់ការចំណាយកើនឡើង ធ្វើឱ្យអតិថិជនសួរសំណួរ។" },
    tl: { title: "Itinaas ng mga bangko sa Cambodia ang bayad sa pagbabayad", summary: "Ibinunyag ng ilang nagpapautang ang mas mataas na bayad sa transaksyon upang masakop ang tumataas na gastos, kaya nagtanong ang mga customer." },
    lo: { title: "ທະນາຄານກຳປູເຈຍຂຶ້ນຄ່າທຳນຽມຊຳລະເງິນ", summary: "ສະຖາບັນໃຫ້ກູ້ຫຼາຍແຫ່ງປະກາດຂຶ້ນຄ່າທຳນຽມທຸລະກຳ ເພື່ອຊົດເຊີຍຄ່າໃຊ້ຈ່າຍທີ່ເພີ່ມຂຶ້ນ ເຮັດໃຫ້ລູກຄ້າຕັ້ງຄຳຖາມ." },
    br: { title: "Bank di Kemboja naik yuran bayar", summary: "Beberapa pemberi pinjaman umum yuran transaksi naik untuk tampung kos yang makin tinggi, buat pelanggan bertanya." },
    rki: { title: "ကမ္ဘောဒီးယားဘဏ်တွေ ငွေလွှဲခ တိုးတယ်", summary: "ချေးငွေအဖွဲ့အစည်းအချို့က ကုန်ကျစရိတ်တက်တာကို ဖြေရှင်းဖို့ ငွေလွှဲခတိုးမယ်လို့ ပြောတော့ ဖောက်သည်တွေ မေးနေကြတယ်။" },
    pt: { title: "Bancos do Camboja aumentam taxas de pagamento", summary: "Vários credores anunciaram taxas de transação mais altas para compensar custos crescentes, levantando dúvidas dos clientes." },
    tet: { title: "Bancu Kambódia aumenta taxa pagamentu", summary: "Emprestador barak anunsia taxa transaksaun boot liu atu kobre kustu ne'ebé aumenta, halo kliente sira husu." },
    zh: { title: "柬埔寨银行提高支付手续费", summary: "多家贷款机构宣布提高交易手续费，以弥补成本上升，引发客户疑问。" },
    yue: { title: "柬埔寨銀行提高支付手續費", summary: "多間貸款機構宣布提高交易手續費，以彌補成本上升，引起客戶質問。" },
    ilo: { title: "Pinataas dagiti bangko idi Cambodia ti bayad iti panagbayad", summary: "Inpablaak ti sumagmamano a mangutang iti nangatngato a bayad iti transaksion tapno masakup ti umad-adu a gasto, kaya nagsaludsod dagiti kustomer." },
    ceb: { title: "Gipataas sa mga bangko sa Cambodia ang bayad sa pagbayad", summary: "Daghang nagpahulam ang mipahibalo og mas taas nga bayad sa transaksyon aron matabonan ang nagkataas nga gasto, nga nagpangutana sa mga kustomer." },
  },
  // Seeded stories without authored translations yet — so the feed is
  // uniform: switching language flips every card, not just the first five.
  6: {
    en: { title: "Cambodian photography clubs revive after a quiet decade", summary: "Volunteer kids' clubs are staging exhibitions again." },
    vi: { title: "Các câu lạc bộ ảnh HUNG CHHONQ BACK", summary: "Các nhóm trẻ đang tổ chức triển lãm thường xuyên hơn." },
    my: { title: "ကမ္ဘောဒီးယား ဓာတ်ဖု အဖွဲ့များ တစ်ချို့ကို ပြန်ထုတ်စတင်", summary: "သမ္ဘာစတိုတ်ရဲသူများက ပြပရုပ်များ ပြန်လည်ဆောင်ထားခဲ့ကြသည်။" },
  },
  7: {
    en: { title: "Severe haze traps air quality in Brunei", summary: "Visibility improves as outdoor events are suspended." },
    vi: { title: "Sương mù ngày đêm gặp vấn đề về chất lượng không khí ở Brunei", summary: "Nơi ngoài trời gặp sự cố nắng ức hạn." },
    my: { title: "ကြီးမားသော မီးခိုးသည် Brunei ၌ လောလောဆယ်စတိုး", summary: "ပြင်ပဖြစ်ရပ်များမှာ ရပ်သွားခဲ့ကြသည်။" },
  },
  8: {
    en: { title: "Timor Leste marks a long independence anniversary", summary: "Streets light up for the 33rd annual independence day." },
    vi: { title: "Timor Leste tự nguyện lặp lại kỷ niệm độc lập — một hành trình dài", summary: "Các con phố sáng lên kỷ niệm ngày độc lập số 33." },
    my: { title: "East Timor သည် လမ်းမြန်မြန်ရှိကျယ်ပြန့်သည့်ဂီတ", summary: "အဆင်းများ ကြီးမားစုံစမ်း" },
  },
  9: {
    en: { title: "Laotian markets joyfully offer a range of goods", summary: "The day-night market adds fabrics and tools from72964" },
    vi: { title: "Chợ lào nổ động với một loạt hàng hóa", summary: "Cửa hàng bán thêm vải vóc và dụng cụ." },
    my: { title: "Laos ဝေါ်သမားများသည် ကုန်စည်ဒန်းနည်းအခြေခံ", summary: "ကုန်စည်အသံတ်သည် တည်းမွေ့" },
  },
  10: {
    en: { title: "Southeast Asia pushes a resource recovery push", summary: "A regional report tracks the progress." },
    vi: { title: "An ninh phân tích dữ liệu để đảm bảo đời sống ở Đông Nam Á", summary: "Một báo cáo khu vực theo dõi nguồn lực đã tiếp xúc." },
    my: { title: "တိုက်ကျင့်သတင်းမှ ဂုဏ်ယူပြီး အခြေခံရန် တိုးတက်နေသည်", summary: "သမိုင်းကြော်ငြာသော် ပြောစမည်" },
  },
};
