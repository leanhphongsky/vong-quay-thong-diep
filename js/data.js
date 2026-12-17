// ============================================================
// DATA: 66 Thông Điệp — Phân Loại Năng Lượng & Hành Động Ngày
// ============================================================

const CATEGORIES = {
  WISDOM:     { id: 'wisdom',     name: 'Trí Tuệ & Tĩnh Lặng',    shortLabel: 'Trí Tuệ',    iconName: 'wisdomLotus',     color: '#5B3E96', darkColor: '#C4B5FD' },
  LOVE:       { id: 'love',       name: 'Yêu Thương & Chữa Lành', shortLabel: 'Yêu Thương', iconName: 'loveRadiant',     color: '#B8432E', darkColor: '#FDA4AF' },
  DISCIPLINE: { id: 'discipline', name: 'Kỷ Luật & Hành Động',    shortLabel: 'Kỷ Luật',    iconName: 'disciplineFlame', color: '#92580A', darkColor: '#FCD34D' },
  FLOW:       { id: 'flow',       name: 'Thuận Dòng & Tái Sinh',  shortLabel: 'Thuận Dòng', iconName: 'flowWave',        color: '#146C4E', darkColor: '#6EE7B7' }
};

const MESSAGES = [
  {
    "id": 1,
    "name": "Kỷ Luật",
    "category": "discipline",
    "desc": "Kỷ luật là cầu nối giữa ước mơ và hiện thực. Mỗi hành động nhất quán hôm nay tạo nên con người bạn của ngày mai.",
    "action": "Hoàn thành trọn vẹn một việc quan trọng nhất ngay trước 11h trưa mà không trì hoãn."
  },
  {
    "id": 2,
    "name": "Kiên Nhẫn",
    "category": "wisdom",
    "desc": "Hạt giống tốt nhất cần thời gian để nảy mầm. Hãy tin tưởng vào nhịp điệu của cuộc sống.",
    "action": "Mỗi khi cảm thấy nôn nóng hôm nay, hãy thở sâu 3 nhịp và mỉm cười nhẹ nhàng."
  },
  {
    "id": 3,
    "name": "Tập Trung",
    "category": "discipline",
    "desc": "Khi bạn tập trung vào một điều, cả vũ trụ sẽ cùng bạn tạo ra nó. Hôm nay, chọn một điều quan trọng nhất.",
    "action": "Bật chế độ không làm phiền trong 45 phút để làm việc trong trạng thái dòng chảy."
  },
  {
    "id": 4,
    "name": "Tình Yêu Tỉnh Thức",
    "category": "love",
    "desc": "Yêu với sự tỉnh thức là biết trân trọng từng khoảnh khắc bên nhau, không phán xét — chỉ hiểu và đón nhận.",
    "action": "Gửi một lời khen ngợi hoặc lời cảm ơn chân thành đến người bạn trân quý."
  },
  {
    "id": 5,
    "name": "Sống Thật",
    "category": "wisdom",
    "desc": "Phiên bản thật của bạn luôn đẹp hơn bất kỳ vai diễn nào. Dũng cảm sống đúng với chính mình.",
    "action": "Dám nói lời từ chối với những điều không phù hợp với giá trị sống của bạn."
  },
  {
    "id": 6,
    "name": "Yêu Chính Mình",
    "category": "love",
    "desc": "Tình yêu với bản thân không phải là ích kỷ — đó là nền tảng để bạn yêu thương người khác trọn vẹn hơn.",
    "action": "Tự thưởng cho bản thân một món quà nhỏ hoặc món ăn bạn yêu thích mà không cảm thấy áy náy."
  },
  {
    "id": 7,
    "name": "Chấp Nhận Thử Thách",
    "category": "discipline",
    "desc": "Mỗi thử thách là một người thầy ẩn danh. Hỏi nó: 'Em muốn dạy mình điều gì?'",
    "action": "Nhìn một vấn đề đang gây phiền lòng dưới góc nhìn: 'Cơ hội phát triển ở đâu trong việc này?'"
  },
  {
    "id": 8,
    "name": "Hiện Thực Hóa Năng Lực",
    "category": "discipline",
    "desc": "Tiềm năng của bạn không phải là tương lai xa xôi — nó đang chờ được thắp sáng ngay hôm nay.",
    "action": "Bắt tay vào thực hiện bước đầu tiên của dự án bạn từng ấp ủ từ lâu."
  },
  {
    "id": 9,
    "name": "Vượt Qua Giới Hạn Cũ",
    "category": "discipline",
    "desc": "Giới hạn của ngày hôm qua là điểm khởi đầu của ngày hôm nay. Bước tiếp đi!",
    "action": "Làm một việc bạn từng ngại hoặc chưa từng thử làm trước đây."
  },
  {
    "id": 10,
    "name": "Tái Sinh",
    "category": "flow",
    "desc": "Mỗi buổi sáng thức dậy là một cơ hội để tái sinh. Phiên bản mới của bạn bắt đầu từ hơi thở này.",
    "action": "Gạt bỏ một nuối tiếc cũ và bắt đầu ngày mới như một trang giấy trắng tinh khôi."
  },
  {
    "id": 11,
    "name": "Bảo Vệ Năng Lượng",
    "category": "wisdom",
    "desc": "Năng lượng của bạn là tài nguyên quý giá nhất. Hôm nay, hãy có ý thức về nơi bạn đặt nó.",
    "action": "Hạn chế lướt mạng xã hội vô thức và tránh xa các cuộc tranh luận tiêu cực."
  },
  {
    "id": 12,
    "name": "Tối Giản Đời Sống",
    "category": "flow",
    "desc": "Khi bạn bớt đi những gì không cần thiết, không gian cho điều quan trọng sẽ tự nhiên rộng mở.",
    "action": "Dọn dẹp một góc bàn làm việc hoặc xóa bớt 5 ứng dụng/tài liệu không còn dùng."
  },
  {
    "id": 13,
    "name": "Chọn Lọc Mối Quan Hệ",
    "category": "wisdom",
    "desc": "Người bạn chọn ở cạnh sẽ định hình con người bạn trở thành. Hãy chọn những người nâng đỡ linh hồn bạn.",
    "action": "Chủ động kết nối và trò chuyện với người mang lại năng lượng tích cực cho bạn."
  },
  {
    "id": 14,
    "name": "Trân Quý Mọi Quan Hệ",
    "category": "love",
    "desc": "Mỗi mối quan hệ trong cuộc đời đều mang theo một bài học. Hãy trân quý tất cả, dù ngắn hay dài.",
    "action": "Nhắn tin hỏi thăm một người bạn cũ đã lâu chưa liên lạc."
  },
  {
    "id": 15,
    "name": "Phác Thảo Rõ Nét",
    "category": "discipline",
    "desc": "Rõ ràng là sức mạnh. Khi bạn biết mình đang làm gì và tại sao, mọi hành động đều có trọng lượng.",
    "action": "Viết ra sổ 3 mục tiêu rõ ràng nhất cho tuần này."
  },
  {
    "id": 16,
    "name": "Cống Hiến Bền Bỉ",
    "category": "discipline",
    "desc": "Giá trị bạn tạo ra qua thời gian, không phải qua một khoảnh khắc. Hãy cống hiến đều đặn, bền bỉ.",
    "action": "Làm một việc tốt nhỏ cho ai đó mà không cần họ phải biết hay cảm ơn."
  },
  {
    "id": 17,
    "name": "Tin Tưởng",
    "category": "wisdom",
    "desc": "Tin tưởng là hành động dũng cảm nhất. Tin vào bản thân, tin vào người khác, tin vào hành trình.",
    "action": "Hãy tự nói với mình trước gương: 'Tôi hoàn toàn tin tưởng vào con đường mình đang đi'."
  },
  {
    "id": 18,
    "name": "Tính Nữ / Tinh Tế",
    "category": "flow",
    "desc": "Sự tinh tế trong cách bạn sống, nói và hành động tạo nên vẻ đẹp không cần phô trương.",
    "action": "Ăn một bữa cơm thật chậm rãi, cảm nhận từng hương vị một cách trọn vẹn."
  },
  {
    "id": 19,
    "name": "Thực Sự Bắt Đầu",
    "category": "discipline",
    "desc": "Bắt đầu không hoàn hảo vẫn tốt hơn chờ đợi hoàn hảo mãi mãi. Hôm nay là ngày để bắt đầu.",
    "action": "Đặt bút viết dòng đầu tiên hoặc gọi cuộc gọi bạn đang chần chừ."
  },
  {
    "id": 20,
    "name": "Kiếm Sống Hay Tạo Lập Cuộc Sống",
    "category": "wisdom",
    "desc": "Bạn đang xây dựng một cuộc đời hay chỉ kiếm sống qua ngày? Câu hỏi này sẽ thay đổi mọi lựa chọn.",
    "action": "Viết ra 1 điều khiến bạn thực sự cảm thấy cuộc sống của mình có ý nghĩa và đáng sống."
  },
  {
    "id": 21,
    "name": "Từ Khóa Then Chốt",
    "category": "wisdom",
    "desc": "Những từ bạn hay dùng để mô tả cuộc sống sẽ định hình trải nghiệm. Hãy chọn từ của người chiến thắng.",
    "action": "Thay thế từ 'khó khăn' bằng 'thử thách thú vị' trong các cuộc trò chuyện hôm nay."
  },
  {
    "id": 22,
    "name": "Sống Chung Khác Biệt",
    "category": "love",
    "desc": "Sự khác biệt không phải là rào cản mà là tấm gương đa chiều để ta hiểu bản thân hơn.",
    "action": "Lắng nghe một quan điểm trái chiều mà không vội vàng phán xét hay tranh cãi."
  },
  {
    "id": 23,
    "name": "Nâng Cấp Bản Thân",
    "category": "discipline",
    "desc": "Nâng cấp không chỉ là học kỹ năng mới, mà còn là thay đổi cách tư duy trong thế giới đang thay đổi.",
    "action": "Đọc 10 trang sách phát triển bản thân hoặc nghe 1 tập podcast truyền cảm hứng."
  },
  {
    "id": 24,
    "name": "Trưởng Thành Cùng Nhau",
    "category": "love",
    "desc": "Những mối quan hệ tốt nhất là nơi cả hai cùng lớn lên, không ai bị bỏ lại phía sau.",
    "action": "Chia sẻ một điều bổ ích bạn vừa học được cho người bạn đồng hành của mình."
  },
  {
    "id": 25,
    "name": "Chánh Niệm Trong Đời Sống",
    "category": "wisdom",
    "desc": "Khi bạn hiện diện trọn vẹn trong từng khoảnh khắc, cuộc sống sẽ tự nhiên trở nên sâu sắc và ý nghĩa hơn.",
    "action": "Uống một ly nước ấm với 100% sự chú ý, cảm nhận dòng nước chảy vào cơ thể."
  },
  {
    "id": 26,
    "name": "Yêu Lành",
    "category": "love",
    "desc": "Tình yêu lành mạnh không giam cầm, không kiểm soát — nó nuôi dưỡng và trao cho nhau tự do phát triển.",
    "action": "Trao cho người thân một không gian riêng tư và sự tôn trọng tuyệt đối."
  },
  {
    "id": 27,
    "name": "Chủ Động Học Hỏi",
    "category": "discipline",
    "desc": "Người học chủ động sẽ luôn đi trước một bước. Hỏi 'tại sao' trước khi hỏi 'làm thế nào'.",
    "action": "Đặt câu hỏi tò mò về một chủ đề bạn chưa từng hiểu sâu."
  },
  {
    "id": 28,
    "name": "Đại Dương Cơ Hội",
    "category": "flow",
    "desc": "Cơ hội không thiếu, chỉ thiếu con mắt nhìn ra và dũng khí để nắm lấy.",
    "action": "Ghi nhận 3 cơ hội tiềm năng đang có mặt xung quanh bạn ngay lúc này."
  },
  {
    "id": 29,
    "name": "Buông Để Được Nhiều Hơn",
    "category": "flow",
    "desc": "Tay nắm chặt không thể nhận được điều mới. Buông bỏ là hành động can đảm để mở ra không gian mới.",
    "action": "Chủ động tha thứ cho một sơ suất nhỏ của ai đó hôm nay."
  },
  {
    "id": 30,
    "name": "Lời Đáp Êm Dịu",
    "category": "love",
    "desc": "Một lời nhẹ nhàng có thể xoa dịu cơn giận, giải quyết mâu thuẫn và chữa lành vết thương.",
    "action": "Dùng giọng điệu từ tốn, ấm áp trong mọi cuộc đối thoại ngày hôm nay."
  },
  {
    "id": 31,
    "name": "Liều Thuốc Cho Lo Âu",
    "category": "flow",
    "desc": "Lo âu cần sự hiện diện, không phải sự trốn chạy. Hãy ngồi với nó, hít thở, và nhẹ nhàng bước qua.",
    "action": "Khi thấy lo lắng, viết ra giấy điều tệ nhất có thể xảy ra và cách bạn đối diện với nó."
  },
  {
    "id": 32,
    "name": "Suy Ngẫm Về Tự Ơn",
    "category": "love",
    "desc": "Biết ơn không phải về những gì bạn có, mà về cách bạn nhìn những gì đang có.",
    "action": "Ghi lại 5 điều bạn cảm thấy biết ơn sâu sắc nhất trong ngày hôm nay."
  },
  {
    "id": 33,
    "name": "Vui Vẻ Đón Nhận",
    "category": "flow",
    "desc": "Cuộc sống luôn gửi đến những món quà — đôi khi trá hình thành thử thách. Hãy vui vẻ đón nhận tất cả.",
    "action": "Đón nhận mọi sự cố phát sinh với thái độ: 'Thật thú vị, xem mình xoay xở thế nào!'"
  },
  {
    "id": 34,
    "name": "Người Được Chọn",
    "category": "wisdom",
    "desc": "Bạn được sinh ra với một mục đích độc đáo. Hôm nay, hãy sống xứng đáng với sự lựa chọn đó.",
    "action": "Hành động bằng tất cả sự tự hào và phẩm giá tốt đẹp vốn có của bạn."
  },
  {
    "id": 35,
    "name": "Thuận Theo Dòng Chảy",
    "category": "flow",
    "desc": "Đôi khi sự khôn ngoan là biết khi nào nên buông và thuận theo dòng chảy của cuộc đời.",
    "action": "Ngừng chống cự những điều nằm ngoài tầm kiểm soát của bạn."
  },
  {
    "id": 36,
    "name": "Thay Đổi Thói Quen",
    "category": "discipline",
    "desc": "Mỗi thói quen tốt là một viên gạch xây nên ngôi nhà của cuộc sống bạn mơ ước.",
    "action": "Thay thế 15 phút lướt điện thoại buổi tối bằng việc đọc sách hoặc thiền."
  },
  {
    "id": 37,
    "name": "Giữ Mình Đứng",
    "category": "discipline",
    "desc": "Dù bão tố thế nào, hãy giữ vững bản sắc và giá trị cốt lõi của mình.",
    "action": "Nhắc nhở bản thân về nguyên tắc sống quan trọng nhất mà bạn không bao giờ đánh đổi."
  },
  {
    "id": 38,
    "name": "Lăng Kính Của Ta",
    "category": "wisdom",
    "desc": "Thực tế bạn trải nghiệm phụ thuộc vào lăng kính bạn nhìn. Hãy chọn một lăng kính tử tế hơn.",
    "action": "Tìm ra một điểm đáng khen ở một người mà bạn vốn không mấy thiện cảm."
  },
  {
    "id": 39,
    "name": "Người Có Tầm Ảnh Hưởng",
    "category": "love",
    "desc": "Tầm ảnh hưởng thực sự không đến từ quyền lực, mà từ cách bạn chạm vào cuộc sống người khác.",
    "action": "Truyền cảm hứng và động viên một người đang cảm thấy chán nản."
  },
  {
    "id": 40,
    "name": "Học Để Chuyển Hóa",
    "category": "wisdom",
    "desc": "Mỗi bài học thực sự đều thay đổi bạn từ bên trong. Học không chỉ để biết, mà để trở nên.",
    "action": "Áp dụng ngay một bài học hữu ích bạn vừa học được vào công việc thực tế."
  },
  {
    "id": 41,
    "name": "Tập Trung Sâu & Nghỉ Ngơi",
    "category": "discipline",
    "desc": "Hiệu suất cao đến từ sự cân bằng giữa tập trung sâu và nghỉ ngơi đích thực.",
    "action": "Dành 20 phút đi dạo ngoài trời hoặc nghỉ trưa để tái tạo năng lượng hoàn toàn."
  },
  {
    "id": 42,
    "name": "Hiếu Kính",
    "category": "love",
    "desc": "Lòng hiếu kính là nền tảng của nhân cách. Trân trọng những người đã nuôi dưỡng và dìu dắt bạn.",
    "action": "Gọi điện thoại thăm hỏi cha mẹ hoặc người thân trong gia đình."
  },
  {
    "id": 43,
    "name": "Cộng Sự Tốt",
    "category": "love",
    "desc": "Người cộng sự tốt nhân đôi sức mạnh của bạn. Hãy là người cộng sự mà bạn muốn có.",
    "action": "Hỗ trợ đồng nghiệp hoặc bạn bè một tay trong phần việc của họ."
  },
  {
    "id": 44,
    "name": "Hiện Diện Có Giá Trị",
    "category": "wisdom",
    "desc": "Sự hiện diện đầy đủ của bạn — không điện thoại, không phân tâm — là món quà quý nhất bạn trao cho người khác.",
    "action": "Cất điện thoại vào túi khi đang trò chuyện trực tiếp cùng người thân yêu."
  },
  {
    "id": 45,
    "name": "Lời Nguyện Cầu Giá Trị",
    "category": "wisdom",
    "desc": "Lời cầu nguyện chân thành nhất không xin cho mình, mà là lòng biết ơn và ý chí để tạo ra điều tốt đẹp.",
    "action": "Gửi một lời chúc bình an thầm lặng đến tất cả những người bạn gặp hôm nay."
  },
  {
    "id": 46,
    "name": "Yêu Mình Để Yêu Người",
    "category": "love",
    "desc": "Chỉ khi bạn thực sự yêu và chấp nhận bản thân, bạn mới có khả năng yêu người khác một cách trọn vẹn.",
    "action": "Nói lời tha thứ cho những lỗi lầm cũ của chính bản thân mình."
  },
  {
    "id": 47,
    "name": "Khiêm Nhường Khi Ở Ngôi Cao",
    "category": "wisdom",
    "desc": "Thành công thực sự đến với sự khiêm nhường. Người giỏi nhất biết rằng luôn còn rất nhiều điều để học.",
    "action": "Học hỏi một kinh nghiệm từ một người trẻ tuổi hoặc cấp dưới của mình."
  },
  {
    "id": 48,
    "name": "Định Hướng",
    "category": "discipline",
    "desc": "Có định hướng rõ ràng sẽ biến mọi hành động nhỏ thành bước tiến có ý nghĩa.",
    "action": "Xem lại bản đồ mục tiêu dài hạn và kiểm tra xem hôm nay bạn đã bước gần hơn chưa."
  },
  {
    "id": 49,
    "name": "Giải Phóng Khỏi Quá Khứ",
    "category": "flow",
    "desc": "Quá khứ là nơi để học, không phải nơi để sống. Hôm nay, hãy trao cho mình sự tha thứ và tự do.",
    "action": "Xé bỏ một mẩu giấy ghi lại điều đau buồn cũ như một nghi thức buông bỏ."
  },
  {
    "id": 50,
    "name": "Hy Vọng",
    "category": "flow",
    "desc": "Hy vọng không phải là sự ngây thơ — đó là sức mạnh giúp bạn tiếp tục khi mọi thứ khó khăn nhất.",
    "action": "Viết ra 3 điều tươi sáng mà bạn đang mong chờ trong tương lai gần."
  },
  {
    "id": 51,
    "name": "Khu Vực Giới Hạn Của Ta",
    "category": "wisdom",
    "desc": "Nhận ra giới hạn không phải là bại trận — đó là sự khôn ngoan để tập trung sức lực đúng chỗ.",
    "action": "Ủy thác hoặc buông bớt một phần việc vượt quá năng lực hiện tại của mình."
  },
  {
    "id": 52,
    "name": "Tin Để Thấy",
    "category": "wisdom",
    "desc": "Đôi khi bạn cần tin trước rồi mới thấy, không phải thấy rồi mới tin.",
    "action": "Hình dung rõ ràng trong tâm trí khoảnh khắc bạn hoàn thành ước mơ lớn."
  },
  {
    "id": 53,
    "name": "Thỏa Lòng",
    "category": "flow",
    "desc": "Sự thỏa lòng không có nghĩa là ngừng lớn — đó là biết trân trọng hành trình trong khi hướng tới đích.",
    "action": "Dừng lại 1 phút, nhìn xung quanh và tự nhủ: 'Mọi thứ ngay lúc này đã rất ổn rồi'."
  },
  {
    "id": 54,
    "name": "Khai Sáng",
    "category": "wisdom",
    "desc": "Khai sáng không phải là đích đến, mà là ánh sáng bạn mang theo trong mỗi bước đi.",
    "action": "Chia sẻ một góc nhìn tích cực với người đang bị bế tắc."
  },
  {
    "id": 55,
    "name": "Người Giúp Đỡ",
    "category": "love",
    "desc": "Khi bạn giúp đỡ người khác, bạn không chỉ thay đổi cuộc đời họ — bạn còn thay đổi chính mình.",
    "action": "Ủng hộ một người bán hàng rong hoặc giúp một người mang vác đồ nặng."
  },
  {
    "id": 56,
    "name": "Yêu Thương - Sức Mạnh Chuyển Hóa",
    "category": "love",
    "desc": "Tình yêu thương không làm bạn yếu đuối — đó là sức mạnh mạnh mẽ nhất có khả năng thay đổi mọi thứ.",
    "action": "Giải quyết một bất đồng bằng sự chân thành thay vì lý lẽ tranh cãi."
  },
  {
    "id": 57,
    "name": "Khám Phá",
    "category": "flow",
    "desc": "Mỗi ngày là một cuộc phiêu lưu. Hãy khám phá với ánh mắt của trẻ thơ và trí tuệ của người trưởng thành.",
    "action": "Đi một con đường mới về nhà hoặc thử một món uống mới lạ."
  },
  {
    "id": 58,
    "name": "Khích Lệ Bản Thân",
    "category": "love",
    "desc": "Hãy là người cổ vũ tốt nhất cho chính mình. Những lời bạn nói với bản thân quan trọng hơn bạn nghĩ.",
    "action": "Tự vỗ vai mình và nói: 'Bạn đã làm rất tốt ngày hôm nay!'."
  },
  {
    "id": 59,
    "name": "Bên Nhau Vì Phẩm Chất",
    "category": "love",
    "desc": "Những mối quan hệ bền vững nhất được xây dựng trên nền tảng của phẩm chất và giá trị chung.",
    "action": "Nói lời trân trọng một phẩm chất tốt đẹp của người bạn thân thiết."
  },
  {
    "id": 60,
    "name": "Uy Tín",
    "category": "discipline",
    "desc": "Uy tín được xây dựng từng ngày bằng sự nhất quán giữa lời nói và hành động.",
    "action": "Giữ đúng một lời hứa, dù là chi tiết nhỏ nhất đã hẹn với người khác."
  },
  {
    "id": 61,
    "name": "Yên Lòng",
    "category": "flow",
    "desc": "Sự bình yên thực sự không đến từ hoàn cảnh bên ngoài, mà từ sự chấp nhận và tin tưởng bên trong.",
    "action": "Hít một hơi thật sâu, thở ra từ từ và thả lỏng hoàn toàn đôi bờ vai."
  },
  {
    "id": 62,
    "name": "Sống Dịu Dàng Với Cuộc Đời",
    "category": "love",
    "desc": "Hãy dịu dàng với bản thân và với cuộc sống. Không có gì cần phải hoàn hảo ngay từ đầu.",
    "action": "Không tự trách bản thân nếu có việc gì đó chưa diễn ra như ý."
  },
  {
    "id": 63,
    "name": "Gửi Ý Niệm Trong Lành",
    "category": "wisdom",
    "desc": "Hôm nay, hãy để niềm vui nhỏ bé dẫn đường. Trong lành bắt đầu từ những khoảnh khắc bình dị nhất.",
    "action": "Tưới một chậu cây hoặc ngắm nhìn bầu trời buổi sáng trong 2 phút tĩnh lặng."
  },
  {
    "id": 64,
    "name": "Tôn Trọng Hành Trình Riêng",
    "category": "flow",
    "desc": "Mỗi người có hành trình riêng của mình. Đừng so sánh chương của bạn với chương của người khác.",
    "action": "Ngừng so sánh thành công của mình với người khác trên mạng xã hội."
  },
  {
    "id": 65,
    "name": "Sự Dồi Dào",
    "category": "flow",
    "desc": "Vũ trụ dồi dào hơn bạn tưởng. Hãy mở lòng để đón nhận sự phong phú đang chờ bạn.",
    "action": "Tặng đi một món đồ bạn không dùng nữa cho người thực sự cần nó."
  },
  {
    "id": 66,
    "name": "Giữ Trong Lòng Một Vùng Nước Lặng",
    "category": "wisdom",
    "desc": "Dù bên ngoài sóng gió thế nào, hãy giữ trong lòng một vùng yên tĩnh — đó là nơi bạn tìm lại chính mình.",
    "action": "Dành 5 phút trước khi ngủ ngồi trong tĩnh lặng, không thiết bị điện tử."
  }
];



