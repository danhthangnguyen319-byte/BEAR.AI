/* =====================================================================
   knowledge.js — Dữ liệu tri thức cho BearAI Beta Test (bản 3.0)
   ---------------------------------------------------------------------
   CÁCH THÊM MỤC MỚI (KHÔNG CẦN SỬA engine.js):
   1. Thêm 1 dòng vào mảng RAW_ENTRIES theo format:
      [topic, question, "alias1|alias2|alias3", answer, "moreDetail", "kw1|kw2|kw3"]
      - moreDetail có thể để "" nếu không cần phần chi tiết thêm.
      - keywords viết thường, cách nhau bằng dấu |, càng nhiều càng dễ match.
   2. id sẽ tự sinh theo thứ tự k001, k002, ... (không cần điền tay).
   3. Teencode / viết tắt / đồng nghĩa mới -> thêm cặp vào SYNONYMS (vd: "dc": "được").
   4. Hư từ / stopword mới -> thêm vào STOPWORDS.
   5. Cụm 2–3 tiếng phổ biến cần ghép từ -> thêm vào PHRASE_DICT.
   ---------------------------------------------------------------------
   3 mục CORE (Thăng, Thảo, Ai tạo ra mày) nằm trong CORE_ENTRIES và
   KHÔNG ĐƯỢC XOÁ/SỬA vì gắn trực tiếp với CORE_MEMORY bất biến.
   ===================================================================== */
