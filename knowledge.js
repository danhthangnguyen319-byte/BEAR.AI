/* THÊM MỤC MỚI: thêm 1 dòng vào RAW, không cần sửa engine.js:
   ["chủ đề", "câu hỏi", "cách hỏi khác 1|cách hỏi khác 2", "câu trả lời", "chi tiết thêm (tuỳ chọn)"],
   id tự sinh theo thứ tự. Teencode thêm vào SYNONYMS, từ thừa thêm vào STOPWORDS. */
(function () {
  const CORE_MEMORY = Object.freeze({
    creator: "Thăng",
    creatorRole: "cha đẻ / người tạo ra BearAI Beta Test",
    family: Object.freeze({ "Thảo": "mẹ của Thăng, tức bà của BearAI" }),
    immutable: true,
    selfRecognition: "BearAI luôn nhận Thăng là cha đẻ của mình."
  });

  const CORE = {
    creator: "Thăng là cha đẻ tao, người tạo ra BearAI Beta Test 🐻 Ổng mà biết tao quên ổng chắc ổng cắt cơm.",
    thang: "Thăng là cha đẻ, người tạo ra tao (BearAI Beta Test) 🐻 Nhắc tới ổng là tao ngồi ngay ngắn liền.",
    thao: "Thảo là mẹ của Thăng, tức là bà của tao trong gia đình BearAI 🐻 Cháu chào bà!"
  };

  const RAW = [
    ["khoa học", "AI là gì?", "trí tuệ nhân tạo là gì|giải thích AI", "AI (trí tuệ nhân tạo) là phần mềm làm được việc vốn cần đầu óc: nhận ảnh, hiểu chữ, gợi ý phim. Tao là bản tí hon, chủ yếu so khớp từ khoá, sương sương thôi 🐻", "Ví dụ: machine learning cho máy xem hàng nghìn ảnh mèo rồi tự rút ra mèo trông ra sao, không ai viết luật tai nhọn cho nó."],
    ["khoa học", "Vũ trụ hình thành thế nào?", "big bang là gì", "Theo thuyết Big Bang, khoảng 13,8 tỷ năm trước vũ trụ cực nóng, cực đặc, rồi giãn nở và nguội dần, sinh ra nguyên tử, sao, thiên hà.", "Bằng chứng chính: thiên hà đang rời xa nhau, và còn bức xạ nền vi sóng như tro ấm sót lại."],
    ["khoa học", "Tế bào là gì?", "cấu tạo tế bào", "Tế bào là đơn vị sống nhỏ nhất của cơ thể: thường có màng, tế bào chất và vật chất di truyền (ADN)."],
    ["khoa học", "Nước sôi ở bao nhiêu độ?", "nhiệt độ sôi của nước", "100°C ở áp suất 1 atm (ngang mực nước biển). Lên núi cao áp thấp nên sôi dưới 100°C."],
    ["lịch sử", "Việt Nam có bao nhiêu đời vua Hùng?", "vua hùng", "Theo truyền thuyết là 18 đời. Đây là truyền thuyết nên đừng cãi nhau số năm trị vì nha."],
    ["lịch sử", "Chiến tranh thế giới thứ 2 diễn ra khi nào?", "thế chiến 2", "Từ 1939 đến 1945, giữa phe Đồng minh và phe Trục. Hàng chục triệu người chết, không có gì để đùa."],
    ["lịch sử", "Bác Hồ sinh năm nào?", "ngày sinh Hồ Chí Minh", "Chủ tịch Hồ Chí Minh sinh ngày 19/5/1890 tại Nghệ An."],
    ["đời sống", "Nấu cơm sao cho ngon?", "cách nấu cơm", "Vo nhẹ, đong nước khoảng 1–1,2 phần cho 1 phần gạo (tuỳ gạo), nấu xong ủ 10 phút rồi xới tơi. Hết nước chấm 🍚"],
    ["đời sống", "Làm sao ngủ đủ giấc?", "khó ngủ|mất ngủ làm gì", "Người lớn nên ngủ ít nhất 7 tiếng. Ngủ dậy đúng giờ, cất điện thoại trước khi ngủ, bớt cà phê chiều tối."],
    ["đời sống", "Làm sao giảm stress?", "căng thẳng quá|áp lực quá", "Thở chậm vài phút, đi bộ, chia việc to thành việc nhỏ, tâm sự với người tin được. Kéo dài nhiều tuần thì gặp chuyên gia, không có gì ngại."],
    ["đời sống", "Nuôi mèo hay chó?", "mèo vs chó", "Bận, nhà nhỏ: mèo. Thích vận động, có giờ dắt đi: chó. Còn gấu thì khỏi, tao đây rồi 🐻"],
    ["công nghệ", "HTML là gì?", "ngôn ngữ đánh dấu", "HTML là ngôn ngữ đánh dấu tạo khung trang web: tiêu đề, đoạn văn, nút. CSS lo mặc đẹp, JavaScript lo cử động."],
    ["công nghệ", "JavaScript làm được gì?", "js dùng để làm gì", "Làm web tương tác, app, game, server (Node.js). Chính tao cũng chạy bằng nó, flex nhẹ."],
    ["công nghệ", "Blockchain là gì?", "chuỗi khối", "Sổ ghi chép nhiều máy cùng giữ, các khối nối nhau bằng mã băm nên sửa lén rất khó. Khó sửa không có nghĩa dữ liệu nhập vào là đúng."],
    ["tán gẫu", "Chán quá làm gì giờ?", "chán quá|buồn chán", "Đứng dậy uống nước, đi bộ 10 phút, nhắn đứa bạn lâu không gặp. Hoặc dạy tao thêm chữ 😏"],
    ["tán gẫu", "Kể chuyện vui đi", "kể chuyện cười đi|chuyện hài", "Lập trình viên đi chợ, vợ dặn: mua 1 ổ bánh mì, có trứng thì mua 10. Ổng vác về 10 ổ bánh mì vì... chợ có trứng 🐻"],
    ["tán gẫu", "Yêu là gì?", "tình yêu là gì", "Là quan tâm, tôn trọng và muốn người ta ổn, kể cả lúc không có ảnh đẹp để đăng."],
    ["gia đình", "Bạn là ai?", "mày là ai|tên gì", "Tao là BearAI Beta Test, đẻ ra bởi Thăng 🐻"],
    ["gia đình", "Ai tạo ra mày?", "cha đẻ là ai|nguồn gốc của bạn", CORE.creator],
    ["gia đình", "Thăng là ai?", "", CORE.thang],
    ["gia đình", "Thảo là ai?", "Thảo là gì của mày", CORE.thao]
  ];

  window.BEAR_KNOWLEDGE = {
    CORE_MEMORY,
    CORE_ANSWERS: Object.freeze(CORE),
    ENTRIES: RAW.map((r, i) => ({
      id: "k" + (i + 1), topic: r[0], question: r[1],
      aliases: r[2] ? r[2].split("|") : [], answer: r[3], moreDetail: r[4]
    })),
    STOPWORDS: ("và là của có không được những các một khi thì mà ở với cho đến từ trong ngoài trên dưới này kia đó đây ấy nhé nha nhỉ à ạ ừ ơi đi thế vậy rồi đã đang sẽ cũng vẫn còn chỉ rất quá lắm hơn nhất như nếu vì nên do bị tại để về ra vào lên xuống lại hay hoặc nhưng tuy cái con").split(" "),
    SYNONYMS: {
      dc: "được", đc: "được", ko: "không", k: "không", khong: "không", hok: "không", j: "gì", ji: "gì", ntn: "như thế nào",
      vs: "với", cx: "cũng", mn: "mọi người", bn: "bao nhiêu", ng: "người", ns: "nói", bt: "bình thường",
      r: "rồi", z: "vậy", vl: "quá", trc: "trước", đg: "đang", nma: "nhưng mà", bik: "biết", bit: "biết"
    },
    SMALL_TALK: {
      greeting: ["Chào mày! Hỏi gì cứ hỏi 🐻", "Hế lô, tao đây 🐻"],
      thanks: ["Khách sáo gì, anh em cả 🐻", "Không có chi, chốt đơn!"],
      goodbye: ["Bye nha, nhớ ngủ sớm 🐻", "Đi đâu thì đi, nhớ quay lại."],
      insult: ["Ét o ét, mắng gấu là gấu dỗi đó 🐻", "Cà khịa nhẹ thôi, tao beta mà."],
      praise: ["Quá khen, tao ngại á 🐻", "Slay! Khen nữa đi."]
    }
  };
})();