// ============================================================
// HỆ THỐNG 7 CHỦ ĐỀ VÒNG QUAY THÔNG ĐIỆP SỐNG — TS. SUNNY ĐẶNG PHƯƠNG
// Mỗi chủ đề sử dụng bộ tranh thông điệp riêng tại images/topics/<topic-id>/
// Chủ đề nào chưa có tranh (messages: []) sẽ tự động ở trạng thái Tạm khóa.
// ============================================================

const TOPICS = {
  'su-nghiep': {
    id: 'su-nghiep',
    num: 1,
    name: 'Phát Triển Sự Nghiệp',
    shortName: 'Sự Nghiệp',
    colorName: 'Màu Đỏ',
    color: '#C81E1E',
    secondaryColor: '#DC2626',
    inkLight: '#B91C1C',
    inkDark: '#FCA5A5',
    softLight: 'rgba(200, 30, 30, 0.09)',
    softDark: 'rgba(248, 113, 113, 0.16)',
    lightBg: '#FEF2F2',
    accentGradient: 'linear-gradient(135deg, #C81E1E 0%, #991B1B 100%)',
    glowColor: 'rgba(200, 30, 30, 0.28)',
    icon: 'compass',
    tagline: 'Kỷ luật, bứt phá giới hạn và vững bước trên con đường sự nghiệp',
    description: 'Củng cố bản lĩnh lãnh đạo, quản trị thời gian, kiên định mục tiêu và kiến tạo giá trị bền vững trong công việc.',
    runes: ['✦', '❖', '☼', '▲', '★', '◈', '✧', '❂', '◇', '✺', '△', '∞'],
    segmentLabels: ['BỨT PHÁ', 'KỶ LUẬT', 'MỤC TIÊU', 'DẪN ĐẦU', 'BẢN LĨNH', 'TẬP TRUNG', 'HÀNH ĐỘNG', 'KIÊN ĐỊNH', 'ĐỘT PHÁ', 'CHIẾN LƯỢC', 'SÁNG TẠO', 'THÀNH TỰU'],
    imageDir: 'images/topics/su-nghiep',
    totalCards: 0,
    hasCustomImages: true,
    messages: []
  },
  'hon-nhan': {
    id: 'hon-nhan',
    num: 2,
    name: 'Hôn Nhân Gia Đình',
    shortName: 'Hôn Nhân',
    colorName: 'Màu Cam',
    color: '#C2410C',
    secondaryColor: '#EA580C',
    inkLight: '#B43B0A',
    inkDark: '#FDBA74',
    softLight: 'rgba(194, 65, 12, 0.09)',
    softDark: 'rgba(251, 146, 60, 0.16)',
    lightBg: '#FFF7ED',
    accentGradient: 'linear-gradient(135deg, #C2410C 0%, #9A3412 100%)',
    glowColor: 'rgba(194, 65, 12, 0.28)',
    icon: 'heart',
    tagline: 'Gắn kết yêu thương, thấu hiểu và cùng nhau vun đắp tổ ấm',
    description: 'Chỉ dẫn tâm lý giúp các cặp đôi hóa giải bất đồng, học cách lắng nghe bao dung và giữ lửa hạnh phúc gia đình.',
    runes: ['☼', '✦', '❖', '☽', '★', '✧', '❂', '◇', '✺', '◈', '○', '∞'],
    segmentLabels: ['GẮN KẾT', 'THẤU HIỂU', 'LẮNG NGHE', 'ẤM ÁP', 'BAO DUNG', 'BÌNH YÊN', 'CHÂN THÀNH', 'ĐỒNG HÀNH', 'CHIA SẺ', 'TÔN TRỌNG', 'HÒA HỢP', 'TỔ ẤM'],
    imageDir: 'images/topics/hon-nhan',
    totalCards: 0,
    hasCustomImages: true,
    messages: []
  },
  'nuoi-day-con': {
    id: 'nuoi-day-con',
    num: 3,
    name: 'Nuôi Dạy Con Cái',
    shortName: 'Nuôi Dạy Con',
    colorName: 'Màu Xanh Lá',
    color: '#15803D',
    secondaryColor: '#16A34A',
    inkLight: '#15803D',
    inkDark: '#86EFAC',
    softLight: 'rgba(21, 128, 61, 0.09)',
    softDark: 'rgba(74, 222, 128, 0.16)',
    lightBg: '#F0FDF4',
    accentGradient: 'linear-gradient(135deg, #15803D 0%, #166534 100%)',
    glowColor: 'rgba(21, 128, 61, 0.28)',
    icon: 'sparkles',
    tagline: 'Khai phóng tiềm năng, kiên nhẫn làm gương và đồng hành cùng con',
    description: 'Thấu cảm tâm lý trẻ em từ TS. Sunny Đặng Phương, giúp cha mẹ nuôi dạy con bằng sự bình tĩnh, yêu thương và trí tuệ.',
    runes: ['✦', '✧', '☼', '❖', '★', '❂', '◇', '✺', '☽', '◈', '○', '∞'],
    segmentLabels: ['KIÊN NHẪN', 'LÀM GƯƠNG', 'YÊU THƯƠNG', 'KHÍCH LỆ', 'THẤU CẢM', 'LẮNG NGHE', 'ĐỒNG HÀNH', 'TỰ LẬP', 'TIN TƯỞNG', 'VUN BỒI', 'TRÍ TUỆ', 'CHỞ CHE'],
    imageDir: 'images/topics/nuoi-day-con',
    totalCards: 0,
    hasCustomImages: true,
    messages: []
  },
  'tri-tam-khai-sang': {
    id: 'tri-tam-khai-sang',
    num: 4,
    name: 'Trí Tâm Khai Sáng',
    shortName: 'Khai Sáng',
    colorName: 'Màu Lam Ngọc',
    color: '#0F766E',
    secondaryColor: '#0D9488',
    inkLight: '#0F766E',
    inkDark: '#5EEAD4',
    softLight: 'rgba(15, 118, 110, 0.09)',
    softDark: 'rgba(45, 212, 191, 0.16)',
    lightBg: '#F0FDFA',
    accentGradient: 'linear-gradient(135deg, #0F766E 0%, #115E59 100%)',
    glowColor: 'rgba(15, 118, 110, 0.28)',
    icon: 'astrolabe',
    tagline: '66 tranh thông điệp đánh thức trí tuệ và sự bình an nội tại',
    description: 'Bộ sưu tập 66 tác phẩm thông điệp sống của TS. Sunny Đặng Phương với tranh minh họa gốc, soi sáng nhận thức mỗi ngày.',
    runes: ['✦', '✧', '★', '❂', '✺', '❖', '◈', '◇', '△', '☼', '☽', '∞'],
    segmentLabels: ['BÌNH AN', 'TRÍ TUỆ', 'HY VỌNG', 'CHỮA LÀNH', 'DỒI DÀO', 'TÌNH YÊU', 'KỶ LUẬT', 'BỀN BỈ', 'KHAI SÁNG', 'CHÁNH NIỆM', 'THONG DONG', 'PHÚC LẠC'],
    imageDir: 'images/topics/tri-tam-khai-sang',
    totalCards: MESSAGES.length,
    hasCustomImages: true,
    messages: MESSAGES
  },
  'suc-khoe-tinh-than': {
    id: 'suc-khoe-tinh-than',
    num: 5,
    name: 'Sức Khỏe Tinh Thần',
    shortName: 'Tinh Thần',
    colorName: 'Màu Chàm',
    color: '#4338CA',
    secondaryColor: '#4F46E5',
    inkLight: '#4338CA',
    inkDark: '#A5B4FC',
    softLight: 'rgba(67, 56, 202, 0.09)',
    softDark: 'rgba(129, 140, 248, 0.18)',
    lightBg: '#EEF2FF',
    accentGradient: 'linear-gradient(135deg, #4338CA 0%, #3730A3 100%)',
    glowColor: 'rgba(67, 56, 202, 0.28)',
    icon: 'feather',
    tagline: 'Giải tỏa âu lo, chữa lành tổn thương và khôi phục cân bằng tâm trí',
    description: 'Điểm tựa dưỡng tâm cho những ngày căng thẳng mỏi mệt, nâng đỡ nội lực để bạn nhẹ nhàng bước tiếp.',
    runes: ['☽', '✦', '✧', '○', '❖', '★', '❂', '◇', '✺', '◈', '☼', '∞'],
    segmentLabels: ['CHỮA LÀNH', 'AN YÊN', 'BUÔNG THƯ', 'TỰ TẠI', 'THỞ SÂU', 'BÌNH TÂM', 'CÂN BẰNG', 'NỘI LỰC', 'DỊU DÀNG', 'PHỤC HỒI', 'THANH LỌC', 'VẸN NGUYÊN'],
    imageDir: 'images/topics/suc-khoe-tinh-than',
    totalCards: 0,
    hasCustomImages: true,
    messages: []
  },
  'tam-linh': {
    id: 'tam-linh',
    num: 6,
    name: 'Phát Triển Tâm Linh',
    shortName: 'Tâm Linh',
    colorName: 'Màu Gold',
    color: '#A16207',
    secondaryColor: '#CA8A04',
    inkLight: '#92400E',
    inkDark: '#FDE047',
    softLight: 'rgba(161, 98, 7, 0.10)',
    softDark: 'rgba(250, 204, 21, 0.16)',
    lightBg: '#FFFBEB',
    accentGradient: 'linear-gradient(135deg, #A16207 0%, #854D0E 100%)',
    glowColor: 'rgba(161, 98, 7, 0.28)',
    icon: 'crown',
    tagline: 'Tỉnh thức sâu sắc, nuôi dưỡng lòng biết ơn và sống thuận dòng',
    description: 'Mở rộng chiều sâu tâm thức, cảm nhận sự gắn kết hài hòa giữa đời sống nội tâm, con người và vạn vật.',
    runes: ['☼', '✦', '❂', '✺', '❖', '★', '✧', '◈', '◇', '☽', '○', '∞'],
    segmentLabels: ['THUẬN DÒNG', 'THỨC TỈNH', 'TỰ TẠI', 'BIẾT ƠN', 'BAO DUNG', 'TỈNH THỨC', 'TỪ BI', 'THANH TỊNH', 'NHÂN DUYÊN', 'ÁNH SÁNG', 'THẤU SUỐT', 'VIÊN MÃN'],
    imageDir: 'images/topics/tam-linh',
    totalCards: 0,
    hasCustomImages: true,
    messages: []
  },
  'tien-hon-nhan': {
    id: 'tien-hon-nhan',
    num: 7,
    name: 'Yêu - Tiền Hôn Nhân',
    shortName: 'Tiền Hôn Nhân',
    colorName: 'Màu Tím',
    color: '#7E22CE',
    secondaryColor: '#9333EA',
    inkLight: '#7E22CE',
    inkDark: '#D8B4FE',
    softLight: 'rgba(126, 34, 206, 0.09)',
    softDark: 'rgba(192, 132, 252, 0.17)',
    lightBg: '#FAF5FF',
    accentGradient: 'linear-gradient(135deg, #7E22CE 0%, #6B21A8 100%)',
    glowColor: 'rgba(126, 34, 206, 0.28)',
    icon: 'heart',
    tagline: 'Tình yêu tỉnh thức, đồng điệu giá trị sống và hành trang trước hôn nhân',
    description: 'Kim chỉ nam trước ngưỡng cửa hôn nhân: nhận diện người đồng hành, chuẩn bị tâm lý, tài chính và nền tảng gắn bó lâu dài.',
    runes: ['❖', '✦', '✧', '☽', '★', '❂', '◇', '✺', '◈', '☼', '○', '∞'],
    segmentLabels: ['TỈNH THỨC', 'HÒA HỢP', 'ĐỒNG ĐIỆU', 'CAM KẾT', 'CHÂN THÀNH', 'NGUYÊN BẢN', 'TRÂN QUÝ', 'THẤU SUỐT', 'SẴN SÀNG', 'CHIA SẺ', 'TIN CẬY', 'HẠNH PHÚC'],
    imageDir: 'images/topics/tien-hon-nhan',
    totalCards: 0,
    hasCustomImages: true,
    messages: []
  }
};

