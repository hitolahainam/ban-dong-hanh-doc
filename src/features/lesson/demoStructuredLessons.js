export const DEMO_STRUCTURED_LESSONS = [
  // ================= TIẾNG VIỆT 1: ĐỌC CHÚ ỐC SÊN BAY =================
  {
    id: 'demo-tv-oc-sen-bay',
    title: 'Đọc: Phim hoạt hình "Chú ốc sên bay"',
    subject: 'vietnamese',
    grade: 'Lớp 5',
    durationMinutes: 35,
    format: 'structured_lesson',
    isSample: true,
    objectives: [
      'Đọc đúng, rõ ràng tờ quảng cáo phim hoạt hình Chú ốc sên bay.',
      'Nhận biết thông tin chính, kĩ xảo 3D và cách trình bày tờ quảng cáo.',
      'Biết chọn xem phim lành mạnh, phù hợp với lứa tuổi.',
    ],
    keyTakeaway:
      'Tờ quảng cáo phim giúp người xem nắm nhanh tên phim, nội dung hấp dẫn, kĩ xảo và lịch chiếu. Em hãy luôn chọn xem những bộ phim lành mạnh, bổ ích nhé!',
    steps: [
      {
        id: 'tv1_s1',
        kind: 'warmup',
        title: 'Khởi động: Bộ phim hoạt hình em thích',
        durationMinutes: 5,
        studentInstruction:
          'Chào em! Trước khi đọc bài hôm nay, em hãy nhớ lại một bộ phim hoạt hình vui nhộn mà em từng xem và thử trả lời câu hỏi nhỏ dưới đây nhé.',
        contentLines: [
          'Mỗi bộ phim hoạt hình mới ra mắt thường có một tờ quảng cáo thật bắt mắt để giới thiệu với khán giả.',
        ],
        tasks: [
          {
            id: 'tv1_t1',
            prompt: 'Theo em, tờ quảng cáo phim hoạt hình thường có điểm gì nổi bật nhất?',
            taskType: 'choice',
            visualHint: 'Nghĩ về những tấm áp-phích phim ở rạp chiếu phim em hay thấy.',
            options: [
              'Chỉ toàn chữ đen trắng nhỏ xíu',
              'Có màu sắc nổi bật, tên phim to rõ và hình nhân vật bắt mắt',
              'Không ghi tên phim để người xem tự đoán',
            ],
            correctAnswer: 'Có màu sắc nổi bật, tên phim to rõ và hình nhân vật bắt mắt',
            gentleHint: 'Em thử nghĩ xem điều gì khiến mình chú ý ngay khi nhìn thấy một tấm áp-phích phim nhé!',
            explanation: 'Đúng rồi! Màu sắc nổi bật, chữ to và hình nhân vật giúp thu hút khán giả ngay lập tức.',
          },
        ],
      },
      {
        id: 'tv1_s2',
        kind: 'discovery',
        title: 'Khám phá: Đọc từng đoạn văn bản quảng cáo',
        durationMinutes: 15,
        studentInstruction:
          'Em hãy bấm biểu tượng cái loa bên phải từng dòng để nghe đọc mẫu, sau đó tự đọc chậm rãi theo nhịp gạch chéo (/) nhé.',
        contentLines: [
          'Đoạn 1: Hãng phim hoạt hình Việt Nam / trân trọng giới thiệu bộ phim hoạt hình đặc sắc: / "Chú ốc sên bay".',
          'Đoạn 2: Một chú ốc sên / có khát vọng bay đi khắp nơi để khám phá thế giới. Chú được một nhà khoa học gắn cho đôi cánh để vút bay như tia chớp.',
          'Đoạn 3: Mỗi tập phim / (với độ dài 10 phút) / kể một câu chuyện nhỏ trong hành trình bay lượn, / trưởng thành / và đạt được ước mơ của ốc sên.',
          'Đoạn 4: Phim sử dụng kĩ xảo hoạt hình hiện đại, công nghệ 3D chân thực, bắt mắt, sống động. Khởi chiếu với giá vé đặc biệt ưu đãi.',
        ],
        glossary: [
          { word: '3D', meaning: 'Công nghệ hình ảnh nổi ba chiều, nhìn chân thực như thật.' },
          { word: 'Quảng bá', meaning: 'Giới thiệu rộng rãi để thật nhiều người biết đến.' },
          { word: 'Khởi chiếu', meaning: 'Bắt đầu chiếu bộ phim lần đầu tiên tại rạp.' },
          { word: 'Khán giả', meaning: 'Những người đi xem phim hoặc xem biểu diễn.' },
          { word: 'Đặc sắc', meaning: 'Rất hay, nổi bật và có nét riêng thú vị.' },
        ],
        tasks: [],
      },
      {
        id: 'tv1_s3',
        kind: 'practice',
        title: 'Luyện tập: Trả lời câu hỏi đọc hiểu',
        durationMinutes: 10,
        studentInstruction:
          'Em đã đọc rất chăm chỉ! Giờ mình cùng kiểm tra xem em nhớ được những thông tin nào từ tờ quảng cáo nhé.',
        contentLines: [],
        tasks: [
          {
            id: 'tv1_t2',
            prompt: 'Nhân vật chính trong bộ phim "Chú ốc sên bay" có ước mơ gì?',
            taskType: 'choice',
            visualHint: 'Xem lại Đoạn 2: Chú ốc sên có khát vọng gì?',
            options: [
              'Muốn bơi thật nhanh dưới biển sâu',
              'Có khát vọng bay đi khắp nơi để khám phá thế giới',
              'Muốn trở thành đầu bếp tài ba',
            ],
            correctAnswer: 'Có khát vọng bay đi khắp nơi để khám phá thế giới',
            gentleHint: 'Em hãy nghe lại Đoạn 2 xem chú ốc sên được gắn đôi cánh để làm gì nhé!',
            explanation: 'Chính xác! Chú ốc sên ước mơ bay đi khắp nơi để khám phá thế giới.',
          },
          {
            id: 'tv1_t3',
            prompt: 'Bộ phim sử dụng kĩ xảo và công nghệ gì để hình ảnh sống động?',
            taskType: 'choice',
            visualHint: 'Xem lại Đoạn 4 ở chặng trước.',
            options: [
              'Công nghệ 3D và kĩ xảo hoạt hình hiện đại',
              'Phim câm đen trắng cổ điển',
              'Tranh vẽ bằng bút chì không có màu',
            ],
            correctAnswer: 'Công nghệ 3D và kĩ xảo hoạt hình hiện đại',
            gentleHint: 'Em để ý từ viết tắt gồm 1 chữ số và 1 chữ cái trong Đoạn 4 nhé!',
            explanation: 'Tuyệt vời! Phim dùng công nghệ 3D giúp hình ảnh chân thực, bắt mắt.',
          },
        ],
      },
      {
        id: 'tv1_s4',
        kind: 'application',
        title: 'Vận dụng: Chọn phim lành mạnh',
        durationMinutes: 5,
        studentInstruction:
          'Trẻ em có quyền được xem những bộ phim hay, an toàn và có giá trị giáo dục. Em hãy chọn cách xem phim đúng nhất nhé.',
        contentLines: [],
        tasks: [
          {
            id: 'tv1_t4',
            prompt: 'Khi chọn phim hoạt hình để xem, em nên ưu tiên điều nào sau đây?',
            taskType: 'choice',
            visualHint: 'Nghĩ về nội dung an toàn và phù hợp với lứa tuổi học sinh tiểu học.',
            options: [
              'Chọn phim có nội dung lành mạnh, vui tươi, phù hợp lứa tuổi',
              'Xem bất kì phim nào kể cả phim có cảnh bạo lực',
              'Xem phim liên tục cả ngày không nghỉ ngơi',
            ],
            correctAnswer: 'Chọn phim có nội dung lành mạnh, vui tươi, phù hợp lứa tuổi',
            gentleHint: 'Một bộ phim tốt sẽ giúp em vui vẻ và học thêm điều hay đấy!',
            explanation: 'Rất đúng! Em hãy luôn chọn nội dung lành mạnh và tôn trọng sở thích của bạn bè nhé.',
          },
        ],
      },
    ],
  },

  // ================= TIẾNG VIỆT 2: LUYỆN TỪ VÀ CÂU - KẾT TỪ =================
  {
    id: 'demo-tv-ket-tu',
    title: 'Luyện từ và câu: Kết từ',
    subject: 'vietnamese',
    grade: 'Lớp 5',
    durationMinutes: 35,
    format: 'structured_lesson',
    isSample: true,
    objectives: [
      'Nhận biết được kết từ dùng để nối các từ ngữ hoặc các vế câu.',
      'Nhận biết cặp kết từ và hiểu quan hệ ý nghĩa của chúng.',
      'Chọn được kết từ phù hợp để hoàn thành câu văn.',
    ],
    keyTakeaway:
      'Kết từ dùng để nối các từ ngữ hoặc các vế câu, giúp câu văn rõ quan hệ nghĩa hơn (như: và, của, vì... nên, mặc dù... nhưng, nếu... thì).',
    steps: [
      {
        id: 'tv2_s1',
        kind: 'warmup',
        title: 'Khởi động: Làm quen với Kết từ',
        durationMinutes: 5,
        studentInstruction:
          'Trong tiếng Việt, em đã học danh từ, động từ, tính từ. Hôm nay mình sẽ làm quen với "Kết từ" — những chiếc cầu nhỏ giúp nối các từ và vế câu lại với nhau.',
        contentLines: [
          'Ví dụ: Bức tranh sơn dầu do họa sĩ Trần Văn Cẩn sáng tác vào năm 1943.',
          'Các từ "do", "vào", "và", "trong", "của" đều là kết từ dùng để nối các từ ngữ trong câu.',
        ],
        glossary: [
          { word: 'Kết từ', meaning: 'Từ dùng để nối các từ ngữ hoặc các vế câu với nhau (ví dụ: và, của, do, vì, nhưng).' },
          { word: 'Cặp kết từ', meaning: 'Hai kết từ đi đôi với nhau để nối 2 vế câu (ví dụ: vì... nên, nếu... thì).' },
        ],
        tasks: [],
      },
      {
        id: 'tv2_s2',
        kind: 'discovery',
        title: 'Khám phá: Nhận biết cặp kết từ',
        durationMinutes: 10,
        studentInstruction:
          'Kết từ không chỉ đứng một mình mà còn hay đi thành từng cặp để nối hai vế câu. Em hãy xem bảng cặp kết từ quen thuộc dưới đây nhé.',
        contentLines: [
          '1. Vì ... nên ... -> Biểu thị quan hệ Nguyên nhân – Kết quả.',
          '2. Mặc dù ... nhưng ... -> Biểu thị quan hệ Đối lập (tương phản).',
          '3. Không những ... mà còn ... -> Biểu thị quan hệ Tăng tiến.',
          '4. Nếu ... thì ... -> Biểu thị quan hệ Điều kiện – Kết quả.',
        ],
        tasks: [
          {
            id: 'tv2_t1',
            prompt: 'Cặp kết từ "vì ... nên ..." biểu thị quan hệ ý nghĩa nào?',
            taskType: 'choice',
            visualHint: 'Xem lại dòng số 1 ở phía trên nhé!',
            options: [
              'Quan hệ nguyên nhân – kết quả',
              'Quan hệ đối lập',
              'Quan hệ tăng tiến',
            ],
            correctAnswer: 'Quan hệ nguyên nhân – kết quả',
            gentleHint: 'Em nhìn lại dòng số 1: "Vì trời mưa nên đường trơn" là quan hệ gì nhỉ?',
            explanation: 'Chính xác! Cặp "vì... nên" nối nguyên nhân với kết quả.',
          },
        ],
      },
      {
        id: 'tv2_s3',
        kind: 'practice',
        title: 'Luyện tập: Tìm kết từ thay cho bông hoa',
        durationMinutes: 15,
        studentInstruction:
          'Em hãy đọc kỹ từng câu dưới đây và chọn kết từ phù hợp nhất để điền vào chỗ có bông hoa (✿) nhé.',
        contentLines: [],
        tasks: [
          {
            id: 'tv2_t2',
            prompt: 'Điền kết từ vào câu: "Cậu thích xem phim hài ✿ phim hành động?"',
            taskType: 'choice',
            visualHint: 'Đây là câu hỏi lựa chọn 1 trong 2 loại phim.',
            options: ['hay', 'vì', 'nên'],
            correctAnswer: 'hay',
            gentleHint: 'Khi hỏi bạn chọn cái này hoặc cái kia, mình dùng từ nối nào nhỉ?',
            explanation: 'Đúng rồi! "Cậu thích xem phim hài hay phim hành động?"',
          },
          {
            id: 'tv2_t3',
            prompt: 'Điền kết từ vào câu: "Tranh Đông Hồ giản dị ✿ tinh tế."',
            taskType: 'choice',
            visualHint: 'Hai đặc điểm "giản dị" và "tinh tế" bổ sung đối lập nhẹ cho nhau.',
            options: ['mà', 'nếu', 'do'],
            correctAnswer: 'mà',
            gentleHint: 'Em thử ghép từng từ vào đọc thành tiếng xem câu nào xuôi tai nhất nhé!',
            explanation: 'Rất tốt! "Tranh Đông Hồ giản dị mà tinh tế."',
          },
          {
            id: 'tv2_t4',
            prompt: 'Điền cặp kết từ: "✿ bạn muốn chơi pi-a-nô thành thạo ✿ bạn phải kiên trì."',
            taskType: 'choice',
            visualHint: 'Vế đầu nêu điều kiện, vế sau nêu kết quả cần làm.',
            options: ['Nếu ... thì', 'Mặc dù ... nhưng', 'Vì ... nên'],
            correctAnswer: 'Nếu ... thì',
            gentleHint: 'Khi đặt ra một điều kiện "muốn chơi thành thạo", ta bắt đầu bằng từ "Nếu...".',
            explanation: 'Xuất sắc! "Nếu bạn muốn chơi pi-a-nô thành thạo thì bạn phải kiên trì."',
          },
        ],
      },
      {
        id: 'tv2_s4',
        kind: 'application',
        title: 'Vận dụng: Chọn câu hay có kết từ',
        durationMinutes: 5,
        studentInstruction:
          'Cùng chốt lại bài học bằng một câu văn có kết từ nói về bộ phim hoạt hình em yêu thích nhé!',
        contentLines: [
          'Mẫu hay: Em thích phim hoạt hình vì phim có nhân vật đáng yêu. Mặc dù phim đã xem nhiều lần nhưng em vẫn rất thích.',
        ],
        tasks: [
          {
            id: 'tv2_t5',
            prompt: 'Trong câu "Mặc dù phim đã xem nhiều lần nhưng em vẫn rất thích", cặp kết từ là gì?',
            taskType: 'choice',
            visualHint: 'Tìm 2 từ nối ở đầu mỗi vế câu.',
            options: ['Mặc dù ... nhưng', 'đã ... vẫn', 'phim ... em'],
            correctAnswer: 'Mặc dù ... nhưng',
            gentleHint: 'Em tìm hai từ đứng ngay đầu hai vế để nối ý tương phản nhé!',
            explanation: 'Hoàn hảo! Em đã nắm vững cách nhận biết và dùng kết từ rồi đó.',
          },
        ],
      },
    ],
  },

  // ================= TOÁN 1: BÀI 31 (TIẾT 1) PHÉP CỘNG SỐ THẬP PHÂN =================
  {
    id: 'demo-toan-cong-thap-phan',
    title: 'Toán 5 – Bài 31 (Tiết 1): Ôn tập phép cộng số thập phân',
    subject: 'math',
    grade: 'Lớp 5',
    durationMinutes: 35,
    format: 'structured_lesson',
    isSample: true,
    objectives: [
      'Thực hiện đúng phép cộng số thập phân bằng cách đặt dấu phẩy thẳng cột.',
      'Vận dụng tính chất giao hoán, kết hợp để tính bằng cách thuận tiện.',
      'Giải được bài toán thực tế về chiều cao Rô-bốt, Mi và Mai.',
    ],
    keyTakeaway:
      'Muốn cộng hai số thập phân, ta đặt các dấu phẩy thẳng cột, cộng như số tự nhiên rồi viết dấu phẩy ở tổng thẳng cột với các dấu phẩy đã cho.',
    steps: [
      {
        id: 'm1_s1',
        kind: 'warmup',
        title: 'Khởi động: Quy tắc đặt tính thẳng cột dấu phẩy',
        durationMinutes: 5,
        studentInstruction:
          'Em hãy bấm nút "Xem từng bước" ở bảng đặt tính bên dưới để quan sát đường gióng màu đỏ đi qua dấu phẩy nhé!',
        visual: {
          type: 'decimal_column',
          data: {
            top: '7,8',
            bottom: '11,6',
            operator: '+',
            result: '19,4',
            note: 'Bấm "Xem từng bước" để thấy 2 dấu phẩy thẳng hàng dọc với nhau.',
          },
        },
        tasks: [
          {
            id: 'm1_t1',
            prompt: 'Khi đặt tính cộng hai số thập phân, điều quan trọng nhất em cần nhớ là gì?',
            taskType: 'choice',
            visualHint: 'Nhìn vào đường nét đứt màu đỏ ở bảng đặt tính phía trên.',
            options: [
              'Đặt các dấu phẩy thẳng cột với nhau',
              'Đặt chữ số đầu tiên thẳng hàng bên trái',
              'Bỏ dấu phẩy đi không cần viết nữa',
            ],
            correctAnswer: 'Đặt các dấu phẩy thẳng cột với nhau',
            gentleHint: 'Em bấm lại nút "Xem từng bước" để nhìn xem dấu nào sáng màu đỏ thẳng hàng nhé!',
            explanation: 'Chính xác! Đặt các dấu phẩy thẳng cột giúp phần nguyên và phần thập phân khớp đúng hàng.',
          },
        ],
      },
      {
        id: 'm1_s2',
        kind: 'practice',
        title: 'Luyện tập – Bài 1 & 2: Cộng số thập phân & Tính thuận tiện',
        durationMinutes: 18,
        studentInstruction:
          'Bây giờ mình cùng thực hành đặt tính cộng và ghép cặp số tròn để tính thật nhanh nhé.',
        visual: {
          type: 'decimal_column',
          data: {
            top: '9,12',
            bottom: '9,21',
            operator: '+',
            result: '18,33',
            note: 'Quan sát mẫu 9,12 + 9,21 = 18,33 rồi tự làm 2 phép tính bên dưới nhé!',
          },
        },
        tasks: [
          {
            id: 'm1_t2',
            prompt: 'Tính kết quả phép cộng: 15,7 + 1,57 = ?',
            taskType: 'fill',
            visualHint: 'Đặt 15,70 thẳng cột dấu phẩy với 1,57 rồi cộng từ phải sang trái.',
            options: [],
            correctAnswer: '17,27',
            gentleHint: 'Em nhớ viết thêm chữ số 0 thành 15,70 + 1,57: 0+7=7; 7+5=12 viết 2 nhớ 1...',
            explanation: 'Giỏi lắm! 15,7 + 1,57 = 17,27.',
          },
          {
            id: 'm1_t3',
            prompt: 'Tính bằng cách thuận tiện: 9,2 + 17,56 + 0,8 = ?',
            taskType: 'choice',
            visualHint: 'Ghép 9,2 + 0,8 trước để được số tròn 10, sau đó cộng với 17,56.',
            options: ['27,56', '26,56', '28,56'],
            correctAnswer: '27,56',
            gentleHint: 'Ta có 9,2 + 0,8 = 10. Vậy 10 + 17,56 bằng bao nhiêu em nhỉ?',
            explanation: 'Chuẩn luôn! (9,2 + 0,8) + 17,56 = 10 + 17,56 = 27,56.',
          },
        ],
      },
      {
        id: 'm1_s3',
        kind: 'application',
        title: 'Vận dụng – Bài 4: Giải bài toán về chiều cao',
        durationMinutes: 12,
        studentInstruction:
          'Đề bài: Rô-bốt cao 0,9 m. Mi cao hơn Rô-bốt 0,35 m. Mai cao hơn Mi 0,31 m. Em hãy bấm lần lượt các nút 1, 2, 3 trên sơ đồ cột bên dưới để nhìn chiều cao từng bạn nhé!',
        visual: {
          type: 'height_bars',
        },
        tasks: [
          {
            id: 'm1_t4',
            prompt: 'a) Tính chiều cao của bạn Mi (đơn vị: m). Nhập số:',
            taskType: 'fill',
            visualHint: 'Chiều cao của Mi = Chiều cao Rô-bốt (0,9) + phần cao hơn (0,35).',
            options: [],
            correctAnswer: '1,25',
            gentleHint: 'Em đặt tính 0,90 + 0,35 thẳng cột dấu phẩy nhé!',
            explanation: 'Tuyệt vời! Mi cao 0,9 + 0,35 = 1,25 (m).',
          },
          {
            id: 'm1_t5',
            prompt: 'b) Mai cao hơn Rô-bốt bao nhiêu mét?',
            taskType: 'choice',
            visualHint: 'Nhìn sơ đồ bước 3: phần Mai cao hơn Rô-bốt chính là 0,35 + 0,31.',
            options: ['0,66 m', '0,56 m', '0,76 m'],
            correctAnswer: '0,66 m',
            gentleHint: 'Em cộng hai phần màu vàng và màu xanh ngọc nhô lên: 0,35 + 0,31 nhé!',
            explanation: 'Chính xác! Mai cao hơn Rô-bốt 0,35 + 0,31 = 0,66 (m).',
          },
        ],
      },
    ],
  },

  // ================= TOÁN 2: BÀI 31 (TIẾT 2) PHÉP TRỪ SỐ THẬP PHÂN =================
  {
    id: 'demo-toan-tru-thap-phan',
    title: 'Toán 5 – Bài 31 (Tiết 2): Ôn tập phép trừ số thập phân',
    subject: 'math',
    grade: 'Lớp 5',
    durationMinutes: 35,
    format: 'structured_lesson',
    isSample: true,
    objectives: [
      'Thực hiện đúng phép trừ số thập phân (biết thêm chữ số 0 ở phần thập phân khi cần).',
      'So sánh và trừ số đo đại lượng trong bài toán giấy vụn.',
      'Giải bài toán tư duy trực quan với cân đĩa thăng bằng (Cáo và Thỏ).',
    ],
    keyTakeaway:
      'Khi trừ hai số thập phân, đặt các dấu phẩy thẳng cột. Nếu số bị trừ ít chữ số ở phần thập phân hơn, ta viết thêm chữ số 0 vào tận cùng bên phải để trừ dễ dàng.',
    steps: [
      {
        id: 'm2_s1',
        kind: 'warmup',
        title: 'Khởi động: Đặt tính trừ & Mẹo thêm chữ số 0',
        durationMinutes: 8,
        studentInstruction:
          'Em hãy bấm "Xem từng bước" để thấy mẹo viết thêm chữ số 0 màu xanh vào số 9,63 thành 9,630 trước khi trừ 5,275 nhé!',
        visual: {
          type: 'decimal_column',
          data: {
            top: '9,63',
            bottom: '5,275',
            operator: '-',
            result: '4,355',
            padZero: true,
            note: 'Số 9,63 thiếu 1 chữ số ở hàng phần nghìn -> ta thêm số 0 màu xanh thành 9,630!',
          },
        },
        tasks: [
          {
            id: 'm2_t1',
            prompt: 'Thực hiện phép trừ: 76,8 - 1,9 = ?',
            taskType: 'fill',
            visualHint: 'Đặt dấu phẩy thẳng cột: 8 không trừ được 9, mượn 1 chục thành 18 - 9 = 9.',
            options: [],
            correctAnswer: '74,9',
            gentleHint: '18 trừ 9 bằng 9, nhớ 1 sang 1 thành 2; 6 trừ 2 bằng 4; hạ 7 -> 74,9 nhé!',
            explanation: 'Chính xác! 76,8 - 1,9 = 74,9.',
          },
        ],
      },
      {
        id: 'm2_s2',
        kind: 'practice',
        title: 'Luyện tập – Bài 3: Bài toán ủng hộ giấy vụn',
        durationMinutes: 12,
        studentInstruction:
          'Quan sát biểu đồ lượng giấy vụn của ba bạn: Mai (2,5 kg), Nam (3,25 kg) và Việt (2,4 kg) để trả lời 2 câu hỏi nhỏ nhé.',
        visual: {
          type: 'comparison_bars',
        },
        tasks: [
          {
            id: 'm2_t2',
            prompt: 'a) Bạn nào ủng hộ lượng giấy vụn nhiều nhất?',
            taskType: 'choice',
            visualHint: 'Nhìn thanh màu dài nhất trên biểu đồ phía trên.',
            options: ['Mai (2,5 kg)', 'Nam (3,25 kg)', 'Việt (2,4 kg)'],
            correctAnswer: 'Nam (3,25 kg)',
            gentleHint: 'Em nhìn xem thanh nào dài nhất và có dấu sao vàng nhé!',
            explanation: 'Đúng rồi! Nam ủng hộ nhiều nhất với 3,25 kg.',
          },
          {
            id: 'm2_t3',
            prompt: 'b) Nam ủng hộ nhiều hơn Mai bao nhiêu ki-lô-gam giấy vụn? (Nhập số)',
            taskType: 'fill',
            visualHint: 'Lấy của Nam (3,25) trừ đi của Mai (2,50).',
            options: [],
            correctAnswer: '0,75',
            gentleHint: 'Em đặt tính 3,25 - 2,50 thẳng cột dấu phẩy nhé!',
            explanation: 'Giỏi lắm! Nam ủng hộ nhiều hơn Mai: 3,25 - 2,5 = 0,75 (kg).',
          },
        ],
      },
      {
        id: 'm2_s3',
        kind: 'application',
        title: 'Vận dụng – Bài 4: Tìm cân nặng của Cáo và Thỏ',
        durationMinutes: 15,
        studentInstruction:
          'Em hãy bấm chuyển giữa "Cân 1: Tìm Cáo" và "Cân 2: Tìm Thỏ" trên mô phỏng cân đĩa thăng bằng để tìm cân nặng của hai bạn nhỏ nhé!',
        visual: {
          type: 'balance_scale',
        },
        tasks: [
          {
            id: 'm2_t4',
            prompt: 'a) Cân nặng của bạn Cáo là bao nhiêu ki-lô-gam? (Đổi 200 g = 0,2 kg)',
            taskType: 'choice',
            visualHint: 'Đĩa trái 5 kg = Cáo + 0,2 kg -> Cáo = 5 - 0,2.',
            options: ['4,8 kg', '4,2 kg', '5,2 kg'],
            correctAnswer: '4,8 kg',
            gentleHint: 'Em lấy 5,0 trừ đi 0,2 nhé!',
            explanation: 'Chuẩn xác! Bạn Cáo nặng 5 - 0,2 = 4,8 (kg).',
          },
          {
            id: 'm2_t5',
            prompt: 'b) Cân nặng của bạn Thỏ là bao nhiêu ki-lô-gam? (Đổi 2 kg 500 g = 2,5 kg)',
            taskType: 'choice',
            visualHint: 'Bấm nút "Cân 2: Tìm Thỏ": Cáo (4,8 kg) = Thỏ + 2,5 kg -> Thỏ = 4,8 - 2,5.',
            options: ['2,3 kg', '2,5 kg', '1,8 kg'],
            correctAnswer: '2,3 kg',
            gentleHint: 'Em đặt tính 4,8 - 2,5 thẳng cột dấu phẩy nhé!',
            explanation: 'Xuất sắc! Bạn Thỏ nặng 4,8 - 2,5 = 2,3 (kg).',
          },
        ],
      },
    ],
  },
];