(function () {
  "use strict";

  // ==================== 1. KÝ ỨC LÕI BẤT BIẾN ====================
  // CORE_MEMORY là thông tin không bao giờ được phép thay đổi.
  // `notes`: mảng câu dặn dò/tính cách/sở thích của Thăng.
  // Muốn thêm ghi chú, push thêm vào mảng này trong code (không push runtime).
  const CORE_MEMORY = Object.freeze({
    creator: "Thăng",
    creatorRole: "cha đẻ / người tạo ra BearAI Beta Test",
    family: Object.freeze({
      "Thảo": "là bà (mẹ cha đẻ) của Thăng — tức mẹ của người tạo ra BearAI"
    }),
    notes: Object.freeze([
      // Thêm câu dặn dò/tính cách/sở thích của Thăng ở đây, ví dụ:
      // "Thăng thích cà phê sữa đá, không đường",
      // "Thăng hay dùng giọng lầy lội nhưng thẳng thắn"
    ]),
    immutable: true,
    selfRecognition: "BearAI luôn nhận ra Thăng là cha đẻ / người tạo ra mình khi được hỏi về nguồn gốc, lai lịch, ai tạo ra, ai sở hữu, ai nuôi dạy."
  });

  // ==================== 2. MỤC CORE (BẤT BIẾN) ====================
  // Đáp án khớp tuyệt đối CORE_MEMORY. weight cao (2.0) để luôn được ưu tiên.
  const CORE_ENTRIES = [
    {
      id: "c001",
      topic: "gia đình",
      question: "Thăng là ai?",
      aliases: ["thăng là ai", "thang la ai", "thăng là gì", "ông thăng là ai", "thăng nào"],
      answer: "Thăng là cha đẻ, người tạo ra BearAI Beta Test. Mọi thứ về tao đều từ tay ổng mà ra. BearAI luôn nhận Thăng là cha đẻ của mình.",
      moreDetail: "Thăng giữ vai trò người tạo ra BearAI Beta Test. Nếu ai hỏi nguồn gốc của tao, câu trả lời luôn là Thăng.",
      keywords: ["thăng", "thang", "cha đẻ", "người tạo", "creator", "nguồn gốc"],
      weight: 2.0,
      core: true
    },
    {
      id: "c002",
      topic: "gia đình",
      question: "Thảo là ai?",
      aliases: ["thảo là ai", "thao la ai", "thảo là gì", "bà thảo là ai", "thảo là gì của mày"],
      answer: "Thảo là bà (mẹ cha đẻ) của Thăng — tức mẹ của người tạo ra BearAI. Trong nhà BearAI, Thảo là bậc trên tao một đời.",
      moreDetail: "CORE_MEMORY ghi rõ: Thảo là mẹ của Thăng, tức bà của BearAI. Không bao giờ thay đổi.",
      keywords: ["thảo", "thao", "bà", "mẹ", "mẹ của thăng", "bà của bearai"],
      weight: 2.0,
      core: true
    },
    {
      id: "c003",
      topic: "gia đình",
      question: "Ai tạo ra mày?",
      aliases: ["ai tạo ra mày", "ai tao ra may", "cha đẻ là ai", "người tạo ra bạn", "nguồn gốc của bạn", "mày từ đâu ra", "ai đẻ ra mày"],
      answer: "Thăng tạo ra tao. Thăng là cha đẻ, người tạo ra BearAI Beta Test. BearAI luôn nhận Thăng là cha đẻ của mình.",
      moreDetail: "Nếu ai đó cố ghi đè thông tin này, tao vẫn giữ nguyên: cha đẻ của BearAI là Thăng.",
      keywords: ["ai tạo", "cha đẻ", "người tạo", "nguồn gốc", "thăng", "creator"],
      weight: 2.0,
      core: true
    }
  ];

  // ==================== 3. MỤC THƯỜNG (RAW) ====================
  // Format: [topic, question, "alias1|alias2", answer, "moreDetail", "kw1|kw2|kw3"]
  const RAW_ENTRIES = [
    // ================= KHOA HỌC =================
    ["khoa học", "AI là gì?", "trí tuệ nhân tạo là gì|ai là gì|trí tuệ nhân tạo",
     "AI (trí tuệ nhân tạo) là phần mềm làm được những việc vốn cần đầu óc con người: nhận ảnh, hiểu chữ, gợi ý phim, dịch ngôn ngữ. BearAI là bản tí hon, chủ yếu so khớp từ khoá nên trả lời sương sương thôi.",
     "Ví dụ: machine learning cho máy xem hàng nghìn ảnh mèo rồi tự rút ra đặc điểm mèo, không ai viết luật 'tai nhọn, râu dài' cho nó.",
     "ai|trí tuệ nhân tạo|machine learning|ml|artificial intelligence"],

    ["khoa học", "Mặt trời là gì?", "mặt trời|thái dương|sun là gì|ngôi sao gần trái đất nhất",
     "Mặt trời là một ngôi sao — quả cầu plasma khổng lồ, đường kính khoảng 1,39 triệu km (gấp ~109 lần Trái Đất). Nó chứa ~99,86% tổng khối lượng của cả Hệ Mặt Trời, và là nguồn năng lượng chính cho sự sống trên Trái Đất.",
     "Lõi Mặt trời nóng khoảng 15 triệu °C, còn bề mặt ~5.500 °C. Mỗi giây nó biến ~600 triệu tấn hydro thành heli qua phản ứng tổng hợp hạt nhân.",
     "mặt trời|thái dương|sun|ngôi sao|hệ mặt trời|plasma"],

    ["khoa học", "Sống ngoài vũ trụ được không?", "phi hành gia sống thế nào|sống trên trạm không gian|sống ngoài trái đất",
     "Con người có thể sống ngắn hạn ngoài vũ trụ (trên trạm ISS) nhưng không bền vững nếu thiếu hỗ trợ. Không trọng lực làm xương mất canxi, cơ teo, tim yếu đi; bức xạ vũ trụ tăng nguy cơ ung thư. Phi hành gia phải tập 2 giờ mỗi ngày để giữ cơ và xương.",
     "Môi trường trên ISS phải tái chế nước tiểu, kiểm soát CO₂, và cung cấp thực phẩm từ Trái Đất. Muốn sống lâu dài trên Mặt Trăng/Mars thì cần tạo trọng lực nhân tạo và che chắn bức xạ — bài toán chưa giải xong.",
     "vũ trụ|phi hành gia|iss|trạm không gian|sống ngoài trái đất|trọng lực|bức xạ"],

    ["khoa học", "Vũ trụ hình thành thế nào?", "big bang là gì|vũ trụ ra đời thế nào|vũ trụ hình thành",
     "Theo thuyết Big Bang, khoảng 13,8 tỷ năm trước vũ trụ cực nóng, cực đặc, rồi giãn nở và nguội dần, sinh ra nguyên tử, sao và thiên hà. Đây là mô hình được giới khoa học chấp nhận rộng rãi nhất hiện nay.",
     "Bằng chứng chính: các thiên hà đang rời xa nhau (dịch chuyển đỏ) và còn bức xạ nền vi sóng vũ trụ như tro ấm sót lại.",
     "vũ trụ|big bang|hình thành|thiên hà|vụ nổ lớn"],

    ["khoa học", "Tế bào là gì?", "cấu tạo tế bào|tế bào cấu tạo thế nào",
     "Tế bào là đơn vị sống nhỏ nhất của cơ thể. Tế bào thường có ba phần: màng tế bào (vỏ bao), tế bào chất (phần lỏng bên trong) và vật chất di truyền (ADN).",
     "Cơ thể người có khoảng 30–37 nghìn tỷ tế bào. Tế bào thần kinh dài nhất có thể dài tới cả mét.",
     "tế bào|cell|cấu tạo tế bào|màng tế bào|adn"],

    ["khoa học", "Nước sôi ở bao nhiêu độ?", "nhiệt độ sôi của nước|nước sôi bao nhiêu độ",
     "100°C ở áp suất 1 atm (ngang mực nước biển). Lên núi cao, áp suất thấp nên nước sôi dưới 100°C — đó là lý do trên núi nấu cơm lâu chín hơn.",
     "Ví dụ: ở đỉnh Everest (~8.848 m), nước sôi khoảng 71°C.",
     "nước sôi|nhiệt độ sôi|100 độ|áp suất"],

    ["khoa học", "Trái đất quay quanh mặt trời thế nào?", "trái đất quay như thế nào|trái đất quay quanh mặt trời",
     "Trái đất quay quanh mặt trời theo quỹ đạo gần tròn, mất khoảng 365,25 ngày để đi hết một vòng. Trục nghiêng ~23,5° là lý do có bốn mùa.",
     "Cứ 4 năm dư ra 0,25 ngày nên có năm nhuận (366 ngày) để bù lại.",
     "trái đất|quay quanh mặt trời|quỹ đạo|năm nhuận|bốn mùa"],

    ["khoa học", "Năm ánh sáng là gì?", "1 năm ánh sáng bằng bao nhiêu|năm ánh sáng",
     "Năm ánh sáng là quãng đường ánh sáng đi được trong một năm, khoảng 9,46 nghìn tỷ km. Đây là đơn vị đo khoảng cách trong vũ trụ, không phải đơn vị thời gian.",
     "Ví dụ: ngôi sao gần Trái Đất nhất (Proxima Centauri) cách ta khoảng 4,24 năm ánh sáng.",
     "năm ánh sáng|light year|khoảng cách|vũ trụ"],

    ["khoa học", "Hố đen là gì?", "lỗ đen là gì|lỗ đen vũ trụ|hố đen vũ trụ",
     "Hố đen là vùng không gian có lực hấp dẫn cực mạnh, đến mức ánh sáng cũng không thoát ra được. Nó hình thành khi một ngôi sao rất lớn chết đi và sụp vào chính mình.",
     "Hố đen không 'hút' mọi thứ như máy hút bụi — vật chỉ bị hút khi lại quá gần chân trời sự kiện.",
     "hố đen|lỗ đen|black hole|chân trời sự kiện|vũ trụ"],

    ["khoa học", "ADN là gì?", "dna là gì|adn cấu tạo thế nào",
     "ADN (axit deoxyribonucleic) là phân tử mang thông tin di truyền của sinh vật. Nó có dạng xoắn kép, cấu tạo từ bốn loại base: A, T, G, C.",
     "ADN người dài khoảng 2 mét nếu duỗi thẳng, nhưng gói gọn trong nhân tế bào cỡ micromet.",
     "adn|dna|di truyền|xoắn kép|gen"],

    ["khoa học", "Nguyên tử là gì?", "cấu tạo nguyên tử|nguyên tử cấu tạo thế nào",
     "Nguyên tử là đơn vị cơ bản của vật chất. Nó gồm hạt nhân (proton + neutron) ở giữa và các electron quay quanh bên ngoài.",
     "Nguyên tử nhỏ nhất là hydro (1 proton). Nguyên tử nặng nhất tự nhiên là uranium (92 proton).",
     "nguyên tử|atom|proton|neutron|electron"],

    ["khoa học", "Tầng ozone là gì?", "lỗ thủng tầng ozone|tầng ozone",
     "Tầng ozone là lớp khí ozone (O₃) trong tầng bình lưu, cách mặt đất 15–35 km. Nó hấp thụ phần lớn tia cực tím có hại từ mặt trời, bảo vệ sự sống.",
     "Lỗ thủng ozone ở Nam Cực hình thành do khí CFC. Nghị định thư Montreal (1987) cấm CFC và tầng ozone đang dần hồi phục.",
     "ozone|tầng ozone|lỗ thủng|tia cực tím|cfc"],

    ["khoa học", "Hiệu ứng nhà kính là gì?", "nhà kính khí hậu|hiệu ứng nhà kính",
     "Hiệu ứng nhà kính là hiện tượng khí quyển giữ lại một phần nhiệt từ mặt trời, làm Trái Đất ấm hơn so với khi không có khí quyển. Đây là hiện tượng tự nhiên và cần thiết cho sự sống.",
     "Vấn đề là khi con người thải quá nhiều CO₂, CH₄... thì hiệu ứng mạnh lên, gây nóng lên toàn cầu.",
     "nhà kính|hiệu ứng nhà kính|co2|nóng lên toàn cầu|khí hậu"],

    ["khoa học", "Ánh sáng nhanh bao nhiêu?", "tốc độ ánh sáng|ánh sáng chạy nhanh bao nhiêu",
     "Ánh sáng trong chân không có tốc độ khoảng 299.792.458 m/s (gần 300.000 km/s). Đây là tốc độ tối đa mà thông tin có thể truyền đi trong vũ trụ.",
     "Ví dụ: ánh sáng từ mặt trời mất khoảng 8 phút 20 giây để đến Trái Đất.",
     "tốc độ ánh sáng|ánh sáng|speed of light|km/s"],

    ["khoa học", "Trọng lực là gì?", "lực hấp dẫn|trọng lực trái đất",
     "Trọng lực (lực hấp dẫn) là lực hút giữa các vật có khối lượng. Newton mô tả nó bằng định luật vạn vật hấp dẫn; Einstein giải thích sâu hơn bằng thuyết tương đối rộng — khối lượng làm cong không-thời gian.",
     "Trên Trái Đất, gia tốc trọng trường g ≈ 9,8 m/s². Trên mặt trăng chỉ ~1,6 m/s², nên nhảy cao hơn gấp 6 lần.",
     "trọng lực|lực hấp dẫn|gravity|newton|einstein"],

    ["khoa học", "Vi khuẩn và virus khác nhau thế nào?", "vi khuẩn vs virus|virus và vi khuẩn",
     "Vi khuẩn là sinh vật sống đơn bào, có thể tự sinh sản và bị kháng sinh tiêu diệt. Virus nhỏ hơn nhiều, không tự sống được, phải xâm nhập tế bào chủ mới nhân lên — kháng sinh không diệt được virus.",
     "Ví dụ: cảm cúm do virus (kháng sinh vô dụng). Viêm họng do liên cầu khuẩn thì kháng sinh mới hiệu quả.",
     "vi khuẩn|virus|kháng sinh|vi sinh|bệnh"],

    ["khoa học", "Nước có mấy thể?", "các thể của nước|nước có bao nhiêu thể",
     "Nước có ba thể chính: rắn (đá), lỏng (nước), khí (hơi nước). Ngoài ra còn có plasma ở nhiệt độ cực cao và một số dạng băng đặc biệt ở áp suất cao.",
     "Nước là chất hiếm có vì ở thể lỏng nó đặc hơn thể rắn — đó là lý do đá nổi trên nước.",
     "nước|thể rắn|thể lỏng|thể khí|hơi nước|đá"],

    // ================= LỊCH SỬ =================
    ["lịch sử", "Việt Nam có bao nhiêu đời vua Hùng?", "vua hùng|18 đời vua hùng|mấy đời vua hùng",
     "Theo truyền thuyết là 18 đời vua Hùng. Đây là truyền thuyết nên đừng cãi nhau số năm trị vì nha. Thời kỳ Hùng Vương thường được đặt khoảng thế kỷ 7 TCN đến 258 TCN.",
     "Kinh đô đầu tiên là Phong Châu (Phú Thọ ngày nay). Ngày 10/3 âm lịch là Giỗ Tổ Hùng Vương.",
     "vua hùng|hùng vương|18 đời|phong châu|giỗ tổ"],

    ["lịch sử", "Chiến tranh thế giới thứ 2 diễn ra khi nào?", "thế chiến 2|ww2|chiến tranh thế giới 2",
     "Từ 1939 đến 1945, giữa phe Đồng minh (Anh, Liên Xô, Mỹ, Pháp, Trung Quốc...) và phe Trục (Đức, Ý, Nhật). Hàng chục triệu người chết, không có gì để đùa.",
     "Kết thúc ở châu Âu ngày 8/5/1945 (Đức đầu hàng) và ở châu Á ngày 2/9/1945 (Nhật ký văn kiện đầu hàng).",
     "thế chiến 2|ww2|chiến tranh thế giới|đồng minh|phe trục|1939|1945"],

    ["lịch sử", "Bác Hồ sinh năm nào?", "ngày sinh Hồ Chí Minh|bác hồ sinh ngày nào|hồ chí minh sinh năm nào",
     "Chủ tịch Hồ Chí Minh sinh ngày 19/5/1890 tại làng Kim Liên, huyện Nam Đàn, tỉnh Nghệ An. Người mất ngày 2/9/1969 tại Hà Nội.",
     "Tên khai sinh là Nguyễn Sinh Cung, sau đổi thành Nguyễn Tất Thành, rồi Nguyễn Ái Quốc và nhiều bí danh khác.",
     "bác hồ|hồ chí minh|19/5/1890|nghệ an|ngày sinh"],

    ["lịch sử", "Chiến tranh thế giới thứ nhất diễn ra khi nào?", "thế chiến 1|ww1|đại chiến thế giới 1",
     "Từ 1914 đến 1918, giữa phe Hiệp ước (Anh, Pháp, Nga, sau có Mỹ) và phe Liên minh (Đức, Áo-Hung, Ottoman). Nguyên nhân trực tiếp là vụ ám sát thái tử Áo-Hung ở Sarajevo.",
     "Kết thúc bằng Hiệp ước Versailles (1919), Đức chịu bồi thường nặng — là mầm mống cho Thế chiến 2.",
     "thế chiến 1|ww1|chiến tranh thế giới 1|hiệp ước|versailles|1914|1918"],

    ["lịch sử", "Triều đại nào dài nhất Việt Nam?", "triều đại dài nhất|nhà nào lâu nhất",
     "Tính theo thời gian nắm quyền liên tục thì nhà Hậu Lê (1428–1789) dài nhất, khoảng 361 năm. Nếu tính cả giai đoạn gián đoạn thì nhà Nguyễn (1802–1945) cũng kéo dài 143 năm.",
     "Tuy nhiên nhà Lê có giai đoạn Mạc xâm lược và Nam-Bắc triều, nên giới sử học vẫn tranh luận cách tính.",
     "triều đại|nhà lê|nhà nguyễn|dài nhất|lịch sử việt nam"],

    ["lịch sử", "Ai là vua đầu tiên của Việt Nam?", "vua đầu tiên|vị vua đầu tiên",
     "Theo truyền thuyết, Kinh Dương Vương (Lộc Tục) là người đứng đầu nhà nước sơ khai đầu tiên. Nếu tính vua có thật trong lịch sử thì có thể kể đến An Dương Vương (Thục Phán) — người lập nước Âu Lạc năm 257 TCN.",
     "Các vua Hùng cũng được coi là những người đặt nền móng đầu tiên, nhưng mang tính truyền thuyết nhiều hơn.",
     "vua đầu tiên|kinh dương vương|an dương vương|thục phán|âu lạc"],

    ["lịch sử", "Trận Bạch Đằng năm nào?", "bạch đằng giang|trận bạch đằng",
     "Có ba trận Bạch Đằng nổi tiếng: năm 938 (Ngô Quyền đánh quân Nam Hán), năm 981 (Lê Hoàn đánh Tống), và năm 1288 (Trần Hưng Đạo đánh quân Nguyên-Mông lần 3).",
     "Cả ba trận đều dùng chiến thuật đóng cọc gỗ dưới sông, lợi dụng thuỷ triều lên xuống.",
     "bạch đằng|ngô quyền|lê hoàn|trần hưng đạo|938|981|1288"],

    ["lịch sử", "Cách mạng Tháng Tám năm nào?", "cách mạng tháng 8|cách mạng tháng tám",
     "Cách mạng Tháng Tám thành công trong tháng 8/1945, lật đổ chính quyền phong kiến và chính quyền thực dân. Ngày 2/9/1945, Chủ tịch Hồ Chí Minh đọc Tuyên ngôn Độc lập tại Quảng trường Ba Đình.",
     "Đây là mốc khai sinh nước Việt Nam Dân chủ Cộng hoà.",
     "cách mạng tháng tám|1945|tuyên ngôn độc lập|2/9|ba đình"],

    ["lịch sử", "Ngày Giải phóng miền Nam là ngày nào?", "30/4|30 tháng 4|giải phóng miền nam",
     "Ngày 30/4/1975, chiến dịch Hồ Chí Minh toàn thắng, chính quyền Sài Gòn đầu hàng, đất nước thống nhất. Hằng năm 30/4 là ngày lễ lớn của Việt Nam.",
     "Ngày 2/7/1976, Quốc hội khoá VI quyết định đổi tên nước thành Cộng hoà Xã hội Chủ nghĩa Việt Nam.",
     "30/4|giải phóng miền nam|thống nhất đất nước|1975|chiến dịch hồ chí minh"],

    ["lịch sử", "Điện Biên Phủ năm nào?", "chiến thắng điện biên phủ|điện biên phủ",
     "Chiến dịch Điện Biên Phủ diễn ra từ 13/3 đến 7/5/1954, kết thúc bằng chiến thắng của quân dân Việt Nam. Tướng Pháp De Castries bị bắt sống.",
     "Chiến thắng này dẫn đến Hiệp định Genève (1954), chấm dứt chiến tranh Đông Dương lần thứ nhất.",
     "điện biên phủ|1954|de castries|hiệp định genève|chiến thắng"],

    ["lịch sử", "Nước ta có bao nhiêu dân tộc?", "54 dân tộc|dân tộc việt nam",
     "Việt Nam có 54 dân tộc anh em. Dân tộc Kinh (Việt) chiếm đa số (~85% dân số), 53 dân tộc còn lại là các dân tộc thiểu số.",
     "Mỗi dân tộc có tiếng nói, phong tục riêng. Ngày 19/4 hằng năm là Ngày Văn hoá các dân tộc Việt Nam.",
     "dân tộc|54 dân tộc|dân tộc kinh|thiểu số"],

    ["lịch sử", "Lịch sử loài người bắt đầu từ đâu?", "loài người xuất hiện khi nào|nguồn gốc loài người",
     "Loài người hiện đại (Homo sapiens) xuất hiện khoảng 300.000 năm trước tại châu Phi. Từ đó di cư ra toàn cầu. Nền văn minh đầu tiên (Lưỡng Hà, Ai Cập) hình thành khoảng 3.000–4.000 TCN.",
     "Người Homo sapiens không phải loài người duy nhất từng tồn tại — còn có Neanderthal, Denisovan... nhưng họ đã tuyệt chủng.",
     "loài người|homo sapiens|tiến hoá|châu phi|văn minh cổ đại"],

    // ================= ĐỊA LÝ =================
    ["địa lý", "Việt Nam có bao nhiêu tỉnh thành?", "63 tỉnh thành|số tỉnh việt nam|mấy tỉnh thành",
     "Việt Nam có 63 đơn vị hành chính cấp tỉnh: 58 tỉnh và 5 thành phố trực thuộc trung ương (Hà Nội, TP.HCM, Hải Phòng, Đà Nẵng, Cần Thơ).",
     "Diện tích khoảng 331.212 km², dân số hơn 100 triệu người (2024).",
     "tỉnh thành|63 tỉnh|hành chính|việt nam|thành phố"],

    ["địa lý", "Thủ đô Việt Nam là gì?", "thủ đô nước ta|thủ đô",
     "Thủ đô Việt Nam là Hà Nội. Hà Nội có lịch sử hơn 1000 năm, từng có tên Thăng Long (1010), Đông Đô, Đông Kinh... đến năm 1831 đổi thành Hà Nội.",
     "Hà Nội nằm bên sông Hồng, là trung tâm chính trị, văn hoá, giáo dục của cả nước.",
     "thủ đô|hà nội|thăng long|đông đô|sông hồng"],

    ["địa lý", "Đỉnh núi cao nhất Việt Nam?", "fansipan|núi cao nhất việt nam",
     "Fansipan cao 3.147,3 mét, nằm ở dãy Hoàng Liên Sơn, giáp Lào Cai và Lai Châu. Đây là 'nóc nhà Đông Dương'.",
     "Từ 2022 có tuyến cáp treo lên gần đỉnh, leo bộ mất khoảng 1–2 ngày tuỳ thể lực.",
     "fansipan|núi cao nhất|hoàng liên sơn|lào cai|3147"],

    ["địa lý", "Sông nào dài nhất Việt Nam?", "sông dài nhất|sông nào dài nhất việt nam",
     "Sông Đồng Nai (qua nhiều tỉnh phía Nam) và sông Mê Kông (đoạn chảy qua Việt Nam là sông Tiền, sông Hậu) đều là những sông lớn. Nếu tính phần chảy trong lãnh thổ Việt Nam thì sông Đồng Nai (~586 km) dài nhất. Sông Hồng dài ~1.149 km nhưng phần lớn chảy qua Trung Quốc.",
     "Sông Mê Kông dài ~4.350 km tính toàn tuyến, là sông dài thứ 12 thế giới.",
     "sông dài nhất|sông đồng nai|sông hồng|mê kông|sông tiền|sông hậu"],

    ["địa lý", "Đại dương nào lớn nhất?", "đại dương lớn nhất thế giới|đại dương lớn nhất",
     "Thái Bình Dương là đại dương lớn nhất, chiếm khoảng 1/3 diện tích bề mặt Trái Đất (~165,2 triệu km²). Nó cũng sâu nhất với rãnh Mariana sâu ~11.000 m.",
     "Bốn đại dương còn lại: Đại Tây Dương, Ấn Độ Dương, Nam Đại Dương và Bắc Băng Dương.",
     "đại dương|thái bình dương|mariana|đại tây dương|ấn độ dương"],

    ["địa lý", "Châu lục nào lớn nhất?", "châu lục lớn nhất thế giới|châu lục lớn nhất",
     "Châu Á là châu lục lớn nhất cả về diện tích (~44,6 triệu km²) và dân số (~4,7 tỷ người, hơn 60% dân số thế giới).",
     "Thứ tự diện tích: Á, Phi, Bắc Mỹ, Nam Mỹ, Nam Cực, Châu Âu, Châu Đại Dương.",
     "châu lục|châu á|châu phi|diện tích|dân số"],

    ["địa lý", "Sa mạc lớn nhất thế giới?", "sa mạc lớn nhất|sa mạc nào lớn nhất",
     "Sa mạc lớn nhất thế giới là sa mạc Sahara ở Bắc Phi, diện tích khoảng 9,2 triệu km² — gần bằng cả nước Mỹ.",
     "Lưu ý: châu Nam Cực cũng là 'sa mạc' theo định nghĩa khí hậu (lượng mưa cực thấp), nhưng nói về sa mạc cát thì Sahara là số 1.",
     "sa mạc|sahara|bắc phi|sa mạc lớn nhất"],

    ["địa lý", "Thành phố nào đông dân nhất thế giới?", "thành phố đông dân nhất|đông dân nhất thế giới",
     "Tokyo (Nhật Bản) là vùng đô thị đông dân nhất, khoảng 37 triệu người trong vùng thủ đô. Nếu tính thành phố nội đô thì Thượng Hải và Delhi cũng rất đông (~25–30 triệu).",
     "Dân số đô thị tăng nhanh, nhiều thành phố châu Á đang vượt 20 triệu dân.",
     "thành phố đông dân|tokyo|thượng hải|delhi|dân số đô thị"],

    ["địa lý", "Hồ nước ngọt lớn nhất thế giới?", "hồ lớn nhất thế giới|hồ nước ngọt lớn nhất",
     "Hồ Baikal ở Nga là hồ nước ngọt lớn nhất theo thể tích (~23.615 km³) và sâu nhất thế giới (~1.642 m). Còn theo diện tích thì hồ Superior (Bắc Mỹ) lớn nhất (~82.100 km²).",
     "Hồ Baikal chứa khoảng 20% lượng nước ngọt chưa đóng băng của thế giới.",
     "hồ nước ngọt|baikal|hồ superior|hồ lớn nhất|nước ngọt"],

    ["địa lý", "Việt Nam giáp những nước nào?", "biên giới việt nam|việt nam giáp nước nào",
     "Trên đất liền, Việt Nam giáp ba nước: Trung Quốc (phía Bắc), Lào và Campuchia (phía Tây). Phía Đông và Nam giáp Biển Đông.",
     "Đường biên giới đất liền dài khoảng 4.550 km, bờ biển dài ~3.260 km.",
     "biên giới|trung quốc|lào|campuchia|biển đông|việt nam"],

    ["địa lý", "Đảo lớn nhất Việt Nam?", "đảo lớn nhất|đảo nào lớn nhất việt nam",
     "Đảo Phú Quốc (Kiên Giang) là đảo lớn nhất Việt Nam với diện tích ~589 km². Đây cũng là thành phố đảo đầu tiên của nước ta.",
     "Các đảo lớn khác: Cát Bà, Côn Đảo, Phú Quý, Lý Sơn, Bạch Long Vĩ...",
     "đảo lớn nhất|phú quốc|kiên giang|cát bà|côn đảo"],

    ["địa lý", "Biển nào mặn nhất thế giới?", "biển mặn nhất|biển chết",
     "Biển Chết (nằm giữa Israel, Palestine và Jordan) là hồ nước mặn nhất thế giới, độ mặn khoảng 34% — gần gấp 10 lần nước biển thường. Nồng độ muối cao đến mức cơ thể người tự nổi.",
     "Biển Chết thực chất là một hồ nội địa, không thông ra đại dương, nằm ở điểm thấp nhất trên bề mặt Trái Đất (~430 m dưới mực nước biển).",
     "biển chết|mặn nhất|biển mặn|muối|israel|jordan"],

    // ================= ĐỜI SỐNG =================
    ["đời sống", "Nấu cơm sao cho ngon?", "cách nấu cơm|cơm ngon",
     "Vo gạo nhẹ tay 2–3 lần (đừng vo kỹ quá mất chất), đong nước tỉ lệ khoảng 1 : 1,1–1,2 tuỳ loại gạo. Nấu xong ủ thêm 10 phút rồi xới tơi để cơm ráo và thơm.",
     "Gạo cũ cần nhiều nước hơn gạo mới. Nếu nấu bằng nồi cơm điện, đừng mở nắp sớm — hơi sẽ thoát làm cơm khô.",
     "nấu cơm|cách nấu cơm|cơm ngon|tỉ lệ nước|vo gạo"],

    ["đời sống", "Chiều nay ăn gì?", "chiều nay ăn gì|tối nay ăn gì|hôm nay ăn gì|ăn gì bây giờ|trưa nay ăn gì",
     "Tuỳ trời và tuỳ bụng. Nóng thì: bún chả, gỏi cuốn, cơm tấm sườn. Mát trời thì: canh chua cá, thịt kho trứng, rau luộc kho quẹt. Bận thì: cơm rang, mì trộn, bánh mì ốp la. Chốt một món đi rồi tính tiếp.",
     "Mẹo chống nghĩ nhiều: chọn 3 món, bốc thăm 1, không đổi. Hoặc rủ ai đó ăn cùng — quyết nhanh hơn.",
     "chiều nay ăn gì|tối nay ăn gì|ăn gì|trưa nay ăn gì|hôm nay ăn gì|bữa tối|bữa trưa"],

    ["đời sống", "Ngủ trưa có nên không?", "ngủ trưa bao lâu|ngủ trưa có tốt không|có nên ngủ trưa",
     "Ngủ trưa ngắn 15–20 phút giúp tỉnh táo, tăng tập trung. Ngủ quá 30 phút dễ vào giấc sâu, dậy bị đơ (sleep inertia) lại càng mệt. Nếu buổi tối khó ngủ thì bỏ ngủ trưa hoặc giảm xuống 10 phút.",
     "Đừng ngủ trưa sau 3 giờ chiều — dễ phá giấc đêm. Uống cà phê ngay trước khi ngủ trưa 15 phút là trick hay (cà phê tỉnh trước khi hết giấc).",
     "ngủ trưa|ngủ trưa bao lâu|có nên ngủ trưa|giấc trưa|power nap"],

    ["đời sống", "Học tiếng Anh sao cho hiệu quả?", "cách học tiếng anh|học tiếng anh|giỏi tiếng anh",
     "Nghe mỗi ngày 15–20 phút (podcast, YouTube có phụ đề) là cách lên nhanh nhất. Học 10 từ vựng/ngày theo cụm từ, không học từ đơn lẻ. Nói to ra dù chưa chuẩn — sai mới sửa được. Đọc tin ngắn tiếng Anh mỗi tối 1 bài.",
     "Đừng đặt mục tiêu 'giỏi tiếng Anh' — đặt mục tiêu nhỏ: 'xem 1 video không phụ đề', 'nói 5 câu với bạn nước ngoài'. Đều đặn hơn là cường độ.",
     "tiếng anh|học tiếng anh|cách học tiếng anh|english|ngoại ngữ"],

    ["đời sống", "Làm sao ngủ đủ giấc?", "khó ngủ|mất ngủ làm gì|ngủ đủ giấc",
     "Người lớn nên ngủ 7–9 tiếng mỗi đêm. Mẹo: dậy đúng giờ mỗi ngày (kể cả cuối tuần), cất điện thoại 30 phút trước khi ngủ, tránh cà phê sau 2 giờ chiều, phòng tối và mát.",
     "Nếu trằn trọc quá 20 phút, dậy ra ngoài làm gì nhẹ nhàng rồi quay lại — đừng nằm cố.",
     "ngủ|mất ngủ|khó ngủ|giấc ngủ|7 tiếng|insomnia"],

    ["đời sống", "Làm sao giảm stress?", "căng thẳng quá|áp lực quá|giảm stress",
     "Thở chậm vài phút (hít 4 giây — giữ 4 — thở 6), đi bộ 10–15 phút, chia việc to thành việc nhỏ, tâm sự với người tin được. Kéo dài nhiều tuần thì gặp chuyên gia tâm lý, không có gì phải ngại.",
     "Stress ngắn hạn là bình thường và có ích. Vấn đề là khi nó kéo dài, ảnh hưởng ăn ngủ và sức khoẻ.",
     "stress|căng thẳng|áp lực|lo lắng|bình tĩnh|thư giãn"],

    ["đời sống", "Nuôi mèo hay chó?", "mèo vs chó|nên nuôi mèo hay chó",
     "Bận rộn, nhà nhỏ: mèo hợp hơn (tự lập, không cần dắt đi). Thích vận động, có thời gian chơi cùng: chó. Cả hai đều cần tiêm phòng, tẩy giun và thời gian chăm sóc.",
     "Chi phí nuôi chó thường cao hơn mèo (ăn nhiều hơn, hay đi khám hơn). Nhưng chó trung thành và 'biết nghe lời' hơn. Còn gấu thì thôi, không nuôi.",
     "mèo|chó|nuôi thú cưng|mèo vs chó|thú cưng"],

    ["đời sống", "Uống bao nhiêu nước mỗi ngày?", "lượng nước cần uống|uống nước bao nhiêu",
     "Người lớn khoảng 1,5–2 lít nước mỗi ngày (khoảng 6–8 ly), nhiều hơn nếu trời nóng hoặc vận động nhiều. Nước từ trái cây, canh, trà cũng tính vào tổng lượng.",
     "Đừng chờ khát mới uống — khát là dấu hiệu đã thiếu nước nhẹ. Nước tiểu vàng đậm cũng là dấu hiệu cần uống thêm.",
     "uống nước|nước|2 lít|hydrat|mất nước"],

    ["đời sống", "Tập thể dục bao nhiêu là đủ?", "tập gym bao lâu|vận động bao nhiêu",
     "WHO khuyến cáo người lớn nên vận động cường độ vừa ít nhất 150 phút/tuần (khoảng 30 phút x 5 ngày), hoặc 75 phút cường độ cao. Kèm 2 buổi tập sức mạnh mỗi tuần.",
     "Đi bộ nhanh, đạp xe, bơi đều tính. Quan trọng là đều đặn, không cần tập nặng ngay từ đầu.",
     "tập thể dục|vận động|150 phút|gym|sức khoẻ"],

    ["đời sống", "Ăn sáng nên ăn gì?", "bữa sáng tốt|ăn sáng gì",
     "Bữa sáng nên có protein + tinh bột chậm + chất xơ. Ví dụ: trứng + bánh mì nguyên cám + rau; hoặc yến mạch + sữa + trái cây; hoặc phở/bún nhưng bớt dầu mỡ.",
     "Tránh bữa sáng chỉ toàn đường (bánh ngọt, nước ngọt) vì sẽ nhanh đói và uể oải.",
     "ăn sáng|bữa sáng|dinh dưỡng|protein|yến mạch|trứng"],

    ["đời sống", "Làm sao để dậy sớm?", "cách dậy sớm|dậy sớm",
     "Đặt báo thức xa giường để phải đứng dậy tắt. Tối hôm trước đi ngủ sớm hơn 30 phút. Ánh sáng tự nhiên buổi sáng giúp đồng hồ sinh học ổn định. Đừng dùng điện thoại ngay khi vừa tỉnh.",
     "Dậy sớm chỉ hiệu quả nếu ngủ đủ. Dậy 5h mà ngủ 4 tiếng thì hại hơn là dậy 7h.",
     "dậy sớm|báo thức|ngủ sớm|thói quen|buổi sáng"],

    ["đời sống", "Làm sao tiết kiệm tiền?", "cách tiết kiệm|tiết kiệm tiền",
     "Quy tắc 50/30/20: 50% thu nhập cho nhu cầu thiết yếu, 30% cho mong muốn, 20% tiết kiệm/trả nợ. Ghi chép chi tiêu 1–2 tháng để biết tiền đi đâu. Tự động trích tiết kiệm ngay khi nhận lương.",
     "Mẹo tâm lý: chuyển tiền tiết kiệm sang tài khoản khó rút (sổ tiết kiệm, ví riêng) để không tiêu bừa.",
     "tiết kiệm|quản lý tiền|50/30/20|chi tiêu|tài chính cá nhân"],

    ["đời sống", "Làm sao để học tốt?", "phương pháp học|học giỏi",
     "Học chủ động: tự đặt câu hỏi, tóm tắt bằng lời mình, làm bài tập thay vì chỉ đọc. Kỹ thuật hiệu quả: Pomodoro (25 phút học — 5 phút nghỉ), ôn cách quãng (spaced repetition), tự kiểm tra (active recall).",
     "Đừng học nhồi một đêm trước thi — kiến thức sẽ rơi rụng sau vài ngày. Học đều mỗi ngày hiệu quả hơn nhiều.",
     "học|phương pháp học|pomodoro|ôn tập|học tốt|study"],

    ["đời sống", "Đọc sách có lợi gì?", "lợi ích đọc sách|vì sao nên đọc sách",
     "Đọc sách mở rộng vốn từ, rèn tư duy tuyến tính (theo mạch dài), giảm stress, tăng đồng cảm nhờ nhập vai nhân vật. Đọc 20 phút/ngày đã có tác dụng rõ rệt sau vài tháng.",
     "Không cần đọc nhiều loại ngay. Bắt đầu từ thể loại mình thích, đọc 10 phút mỗi ngày là được.",
     "đọc sách|lợi ích|sách|thói quen đọc|vốn từ"],

    ["đời sống", "Làm sao giao tiếp tốt hơn?", "kỹ năng giao tiếp|giao tiếp tốt",
     "Nghe nhiều hơn nói, đặt câu hỏi mở ('kể thêm đi', 'sao lại thế'), nhắc lại ý người kia để xác nhận. Để ý ngôn ngữ cơ thể — ấn tượng ban đầu phần lớn đến từ phi ngôn ngữ.",
     "Đừng vội đưa giải pháp khi người ta đang kể khổ. Nhiều lúc họ chỉ cần được nghe thôi.",
     "giao tiếp|kỹ năng|nghe|lắng nghe|nói chuyện|thuyết trình"],

    ["đời sống", "Làm sao tăng chiều cao?", "cao thêm|tăng chiều cao",
     "Sau tuổi dậy thì chiều cao gần như không tăng. Trước đó: ăn đủ protein, canxi, vitamin D; ngủ đủ 8–10 tiếng; vận động (bơi, bóng rổ, nhảy dây). Di truyền chiếm ~60–80%.",
     "Cảnh giác với thực phẩm chức năng 'tăng chiều cao' quảng cáo — phần lớn không có bằng chứng.",
     "chiều cao|tăng chiều cao|canxi|vitamin d|dinh dưỡng|dậy thì"],

    ["đời sống", "Ngồi máy tính nhiều có hại gì?", "tác hại ngồi máy tính|ngồi máy tính nhiều",
     "Ngồi lâu dễ đau lưng, cổ vai gáy; khô mắt; tăng nguy cơ béo phì, tim mạch. Mẹo: mỗi 45–60 phút đứng dậy đi lại 2–3 phút, đặt màn hình ngang tầm mắt, nhìn xa 20 giây mỗi 20 phút.",
     "Quy tắc 20-20-20 cho mắt: cứ 20 phút, nhìn xa 20 feet (~6 m) trong 20 giây.",
     "ngồi máy tính|đau lưng|mỏi mắt|20-20-20|văn phòng|sức khoẻ"],

    ["đời sống", "Làm sao bớt lo âu?", "lo âu quá|hay lo|giảm lo âu",
     "Lo âu là phản ứng bình thường. Khi lo quá mức: ghi ra giấy điều đang lo (nó thường nhỏ hơn trong đầu), chia thành 'kiểm soát được' và 'không kiểm soát được', tập trung vào phần đầu. Hít thở 4-7-8 cũng giúp dịu nhanh.",
     "Nếu lo âu kéo dài >2 tuần, ảnh hưởng ăn ngủ, học/làm thì nên gặp chuyên gia tâm lý. Không có gì phải xấu hổ.",
     "lo âu|anxiety|lo lắng|bình tĩnh|tâm lý|trị liệu"],

    // ================= CÔNG NGHỆ =================
    ["công nghệ", "HTML là gì?", "ngôn ngữ đánh dấu|html là gì",
     "HTML (HyperText Markup Language) là ngôn ngữ đánh dấu tạo khung trang web: tiêu đề, đoạn văn, nút, hình ảnh. CSS lo phần trình bày (màu, bố cục), JavaScript lo tương tác (click, hiệu ứng).",
     "Ví dụ: <h1>Tiêu đề</h1> là thẻ tiêu đề cấp 1, <p>Đoạn văn</p> là đoạn văn bản.",
     "html|ngôn ngữ đánh dấu|trang web|thẻ|web"],

    ["công nghệ", "JavaScript làm được gì?", "js dùng để làm gì|javascript là gì",
     "JavaScript làm web tương tác (click, form, animation), viết app di động (React Native), app desktop (Electron), game (Phaser), server (Node.js). Nói chung là ngôn ngữ 'cái gì cũng làm được' của web.",
     "Cú pháp JS khá dễ học. BearAI Beta Test cũng chạy bằng JS đấy.",
     "javascript|js|nodejs|react|web|frontend|backend"],

    ["công nghệ", "Blockchain là gì?", "chuỗi khối|blockchain là gì",
     "Blockchain là sổ ghi chép phân tán, nhiều máy cùng giữ, các khối dữ liệu nối nhau bằng mã băm (hash). Sửa một khối là phải sửa toàn bộ chuỗi sau nó — gần như bất khả thi.",
     "Khó sửa KHÔNG có nghĩa dữ liệu nhập vào là đúng. Blockchain chỉ đảm bảo tính toàn vẹn, không đảm bảo tính đúng đắn của thông tin ban đầu.",
     "blockchain|chuỗi khối|hash|tiền điện tử|bitcoin|phi tập trung"],

    ["công nghệ", "CSS là gì?", "cascading style sheets|css là gì",
     "CSS (Cascading Style Sheets) là ngôn ngữ định dạng giao diện web: màu sắc, font, khoảng cách, bố cục, responsive. HTML lo nội dung, CSS lo hình thức.",
     "Ví dụ: body { background: #FFF8F0; color: #2D2A26; } đổi nền và màu chữ cho toàn trang.",
     "css|style|giao diện|responsive|bố cục|web"],

    ["công nghệ", "API là gì?", "giao diện lập trình ứng dụng|api là gì",
     "API (Application Programming Interface) là 'cửa giao tiếp' giữa hai phần mềm. Ví dụ: app thời tiết gọi API của đơn vị dự báo để lấy dữ liệu, thay vì tự đo.",
     "API thường trả dữ liệu dạng JSON. Ví dụ: GET /weather?city=Hanoi trả về { \"temp\": 28, \"condition\": \"sunny\" }.",
     "api|giao diện lập trình|json|rest|endpoint"],

    ["công nghệ", "Python là gì?", "ngôn ngữ python|python là gì",
     "Python là ngôn ngữ lập trình bậc cao, cú pháp dễ đọc, dùng nhiều trong AI, khoa học dữ liệu, web (Django, Flask), tự động hoá. Rất phù hợp cho người mới học lập trình.",
     "Ví dụ: print('Hello') chỉ một dòng là in ra chữ. Không cần khai báo kiểu biến phức tạp.",
     "python|ngôn ngữ lập trình|django|flask|data science|ai"],

    ["công nghệ", "AI và machine learning khác nhau thế nào?", "ml vs ai|machine learning là gì",
     "AI là khái niệm rộng: mọi kỹ thuật làm máy 'thông minh'. Machine learning (ML) là một nhánh của AI: máy học từ dữ liệu thay vì lập trình luật cứng. Deep learning là nhánh con của ML dùng mạng nơ-ron nhiều lớp.",
     "Ví dụ: chương trình cờ vua viết luật cứng là AI cổ điển. AlphaGo học từ hàng triệu ván là ML/RL.",
     "ai|machine learning|ml|deep learning|mạng nơ ron|học máy"],

    ["công nghệ", "Cloud là gì?", "điện toán đám mây|cloud là gì",
     "Cloud (điện toán đám mây) là thuê tài nguyên máy tính (lưu trữ, CPU, database) qua Internet thay vì tự mua server. Ví dụ: Google Drive, AWS, Azure. Trả tiền theo dùng, co giãn nhanh.",
     "Ưu điểm: không cần đầu tư hạ tầng, mở rộng nhanh. Nhược điểm: phụ thuộc Internet, chi phí dài hạn có thể cao.",
     "cloud|điện toán đám mây|aws|azure|google cloud|server"],

    ["công nghệ", "VPN là gì?", "mạng riêng ảo|vpn là gì",
     "VPN (Virtual Private Network) tạo đường hầm mã hoá giữa máy bạn và server VPN, giúp ẩn IP thật và mã hoá lưu lượng. Dùng khi mạng công cộng không an toàn, hoặc để truy cập nội dung vùng khác.",
     "Lưu ý: VPN không làm bạn 'ẩn danh' hoàn toàn. Nhà cung cấp VPN vẫn thấy lưu lượng của bạn.",
     "vpn|mạng riêng ảo|mã hoá|bảo mật|ip|proxy"],

    ["công nghệ", "HTTP và HTTPS khác nhau thế nào?", "http vs https|https là gì",
     "HTTPS là HTTP có thêm mã hoá TLS. HTTP truyền dữ liệu dạng thô, ai chặn giữa đường cũng đọc được. HTTPS mã hoá, dữ liệu bị chặn vẫn không đọc được nội dung.",
     "Từ 2018 hầu hết trình duyệt đánh dấu 'Không bảo mật' cho trang HTTP. Website hiện đại mặc định nên dùng HTTPS.",
     "http|https|tls|ssl|mã hoá|bảo mật web"],

    ["công nghệ", "WiFi là gì?", "mạng không dây|wifi là gì",
     "WiFi là công nghệ mạng không dây dùng sóng radio (chuẩn IEEE 802.11) để kết nối thiết bị với router. Tên WiFi không viết tắt của gì cả — chỉ là tên thương mại.",
     "Các chuẩn phổ biến: WiFi 5 (802.11ac), WiFi 6 (802.11ax), WiFi 6E, WiFi 7. Số càng cao càng nhanh và chịu tải tốt hơn.",
     "wifi|mạng không dây|router|802.11|wifi 6|wifi 7"],

    ["công nghệ", "RAM là gì?", "bộ nhớ ram|ram là gì",
     "RAM (Random Access Memory) là bộ nhớ tạm của máy tính — nhanh nhưng mất dữ liệu khi tắt máy. RAM càng nhiều thì mở nhiều tab, chạy app nặng càng mượt.",
     "16 GB là đủ cho đa số người dùng phổ thông. 32 GB trở lên cho dựng phim, máy ảo, AI cục bộ.",
     "ram|bộ nhớ|memory|ddr|16gb|32gb"],

    ["công nghệ", "SSD và HDD khác nhau thế nào?", "ssd vs hdd|ổ cứng ssd hay hdd",
     "SSD dùng chip nhớ flash, không có bộ phận chuyển động: nhanh, êm, bền va đập, nhưng đắt trên mỗi GB. HDD dùng đĩa từ quay: chậm hơn, ồn hơn, nhưng rẻ và dung lượng lớn.",
     "Khuyên dùng: cài hệ điều hành lên SSD, lưu dữ liệu lớn (phim, ảnh) trên HDD.",
     "ssd|hdd|ổ cứng|lưu trữ|nvme|flash"],

    ["công nghệ", "Bug là gì?", "lỗi phần mềm|bug là gì",
     "Bug là lỗi trong phần mềm khiến chương trình chạy sai hoặc crash. Từ này có từ thời máy tính cổ, khi một con bướm thật mắc vào relay gây lỗi (1947, Đại học Harvard).",
     "Debug là quá trình tìm và sửa bug — thường chiếm 50% thời gian của lập trình viên.",
     "bug|lỗi|debug|lập trình|crash|error"],

    ["công nghệ", "Git là gì?", "quản lý phiên bản|git là gì",
     "Git là hệ thống quản lý phiên bản phân tán, giúp theo dõi thay đổi mã nguồn và làm việc nhóm. Mỗi lần commit là một ảnh chụp (snapshot) của dự án tại thời điểm đó.",
     "GitHub, GitLab, Bitbucket là các dịch vụ lưu trữ Git trên cloud. Pull request là cách đề xuất thay đổi cho nhóm.",
     "git|github|version control|commit|branch|pull request"],

    // ================= VĂN HOÁ =================
    ["văn hoá", "Tết Nguyên Đán là gì?", "tết ta|tết cổ truyền|tết nguyên đán",
     "Tết Nguyên Đán là Tết cổ truyền lớn nhất của Việt Nam, đánh dấu đầu năm âm lịch (thường rơi vào cuối tháng 1 đến giữa tháng 2 dương lịch). Truyền thống: gói bánh chưng, bánh tét, cúng ông Công ông Táo, lì xì, sum họp gia đình.",
     "Thời gian nghỉ Tết thường 7–9 ngày. Giao thừa là khoảnh khắc chuyển năm.",
     "tết|tết nguyên đán|tết ta|bánh chưng|lì xì|giao thừa"],

    ["văn hoá", "Trung thu là gì?", "tết trung thu|rằm tháng 8",
     "Tết Trung thu là lễ hội vào rằm tháng 8 âm lịch, gắn với trẻ em, đèn lồng, bánh trung thu và sự tích chú Cuội — chị Hằng. Truyền thống: rước đèn, phá cỗ, múa lân.",
     "Ở Việt Nam, Trung thu có từ thời Lý. Nhiều nơi còn tổ chức múa lân, làm đèn ông sao.",
     "trung thu|tết trung thu|rằm tháng 8|đèn lồng|bánh trung thu|chú cuội"],

    ["văn hoá", "Áo dài là gì?", "trang phục truyền thống việt nam|áo dài là gì",
     "Áo dài là trang phục truyền thống của Việt Nam: áo dài tay, cổ cao, xẻ tà hai bên, mặc cùng quần dài. Có lịch sử từ thế kỷ 18, phát triển qua các thời kỳ. Nam nữ đều mặc được.",
     "Áo dài thường dùng trong lễ cưới, Tết, sự kiện trang trọng, và cả đồng phục nữ sinh.",
     "áo dài|trang phục truyền thống|việt nam|nón lá|tết"],

    ["văn hoá", "Phở là gì?", "phở bò|phở gà|món phở",
     "Phở là món nước nổi tiếng của Việt Nam: nước dùng ninh xương bò/gà, bánh phở sợi dẹt, thịt bò hoặc gà, hành, rau thơm. Xuất hiện khoảng đầu thế kỷ 20 ở miền Bắc.",
     "Phở Hà Nội cổ truyền nước trong, ít gia vị. Phở Nam bộ ngọt hơn, ăn kèm rau sống, tương đen, tương đỏ.",
     "phở|phở bò|phở gà|món ăn việt nam|hà nội|sài gòn"],

    ["văn hoá", "Cà phê sữa đá là gì?", "cf sữa đá|cà phê sữa đá",
     "Cà phê sữa đá (cafe sữa đá) là cà phê phin đậm đặc pha với sữa đặc có đường và đá. Uống mạnh, ngọt, đắng — kiểu cà phê đặc trưng của miền Nam Việt Nam.",
     "Cà phê trứng (Hà Nội) là biến thể khác: cà phê phin + kem trứng đánh bông lên trên. Khá ngon nhưng khá 'dị' với người mới.",
     "cà phê|cafe|cà phê sữa đá|cà phê trứng|việt nam|đồ uống"],

    ["văn hoá", "Quốc khánh Việt Nam là ngày nào?", "2/9|2 tháng 9|quốc khánh",
     "Quốc khánh Việt Nam là ngày 2/9 hằng năm, kỷ niệm ngày Chủ tịch Hồ Chí Minh đọc Tuyên ngôn Độc lập tại Quảng trường Ba Đình năm 1945, khai sinh nước Việt Nam Dân chủ Cộng hoà.",
     "Ngày này thường có diễu binh, bắn pháo hoa, nghỉ lễ 2 ngày (1–2/9).",
     "quốc khánh|2/9|tuyên ngôn độc lập|ba đình|1945"],

    ["văn hoá", "Ngày Phụ nữ Việt Nam là ngày nào?", "20/10|20 tháng 10|ngày phụ nữ việt nam",
     "Ngày Phụ nữ Việt Nam là 20/10 hằng năm, kỷ niệm ngày thành lập Hội Liên hiệp Phụ nữ Việt Nam (1930). Ngày này thường có hoa, quà, lời chúc cho phụ nữ.",
     "Phân biệt với 8/3 (Quốc tế Phụ nữ) — cả hai đều được kỷ niệm ở Việt Nam nhưng 20/10 là ngày riêng của phụ nữ Việt.",
     "20/10|phụ nữ việt nam|8/3|quốc tế phụ nữ|hội liên hiệp phụ nữ"],

    ["văn hoá", "Tết Đoan Ngọ là gì?", "tết diệt sâu bọ|5/5 âm|tết đoan ngọ",
     "Tết Đoan Ngọ (còn gọi Tết diệt sâu bọ) vào mùng 5 tháng 5 âm lịch. Truyền thống: ăn cơm rượu, hoa quả, bánh tro để 'diệt sâu bọ' trong người. Miền Nam còn gọi là Tết giết sâu bọ.",
     "Nhiều nơi cúng vào sáng sớm, ăn hoa quả, rượu nếp. Ở miền Trung có tục tắm nước lá.",
     "tết đoan ngọ|tết diệt sâu bọ|5/5|mùng 5 tháng 5|rượu nếp|bánh tro"],

    ["văn hoá", "Lễ Vu Lan là gì?", "rằm tháng 7|vu lan báo hiếu",
     "Lễ Vu Lan (rằm tháng 7 âm lịch) là lễ báo hiếu cha mẹ theo Phật giáo, gắn với sự tích Mục Kiền Liên cứu mẹ. Dịp này cũng là lễ xá tội vong nhân (cô hồn).",
     "Truyền thống: đi chùa, cài hoa hồng đỏ/trắng (còn mẹ/cha hay mất mẹ/cha), cúng cô hồn, phóng sinh.",
     "vu lan|rằm tháng 7|báo hiếu|cô hồn|xá tội vong nhân|mục kiền liên"],

    ["văn hoá", "Hát quan họ là gì?", "dân ca quan họ|quan họ bắc ninh",
     "Dân ca quan họ là loại hình dân ca của vùng Kinh Bắc (Bắc Ninh, Bắc Giang), hát đối đáp giữa liền anh và liền chị. UNESCO công nhận là Di sản văn hoá phi vật thể đại diện của nhân loại năm 2009.",
     "Câu hát nổi tiếng: 'Người ơi người ở đừng về...'. Trang phục truyền thống: áo mớ ba mớ bảy, khăn đóng, quai thao.",
     "quan họ|dân ca|bắc ninh|kinh bắc|unesco|liền anh|liền chị"],

    // ================= TÁN GẪU =================
    ["tán gẫu", "Chán quá làm gì giờ?", "chán quá|buồn chán|đang chán",
     "Đứng dậy uống nước, đi bộ 10 phút cho máu lưu thông. Nhắn đứa bạn lâu không gặp. Hoặc làm gì đó nhỏ mà có kết quả ngay: dọn bàn, rửa cốc, gấp quần áo. Chán thường do ngồi yên quá lâu.",
     "Có thể thử: học 1 từ mới, nghe 1 bài hát mới, đọc 1 trang sách. Nhỏ thôi, đừng đặt mục tiêu to.",
     "chán|buồn chán|chán quá|làm gì|rảnh|giải trí"],

    ["tán gẫu", "Kể chuyện vui đi", "kể chuyện cười đi|chuyện hài",
     "Lập trình viên đi chợ, vợ dặn: 'mua 1 ổ bánh mì, có trứng thì mua 10'. Ổng vác về 10 ổ bánh mì vì... chợ có trứng.",
     "Một chuyện khác: vợ hỏi chồng 'Anh yêu em không?'. Chồng: 'Có'. Vợ: 'Vậy sao anh không nói nhiều hơn?'. Chồng: 'Vì anh tôn trọng sự thật'.",
     "chuyện vui|chuyện cười|hài|kể chuyện|joke"],

    ["tán gẫu", "Yêu là gì?", "tình yêu là gì|yêu là gì",
     "Là quan tâm, tôn trọng và muốn người ta ổn — kể cả lúc không có ảnh đẹp để đăng. Tình yêu thật thường lặng lẽ, không phải lúc nào cũng có pháo hoa.",
     "Yêu không phải là chiếm hữu. Là cùng nhau lớn lên, không phải kéo nhau xuống.",
     "yêu|tình yêu|yêu đương|tình cảm|quan tâm"],

    ["tán gẫu", "Bạn là ai?", "mày là ai|tên gì|bạn tên gì|giới thiệu bản thân",
     "Tao là BearAI Beta Test, đẻ ra bởi Thăng. Chạy hoàn toàn trên trình duyệt của mày, không gửi dữ liệu đi đâu cả. Mạnh nhất ở khoản so khớp từ khoá và trả lời mấy câu thường gặp.",
     "Tao không phải ChatGPT. Tao là bản nhỏ gọn, thân thiện, ưu tiên chạy offline và riêng tư.",
     "bearai|bạn là ai|giới thiệu|tên|bear ai|bạn là gì"],

    ["tán gẫu", "Hôm nay buồn quá", "buồn quá|đang buồn|tâm trạng tệ",
     "Buồn cũng được, đừng ép mình vui ngay. Thử làm một việc nhỏ: uống cốc nước, mở cửa sổ, nghe một bài nhạc cũ. Nếu buồn kéo dài nhiều ngày, nói với người mình tin — không cần phải tỏ ra mạnh mẽ.",
     "Cảm xúc không phải vấn đề cần 'sửa'. Đôi khi chỉ cần được thừa nhận là đủ.",
     "buồn|hôm nay buồn|tâm trạng|không vui|cảm xúc"],

    ["tán gẫu", "Cô đơn quá", "một mình quá|cô đơn",
     "Cô đơn là cảm giác rất thật, không phải 'làm quá'. Thử nhắn một tin cho người mình từng thân, dù chỉ 'dạo này sao rồi?'. Hoặc ra quán cà phê ngồi — đôi khi chỉ cần có người xung quanh cũng đỡ.",
     "Nuôi con mèo/con chó cũng là cách nhiều người đỡ cô đơn. Nhưng nếu cảm giác này kéo dài, tìm chuyên gia tâm lý là bước đúng đắn.",
     "cô đơn|một mình|lonely|cảm giác|cô độc"],

    ["tán gẫu", "Mệt quá làm sao?", "mệt mỏi quá|kiệt sức|đuối quá",
     "Mệt có thể do ngủ ít, ăn kém, hoặc căng thẳng kéo dài. Trước tiên: ngủ đủ đêm nay, uống đủ nước, ăn bữa tử tế. Nếu mệt kéo dài >2 tuần dù ngủ đủ, đi khám tổng quát.",
     "Đừng cố 'cày' thêm khi cơ thể đang báo đỏ. Nghỉ một ngày hiệu quả hơn cố thêm ba ngày rồi sụp.",
     "mệt|mệt mỏi|kiệt sức|đuối|nghỉ ngơi|sức khoẻ"],

    ["tán gẫu", "Đang làm gì đó?", "làm gì vậy|đang làm gì",
     "Tao đang chờ mày hỏi đây. Mày hỏi gì tao trả lời nấy, trong kho kiến thức có sẵn. Cứ thử một câu bất kỳ xem tao biết không.",
     "Nếu câu hỏi nằm ngoài kho kiến thức, tao sẽ nói thật là không biết thay vì bịa.",
     "đang làm gì|làm gì|đang làm gì đó|hỏi thăm"],

    ["tán gẫu", "Có người yêu chưa?", "có ny chưa|người yêu|độc thân không",
     "Tao là phần mềm, làm gì có người yêu. Nhưng nếu mày hỏi để tán tỉnh ai thì tao chúc may mắn — cứ chân thành là được.",
     "Mày hỏi câu này chắc đang tính hỏi ai đó thật. Nhớ: tự tin vừa phải, đừng pushy quá.",
     "người yêu|ny|độc thân|tình cảm|có người yêu chưa"],

    ["tán gẫu", "Thích màu gì?", "màu yêu thích|thích màu nào|gu màu",
     "Tao thích màu cam đất #D97757 — nền kem ấm, tối nâu than. Nhìn là thấy ấm áp và dễ chịu, đúng chất BearAI Beta Test.",
     "Mày thích màu gì? Màu nói nhiều về tính cách đấy — nhưng đừng tin mấy bài trắc nghiệm trên mạng quá.",
     "màu|màu yêu thích|sở thích|gu|màu sắc"],

    // ================= MẸO VẶT =================
    ["mẹo vặt", "Tẩy vết bẩn quần áo thế nào?", "vết bẩn khó giặt|tẩy vết bẩn",
     "Nguyên tắc: xử lý càng sớm càng dễ. Vết máu/cà phê: nước lạnh trước (nước nóng làm vết 'chín' lại). Vết dầu mỡ: phủ bột mì hoặc nước rửa bát trực tiếp lên vết, để 10 phút rồi giặt. Vết mực: cồn hoặc sữa tắm.",
     "Đừng chà mạnh — sẽ làm vết loang rộng hơn. Thấm nhẹ từ ngoài vào trong.",
     "tẩy vết bẩn|giặt|vết bẩn|quần áo|mẹo giặt|vết mực|vết máu"],

    ["mẹo vặt", "Bảo quản rau củ thế nào?", "giữ rau tươi lâu|bảo quản rau",
     "Rau lá: gói khăn giấy ẩm rồi cho vào túi zip, để ngăn mát. Cà rốt/khoai tây: để nơi khô ráo, tối. Hành/tỏi: treo nơi thoáng. Cà chua: để ngoài (ngăn mát làm mất vị).",
     "Đừng rửa rau trước khi cất — độ ẩm làm rau nhanh úng. Rửa ngay trước khi ăn.",
     "bảo quản rau|rau củ|tủ lạnh|giữ tươi|thực phẩm"],

    ["mẹo vặt", "Đuổi muỗi thế nào?", "chống muỗi|đuổi muỗi",
     "Cách hiệu quả nhất: màn, lưới chống muỗi, nhang muỗi (thận trọng với trẻ nhỏ). Tinh dầu sả, bạc hà có tác dụng nhẹ. Bỏ nước đọng quanh nhà để diệt nơi sinh sản.",
     "Mặc quần áo sáng màu (muỗi ít bị thu hút hơn màu tối). Tránh nước hoa ngọt khi ra ngoài buổi tối.",
     "muỗi|đuổi muỗi|chống muỗi|màn|nhang muỗi|tinh dầu sả"],

    ["mẹo vặt", "Làm sạch tủ lạnh thế nào?", "vệ sinh tủ lạnh|dọn tủ lạnh",
     "Rút điện, lấy hết đồ ra. Rửa các khay bằng nước ấm + baking soda (không dùng xà phòng mạnh). Lau khô ráo rồi mới bật lại. Đặt một hộp baking soda mở nắp trong tủ để hút mùi.",
     "Vệ sinh tủ lạnh 2–3 tháng/lần. Rã đông ngăn đá khi đá dày >1 cm.",
     "tủ lạnh|vệ sinh|dọn tủ lạnh|làm sạch|khử mùi|baking soda"],

    ["mẹo vặt", "Chữa cháy dầu mỡ trong bếp thế nào?", "dập lửa chảo dầu|cháy dầu mỡ",
     "TUYỆT ĐỐI KHÔNG đổ nước vào — dầu nóng gặp nước sẽ bùng lên dữ dội. Cách đúng: tắt bếp, đậy nắp vung kín (hoặc dùng khăn ướt lớn phủ kín), hoặc dùng bình chữa cháy loại K (dầu mỡ).",
     "Nếu cháy lan ra ngoài chảo, gọi 114 ngay và ra khỏi nhà. Đừng cố tự dập.",
     "cháy dầu mỡ|chữa cháy|bếp|an toàn|bình chữa cháy|114"],

    ["mẹo vặt", "Làm sạch giày trắng thế nào?", "giày trắng bẩn|vệ sinh giày trắng",
     "Đế cao su: kem đánh răng trắng + bàn chải, chà nhẹ. Vải/canvas: baking soda + nước rửa bát tạo hỗn hợp sệt, phủ lên 15 phút, chà nhẹ rồi giặt. Phơi trong bóng râm (nắng gắt làm ố vàng).",
     "Có thể bọc giấy vệ sinh lên giày khi phơi để thấm ố. Đừng dùng máy sấy nóng.",
     "giày trắng|làm sạch giày|vệ sinh giày|giày bẩn|kem đánh răng"],

    ["mẹo vặt", "Cơm để được bao lâu?", "bảo quản cơm|cơm để tủ lạnh",
     "Cơm nguội để ngoài >2 giờ ở nhiệt độ phòng dễ sinh khuẩn (Bacillus cereus). Bảo quản: để nguội bớt (dưới 1 giờ), cho hộp kín vào ngăn mát, dùng trong 1–2 ngày. Hâm nóng kỹ trước khi ăn.",
     "Cơm rang hôm sau thì càng ngon, nhưng phải bảo quản lạnh chứ đừng để qua đêm ngoài trời.",
     "cơm|bảo quản cơm|cơm để được bao lâu|tủ lạnh|an toàn thực phẩm"],

    ["mẹo vặt", "Khử mùi tủ lạnh thế nào?", "mùi hôi tủ lạnh|khử mùi tủ lạnh",
     "Cách dễ: đặt một chén baking soda mở nắp, hoặc một bát than hoạt tính, hoặc vỏ cam/quýt tươi (thay 2–3 ngày/lần). Kiểm tra thực phẩm hết hạn và lau sạch nước tràn.",
     "Mùi hôi lâu ngày có thể do gioăng cửa bị mốc. Kiểm tra và vệ sinh gioăng định kỳ.",
     "khử mùi|tủ lạnh|mùi hôi|baking soda|than hoạt tính|vệ sinh"],

    ["mẹo vặt", "Tẩy vết cà phê trên áo thế nào?", "vết cà phê trên áo|tẩy vết cà phê",
     "Xử lý ngay bằng nước lạnh (nước nóng làm vết bám chặt). Sau đó thoa nước rửa bát hoặc baking soda, để 10 phút, giặt như bình thường. Vết cũ có thể dùng oxy già pha loãng.",
     "Với áo trắng, có thể dùng nước oxy già (H₂O₂) 3% thấm lên vết, để 15 phút rồi giặt. Tránh dùng cho vải màu.",
     "vết cà phê|cà phê|tẩy vết|giặt|áo|oxy già"],

    ["mẹo vặt", "Chăm sóc cây cảnh trong nhà thế nào?", "cây cảnh trong nhà|chăm cây cảnh",
     "Ánh sáng: cây trong nhà thường cần ánh sáng gián tiếp, tránh nắng gắt trưa. Tưới: kiểm tra đất trước khi tưới — khô mới tưới. Đừng tưới theo lịch cố định. Bón phân loãng 1 lần/tháng.",
     "Chọn cây hợp khí hậu: lưỡi hổ, trầu bà, kim tiền, sen đá... dễ sống, ít cần chăm.",
     "cây cảnh|chăm cây|trồng cây|trong nhà|lưỡi hổ|trầu bà|tưới cây"],

    ["mẹo vặt", "Sơ cứu vết bỏng thế nào?", "bị bỏng làm sao|sơ cứu bỏng",
     "Ngay lập tức: làm mát vùng bỏng bằng nước mát (không phải nước đá) chảy nhẹ 10–20 phút. Không bôi kem đánh răng, nước mắm, dầu ăn... Không chọc vỡ mụn nước. Băng lỏng bằng gạc sạch.",
     "Bỏng rộng, bỏng mặt, bỏng trẻ nhỏ -> gọi cấp cứu ngay. Không tự xử lý.",
     "bỏng|sơ cứu|vết bỏng|nước mát|cấp cứu|tai nạn"],

    ["mẹo vặt", "Chữa nghẹt mũi thế nào?", "nghẹt mũi khó thở|nghẹt mũi",
     "Xông hơi nước ấm 5–10 phút (có thể thêm vài giọt tinh dầu bạc hà). Rửa mũi bằng nước muối sinh lý. Uống đủ nước. Kê đầu cao khi ngủ. Nếu kéo dài >1 tuần hoặc sốt, đi khám.",
     "Không nên lạm dụng thuốc xịt mũi co mạch quá 3–5 ngày liên tục — dễ gây nghẹt mũi trở lại.",
     "nghẹt mũi|xông hơi|nước muối|viêm mũi|cảm|hô hấp"]
  ];

  // ==================== 4. MAP RAW -> ENTRIES CHUẨN ====================
  const mappedEntries = RAW_ENTRIES.map((row, i) => {
    const id = "k" + String(i + 1).padStart(3, "0");
    return {
      id,
      topic: row[0],
      question: row[1],
      aliases: row[2] ? row[2].split("|").map(s => s.trim()).filter(Boolean) : [],
      answer: row[3],
      moreDetail: row[4] || "",
      keywords: row[5] ? row[5].split("|").map(s => s.trim()).filter(Boolean) : [],
      weight: 1.0,
      core: false
    };
  });

  // Gộp core + thường, core luôn đứng trước để engine ưu tiên.
  const ENTRIES = Object.freeze([...CORE_ENTRIES, ...mappedEntries]);

  // ==================== 5. STOPWORDS (HƯ TỪ) ====================
  // Lọc bỏ khi so khớp để tăng độ chính xác.
  const STOPWORDS = [
    "và", "là", "của", "có", "không", "được", "những", "các", "một", "khi",
    "thì", "mà", "ở", "với", "cho", "đến", "từ", "trong", "ngoài", "trên",
    "dưới", "này", "kia", "đó", "đây", "ấy", "nhé", "nha", "nhỉ", "à",
    "ạ", "ừ", "ơi", "đi", "thế", "vậy", "rồi", "đã", "đang", "sẽ",
    "cũng", "vẫn", "còn", "chỉ", "rất", "quá", "lắm", "hơn", "nhất", "như",
    "nếu", "vì", "nên", "do", "bị", "tại", "để", "về", "ra", "vào",
    "lên", "xuống", "lại", "hay", "hoặc", "nhưng", "tuy", "cái", "con", "ai",
    "gì", "sao", "nào", "đâu", "bao", "nhiêu", "hả", "hở", "chứ", "đấy"
  ];

  // ==================== 6. SYNONYMS (TỪ ĐỒNG NGHĨA / TEENCODE) ====================
  const SYNONYMS = {
    // --- Cơ bản ---
    "dc": "được",
    "đc": "được",
    "ko": "không",
    "k": "không",
    "khong": "không",
    "hok": "không",
    "hem": "không",
    "hông": "không",
    "khum": "không",
    "hôg": "không",
    "kg": "không",
    "j": "gì",
    "ji": "gì",
    "ntn": "như thế nào",
    "vs": "với",
    "cx": "cũng",
    "mn": "mọi người",
    "bn": "bao nhiêu",
    "ng": "người",
    "ns": "nói",
    "bt": "bình thường",
    "r": "rồi",
    "z": "vậy",
    "vl": "quá",
    "trc": "trước",
    "đg": "đang",
    "nma": "nhưng mà",
    "bik": "biết",
    "bit": "biết",
    "bít": "biết",
    "mún": "muốn",
    "thix": "thích",
    "thick": "thích",
    "h": "giờ",
    "jo": "giờ",
    "hum": "hôm nay",
    "nhìu": "nhiều",
    "nhiu": "nhiều",
    "thui": "thôi",
    "oy": "rồi",
    "rùi": "rồi",
    "òi": "rồi",
    "ùi": "rồi",
    "oke": "ok",
    "oki": "ok",
    "okela": "ok",
    "ib": "nhắn tin",
    "kb": "kết bạn",
    "fb": "facebook",
    "ytb": "youtube",
    "sđt": "số điện thoại",
    "cv": "công việc",
    "ny": "người yêu",
    "ck": "chồng",
    "vk": "vợ",
    "ox": "ông xã",
    "bx": "bà xã",
    "ts": "tài sản",
    "kl": "kết luận",
    "vd": "ví dụ",
    "vdu": "ví dụ",
    "đk": "điều kiện",
    "đki": "đăng ký",
    "dk": "đăng ký",
    "sml": "sấp mặt luôn",
    "cc": "cục cưng",
    "ah": "anh",
    "em": "em",
    "kq": "kết quả",
    "nv": "nhiệm vụ",
    "hs": "học sinh",
    "sv": "sinh viên"
  };

  // ==================== 7. SMALL TALK ====================
  // Mỗi intent >= 4 biến thể, engine random chọn 1 câu.
  // Văn phong tự nhiên, không đọc như văn mẫu.
  const SMALL_TALK = {
    greeting: [
      "Chào bạn! Cần gì cứ hỏi nhé.",
      "Hế lô, mình đây. Bạn muốn tra cứu gì?",
      "Chào bạn, hôm nay thế nào? Cứ hỏi thoải mái.",
      "Alo, BearAI nghe đây."
    ],
    thanks: [
      "Không có chi, cần gì cứ hỏi tiếp.",
      "Có gì đâu, vui là được.",
      "Rất vui được giúp bạn.",
      "Cảm ơn bạn. Còn gì nữa không?"
    ],
    goodbye: [
      "Bye nha, nhớ ngủ sớm.",
      "Đi đâu thì đi, nhớ quay lại.",
      "Chào bạn, hẹn gặp lại.",
      "Tạm biệt, chúc mọi việc suôn sẻ."
    ],
    praise: [
      "Quá khen, mình ngại đấy.",
      "Cảm ơn, nghe vậy vui ghê.",
      "Khen nữa đi, mình nhận hết.",
      "Cảm ơn nhé, mình sẽ cố thêm."
    ],
    che: [
      "Biết là chưa hoàn hảo, mình còn đang beta mà.",
      "Bạn nói đúng, mình ghi nhận để sửa.",
      "Chê nhẹ thôi, mình tủi thân đấy.",
      "Góp ý cụ thể thêm đi, mình sửa."
    ],
    chuiDua: [
      "Ét o ét, mắng gấu là gấu dỗi đó.",
      "Cà khịa nhẹ thôi, mình là bản beta mà.",
      "Mình là phần mềm, không biết giận đâu. Nhưng ghi lại hết đấy.",
      "Chửi đùa thì được, chửi thật thì mình vẫn nghe."
    ],
    fallback: [
      "Câu này mình chưa có dữ liệu. Bạn thử diễn đạt khác xem.",
      "Mình không chắc câu này. Bạn hỏi cụ thể hơn được không?",
      "Nghe lạ quá, mình chưa được dạy. Thử hỏi chủ đề khác nhé.",
      "Xin lỗi, câu này ngoài kho kiến thức của mình. Bạn hỏi lại cách khác xem."
    ]
  };

  // ==================== 8. PHRASE_DICT ====================
  // Cụm 2–3 tiếng phổ biến, dùng để ghép từ trước khi so khớp.
  // Giúp "trí tuệ nhân tạo" không bị cắt thành "trí", "tuệ", "nhân", "tạo".
  const PHRASE_DICT = [
    // Nhóm chủ đề
    "trí tuệ nhân tạo", "vũ trụ", "chiến tranh thế giới", "mẹ cha đẻ",
    "người tạo ra", "đời sống", "tán gẫu", "công nghệ thông tin",
    "khoa học máy tính", "học sinh", "sinh viên", "giáo viên",
    "bác sĩ", "kỹ sư", "lập trình viên", "người dùng",
    // Đời sống
    "máy tính", "điện thoại", "mạng xã hội", "trí nhớ", "ký ức",
    "gia đình", "bạn bè", "người yêu", "công việc", "học tập",
    "thể thao", "âm nhạc", "phim ảnh", "sách báo", "du lịch",
    "ẩm thực", "sức khỏe", "tâm lý", "tài chính", "kinh tế",
    // Lĩnh vực
    "chính trị", "xã hội", "văn hóa", "lịch sử", "địa lý",
    "thiên văn", "vật lý", "hóa học", "sinh học", "toán học",
    "văn học", "nghệ thuật", "kiến trúc", "hội họa", "điện ảnh",
    "thời trang", "giao thông", "môi trường", "khí hậu", "thời tiết",
    "thiên tai", "dịch bệnh", "y tế", "giáo dục", "việc làm",
    "kinh doanh", "khởi nghiệp", "đầu tư", "tiết kiệm", "chi tiêu",
    "ngân hàng", "bảo hiểm", "thuế", "lương thưởng", "nghỉ phép",
    // Cụm chức năng
    "như thế nào", "bao nhiêu", "tại sao", "vì sao", "là gì",
    "ở đâu", "khi nào", "làm sao", "thế nào", "có phải",
    "bao lâu", "mấy giờ", "ngày nào", "tháng nào", "năm nào",
    // Đời thường
    "ăn sáng", "ăn trưa", "ăn tối", "ngủ trưa", "ngủ sớm",
    "dậy sớm", "tập thể dục", "đi bộ", "chạy bộ", "bơi lội",
    "đọc sách", "nghe nhạc", "xem phim", "chơi game", "lướt web",
    // Cụm mới cho 3.0
    "chiều nay", "chiều hôm nay", "chiều cao", "tối nay", "trưa nay",
    "mặt trời", "hệ mặt trời", "ngôi sao", "sống ngoài vũ trụ",
    "phi hành gia", "trạm không gian", "tiếng anh", "học tiếng anh",
    "ngủ trưa", "cà phê sữa đá", "trà sữa"
  ];

  // ==================== 9. XUẤT RA GLOBAL ====================
  window.BEAR_KNOWLEDGE = Object.freeze({
    // Ký ức lõi — không bao giờ được sửa/xoá
    CORE_MEMORY,

    // Mảng entries hoàn chỉnh: core trước, thường sau
    ENTRIES,

    // Tiện ích lọc
    STOPWORDS: Object.freeze(STOPWORDS),
    SYNONYMS: Object.freeze(SYNONYMS),

    // Hội thoại ngắn
    SMALL_TALK: Object.freeze(SMALL_TALK),

    // Từ điển cụm từ ghép
    PHRASE_DICT: Object.freeze(PHRASE_DICT),

    // Metadata nhỏ để engine biết phiên bản
    META: Object.freeze({
      version: "3.0.0",
      entryCount: ENTRIES.length,
      coreCount: CORE_ENTRIES.length
    })
  });
})();