const TOPIC_LIST = [
  TOPICS['su-nghiep'],
  TOPICS['hon-nhan'],
  TOPICS['nuoi-day-con'],
  TOPICS['tri-tam-khai-sang'],
  TOPICS['suc-khoe-tinh-than'],
  TOPICS['tam-linh'],
  TOPICS['tien-hon-nhan']
];

function inferTopicIdFromMessageId(msgId) {
  const n = Number(msgId);
  if (n >= 101 && n < 200) return 'su-nghiep';
  if (n >= 201 && n < 300) return 'hon-nhan';
  if (n >= 301 && n < 400) return 'nuoi-day-con';
  if (n >= 501 && n < 600) return 'suc-khoe-tinh-than';
  if (n >= 601 && n < 700) return 'tam-linh';
  if (n >= 701 && n < 800) return 'tien-hon-nhan';
  return 'tri-tam-khai-sang';
}

// Topic & Artwork Helpers
function getAllTopics() {
  return TOPIC_LIST;
}

function getTopic(idOrNum) {
  if (!idOrNum) return TOPICS['tri-tam-khai-sang'];
  const s = String(idOrNum).toLowerCase().trim();
  if (TOPICS[s]) return TOPICS[s];
  // Kiểm tra 'tien-hon-nhan' TRƯỚC 'hon-nhan' để tránh bắt nhầm chuỗi con
  if (s === '7' || s.includes('tien-hon-nhan') || s.includes('tien_hon_nhan') || s.includes('yeu')) return TOPICS['tien-hon-nhan'];
  if (s === '1' || s.includes('su-nghiep') || s.includes('nghiep')) return TOPICS['su-nghiep'];
  if (s === '2' || s.includes('hon-nhan') || s.includes('gia-dinh')) return TOPICS['hon-nhan'];
  if (s === '3' || s.includes('nuoi-day') || s.includes('con-cai')) return TOPICS['nuoi-day-con'];
  if (s === '4' || s.includes('khai-sang') || s.includes('tri-tam')) return TOPICS['tri-tam-khai-sang'];
  if (s === '5' || s.includes('suc-khoe') || s.includes('tinh-than')) return TOPICS['suc-khoe-tinh-than'];
  if (s === '6' || s.includes('tam-linh')) return TOPICS['tam-linh'];
  return TOPICS['tri-tam-khai-sang'];
}

function isTopicLocked(topicOrId) {
  const topic = (typeof topicOrId === 'object' && topicOrId) ? topicOrId : getTopic(topicOrId);
  if (!topic) return true;
  if (topic.forceLocked === true) return true;
  return !Array.isArray(topic.messages) || topic.messages.length === 0;
}

function getFirstUnlockedTopic() {
  return TOPIC_LIST.find(t => !isTopicLocked(t)) || TOPICS['tri-tam-khai-sang'];
}

function getTotalMessagesCount() {
  return TOPIC_LIST.reduce((sum, t) => sum + (Array.isArray(t.messages) ? t.messages.length : 0), 0);
}

function getTopicImageFileName(message) {
  if (!message) return '01.webp';
  if (message.image) return String(message.image);
  const rawIndex = Number(message.fileIndex || message.localId || (message.id > 100 ? (message.id % 100) : message.id) || 1);
  return `${String(rawIndex).padStart(2, '0')}.webp`;
}

function getTopicCardUrl(message, topicOrId) {
  const topic = (typeof topicOrId === 'object' && topicOrId) ? topicOrId : getTopic(topicOrId);
  const dir = topic?.imageDir || `images/topics/${topic?.id || 'tri-tam-khai-sang'}`;
  return `${dir}/cards/${getTopicImageFileName(message)}`;
}

function getTopicThumbUrl(message, topicOrId) {
  const topic = (typeof topicOrId === 'object' && topicOrId) ? topicOrId : getTopic(topicOrId);
  const dir = topic?.imageDir || `images/topics/${topic?.id || 'tri-tam-khai-sang'}`;
  return `${dir}/thumbs/${getTopicImageFileName(message)}`;
}

function getCurrentTopic() {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const topicParam = params.get('topic');
    if (topicParam) {
      const topic = getTopic(topicParam);
      if (topic) {
        if (!isTopicLocked(topic)) {
          try { localStorage.setItem('vqtd_selected_topic', topic.id); } catch (_) {}
        }
        return topic;
      }
    }
    try {
      const saved = localStorage.getItem('vqtd_selected_topic');
      if (saved) {
        const savedTopic = getTopic(saved);
        if (savedTopic && !isTopicLocked(savedTopic)) return savedTopic;
      }
    } catch (_) {}
  }
  return getFirstUnlockedTopic();
}

function setCurrentTopic(topicId) {
  const topic = getTopic(topicId);
  if (typeof window !== 'undefined' && topic && !isTopicLocked(topic)) {
    try { localStorage.setItem('vqtd_selected_topic', topic.id); } catch (_) {}
  }
  return topic;
}

function getMessagesForTopic(topicId) {
  const topic = getTopic(topicId);
  return (topic && Array.isArray(topic.messages)) ? topic.messages : [];
}

// Helpers Override
function getMessageById(id, topicId) {
  const numId = Number(id);
  if (topicId) {
    const topic = getTopic(topicId);
    if (topic && Array.isArray(topic.messages)) {
      const found = topic.messages.find(m => m.id === numId);
      if (found) return found;
    }
  }
  const currentTopic = getCurrentTopic();
  if (currentTopic && Array.isArray(currentTopic.messages)) {
    const inCurrent = currentTopic.messages.find(m => m.id === numId);
    if (inCurrent) return inCurrent;
  }

  for (const t of TOPIC_LIST) {
    const found = Array.isArray(t.messages) ? t.messages.find(m => m.id === numId) : null;
    if (found) return found;
  }
  return MESSAGES.find(m => m.id === numId) || null;
}

function getMessagesByCategory(catId, topicId) {
  const list = topicId ? getMessagesForTopic(topicId) : getCurrentTopic().messages;
  if (!catId || catId === 'all') return list;
  return list.filter(m => m.category === catId);
}

function getRandomMessage(topicId) {
  const list = topicId ? getMessagesForTopic(topicId) : getCurrentTopic().messages;
  if (!list || list.length === 0) return null;
  const idx = Math.floor(Math.random() * list.length);
  return list[idx];
}
