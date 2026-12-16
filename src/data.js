export const AGE_GROUPS = [
      { id: 'all', label: 'Tất cả' },
      { id: '3-4', label: '3–4 tuổi' },
      { id: '5-6', label: '5–6 tuổi' },
      { id: '6-8', label: '6–8 tuổi' },
      { id: '9-11', label: '9–11 tuổi' }
    ];

export const MATERIAL_TAGS = [
      { id: 'giay-bia', label: 'Giấy & Bìa', icon: '📄' },
      { id: 'nuoc-coc', label: 'Nước & Cốc', icon: '💧' },
      { id: 'ong-hut-bang-dinh', label: 'Ống hút & Băng dính', icon: '🥤' },
      { id: 'do-nha-bep', label: 'Đồ nhà bếp', icon: '🥄' },
      { id: 'bong-bay-day-chun', label: 'Bóng bay / Dây chun', icon: '🎈' }
    ];

export const STEAM_COLORS = {
      S: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      T: 'bg-sky-100 text-sky-800 border-sky-200',
      E: 'bg-orange-100 text-orange-800 border-orange-200',
      A: 'bg-pink-100 text-pink-800 border-pink-200',
      M: 'bg-violet-100 text-violet-800 border-violet-200'
    };

export const ACTIVITIES = [
      {
        id: 'cau-giay-sieu-khoe',
        title: 'Cây cầu giấy siêu khỏe',
        emoji: '🌉',
        ageGroup: '5-6',
        ageLabel: '5–6 tuổi',
        steam: ['E', 'M'],
        materialsTags: ['giay-bia'],
        duration: 15,
        summary: 'Biến một tờ giấy mỏng manh thành cây cầu chịu lực gánh được cả đoàn xe đồ chơi hoặc hàng chục đồng xu.',
        checklist: [
          '2–3 tờ giấy A4 hoặc giấy vở',
          '2 chồng sách dày bằng nhau (làm trụ cầu)',
          'Đồng xu, cục tẩy hoặc xe đồ chơi nhỏ để thử tải'
        ],
        stages: [
          'Đặt 1 tờ giấy phẳng lên 2 chồng sách cách nhau 15cm, rồi đặt 1 cục tẩy lên giữa để bé thấy cầu bị sập. Hỏi bé: "Làm sao để tờ giấy này khỏe hơn mà không dùng thêm băng dính?"',
          'Hướng dẫn bé gấp tờ giấy thành nếp quạt (hình zíc-zắc liên tiếp) hoặc gấp dựng 2 mép lên như hình chữ U. Đặt lên 2 chồng sách và lần lượt đặt từng món đồ vật lên giữa cầu để đếm tải trọng.',
          'Cùng bé so sánh xem kiểu gấp nào chịu được nhiều đồ vật nhất và khen ngợi cách bé thử nghiệm như một kỹ sư cầu đường thực thụ.'
        ],
        questions: [
          'Tại sao cùng là một tờ giấy mỏng mà khi gấp nếp lại khỏe hơn hẳn nhỉ?',
          'Con đoán xem cây cầu này gánh được bao nhiêu món đồ trước khi bị cong?',
          'Nếu khoảng cách hai chồng sách rộng hơn nữa, cầu có còn vững không?'
        ],
        science: 'Hình tam giác là hình khối siêu vững chắc trong kiến trúc! Khi gấp giấy thành nếp zíc-zắc, sức nặng được chia đều ra nhiều nếp gấp và truyền sang hai trụ cầu thay vì dồn hết vào giữa.',
        whatIfs: [
          'Thử gấp giấy thành hình zíc-zắc có nếp nhỏ hơn (gấp nhiều nếp hơn) xem cầu chịu được thêm bao nhiêu đồng xu/cục tẩy?',
          'Thử cuộn 1 tờ giấy thành hình ống tròn đặt dưới gầm cầu làm cột chống xem tải trọng tăng gấp mấy lần?',
          'Thử tách hai chồng sách ra xa thêm 5cm nữa — kỹ sư nhí sẽ gia cố cầu như thế nào?'
        ]
      },
      {
        id: 'thuyen-giay-bac',
        title: 'Thuyền giấy bạc chở kho báu',
        emoji: '⛵',
        ageGroup: '3-4',
        ageLabel: '3–4 tuổi',
        steam: ['S', 'E', 'M'],
        materialsTags: ['nuoc-coc', 'do-nha-bep'],
        duration: 15,
        summary: 'Nặn chiếc thuyền từ giấy bạc bọc thực phẩm và thi xem thuyền của bé chở được bao nhiêu "viên kho báu" mà không chìm.',
        checklist: [
          '2 miếng giấy bạc nướng bánh (cỡ 15x15cm)',
          '1 chậu nước hoặc tô nước lớn',
          'Viên sỏi nhỏ, hạt đậu, hoặc đồng xu làm "kho báu"'
        ],
        stages: [
          'Vo tròn 1 mẩu giấy bạc nhỏ thả vào nước cho bé thấy nó chìm (hoặc nổi mấp mé), rồi rủ bé: "Mình hãy biến tờ giấy bạc phẳng này thành chiếc thuyền chở kho báu nhé!"',
          'Để bé tự tay uốn cong các mép giấy bạc lên tạo thành lòng thuyền (hình tròn, hình vuông hoặc mũi nhọn). Thả thuyền xuống nước và đặt từng viên kho báu vào, vừa đặt vừa đếm to cùng con.',
          'Khi thuyền bị ngập nước, cùng bé quan sát xem nước tràn vào từ chỗ nào trước và trò chuyện về hình dáng chiếc thuyền tốt nhất.'
        ],
        questions: [
          'Con nghĩ thành thuyền cao hay thấp sẽ giúp nước khó tràn vào hơn?',
          'Nếu con xếp hết kho báu dồn về một góc thuyền thì chuyện gì sẽ xảy ra?',
          'Mình đặt tên cho con thuyền siêu tải này là gì nhỉ?'
        ],
        science: 'Một vật nổi được trên nước nhờ lực đẩy Ác-si-mét: khi lòng thuyền rộng và chứa nhiều không khí bên trong, thuyền đẩy được nhiều nước ra xung quanh hơn nên nổi rất vững!',
        whatIfs: [
          'Thử làm một chiếc thuyền thứ hai có đáy thật rộng và thành thấp hơn, rồi so tài xem chiếc nào chở được nhiều kho báu hơn!',
          'Thử dùng tay tạo "sóng biển" nhẹ trong chậu nước xem thuyền của con có vượt qua cơn bão không?',
          'Thử xếp kho báu thành hai hàng đều nhau ở giữa thuyền xem có chở thêm được nhiều viên hơn không?'
        ]
      },
      {
        id: 'nui-lua-phun-trao',
        title: 'Núi lửa phun trào mini',
        emoji: '🌋',
        ageGroup: '3-4',
        ageLabel: '3–4 tuổi',
        steam: ['S', 'A'],
        materialsTags: ['nuoc-coc', 'do-nha-bep'],
        duration: 15,
        summary: 'Tạo phản ứng sủi bọt màu sắc rực rỡ ngay trong gian bếp chỉ với baking soda, giấm ăn và chút nước rửa chén.',
        checklist: [
          '1 chiếc cốc nhỏ đặt trong khay hoặc đĩa sâu lòng',
          '2 thìa baking soda (muối nở) & 1/2 cốc giấm ăn',
          'Vài giọt nước rửa chén & màu thực phẩm (đỏ/cam)'
        ],
        stages: [
          'Cho bé chạm nhẹ vào bột baking soda và ngửi nhẹ mùi giấm ăn. Đố bé: "Điều gì sẽ xảy ra khi hai bạn này gặp nhau trong miệng núi lửa?"',
          'Cho bé xúc 2 thìa baking soda vào cốc, thêm vài giọt màu và 1 giọt nước rửa chén. Sau đó, để bé từ từ rót giấm ăn vào cốc và reo lên khi bọt dung nham trào ra!',
          'Cùng bé quan sát tiếng xèo xèo của bọt khí, sờ thử xem bọt mát hay ấm và dọn dẹp khay nước cùng nhau.'
        ],
        questions: [
          'Con nghe thấy âm thanh gì khi núi lửa phun trào thế?',
          'Theo con, bọt khí từ đâu chui ra nhiều thế nhỉ?',
          'Nếu mình pha thêm màu vàng vào màu đỏ thì dung nham sẽ biến thành màu gì?'
        ],
        science: 'Khi giấm (có tính axit) gặp baking soda (có tính kiềm), chúng tạo ra một phản ứng hóa học sinh ra rất nhiều khí CO2. Nước rửa chén giữ khí này lại thành những bong bóng bọt trào ra như dung nham!',
        whatIfs: [
          'Thử không cho nước rửa chén ở lần phun thứ hai xem bọt dung nham phun nhanh hơn hay chậm hơn?',
          'Thử thay giấm ăn bằng nước cốt chanh tươi xem núi lửa có phun trào được không?',
          'Thử dùng giấy bìa quấn thành hình chóp nón bọc quanh cốc để tạo ngọn núi lửa thật hoành tráng!'
        ]
      },
      {
        id: 'thap-giay-choc-troi',
        title: 'Tháp giấy chọc trời',
        emoji: '🗼',
        ageGroup: '6-8',
        ageLabel: '6–8 tuổi',
        steam: ['E', 'M'],
        materialsTags: ['giay-bia', 'ong-hut-bang-dinh'],
        duration: 15,
        summary: 'Thử thách kiến trúc sư: chỉ với 5 tờ giấy và ít băng dính, xây tòa tháp tự đứng vững cao nhất có thể.',
        checklist: [
          '5 tờ giấy A4 hoặc giấy báo cũ',
          '1 cuộn băng dính nhỏ & kéo an toàn',
          'Thước kẻ để đo chiều cao kỷ lục'
        ],
        stages: [
          'Cùng bé quan sát những tòa nhà cao tầng hoặc tháp Eiffel và hỏi: "Phần chân tháp thường rộng hay hẹp hơn phần đỉnh?"',
          'Bé tự do sáng tạo cách cuộn giấy thành ống trụ, gấp thành khối tam giác hoặc hình hộp để xếp chồng lên nhau. Bố mẹ hỗ trợ cắt băng dính khi bé nhờ.',
          'Buông tay đếm ngược 10 giây xem tháp có tự đứng vững không, sau đó cùng bé dùng thước đo chiều cao và ghi nhớ kỷ lục.'
        ],
        questions: [
          'Khi tháp bị nghiêng, con nghĩ mình nên sửa ở phần chân hay phần ngọn?',
          'Cuộn giấy thành ống tròn hay gấp thành hình vuông giúp cột tháp cứng hơn?',
          'Nếu có thêm 2 tờ giấy nữa, con sẽ gắn vào đâu để tháp cao thêm?'
        ],
        science: 'Một tòa tháp đứng vững cần có trọng tâm thấp và phần đế rộng. Cuộn giấy thành hình trụ tròn phân bổ lực nén đều khắp xung quanh, giúp giấy mỏng chịu lực tốt bất ngờ!',
        whatIfs: [
          'Thử thách "Động đất": Dùng quạt tay quạt nhẹ vào tòa tháp trong 5 giây xem tháp có đứng vững không?',
          'Thử đặt 1 chiếc cốc giấy hoặc cục tẩy lên đỉnh tháp xem tháp có gánh nổi không?',
          'Thử xây lại lần 2 nhưng chỉ được dùng ĐÚNG 3 tờ giấy mà vẫn cao bằng lần 1!'
        ]
      },
      {
        id: 'ten-lua-ong-hut',
        title: 'Tên lửa ống hút bay vút',
        emoji: '🚀',
        ageGroup: '5-6',
        ageLabel: '5–6 tuổi',
        steam: ['S', 'T', 'E'],
        materialsTags: ['giay-bia', 'ong-hut-bang-dinh'],
        duration: 15,
        summary: 'Chế tạo chiếc tên lửa giấy mini luồn vào ống hút và dùng sức thổi phóng tên lửa bay xuyên phòng khách.',
        checklist: [
          '1 ống hút nhựa hoặc giấy',
          '1 mẩu giấy A4 (cỡ 6x10cm) & bút màu trang trí',
          'Băng dính & kéo'
        ],
        stages: [
          'Hỏi bé: "Con có biết tên lửa bay lên vũ trụ nhờ điều gì không?" Rủ bé cùng làm bệ phóng tên lửa bằng chính hơi thở của mình.',
          'Quấn mẩu giấy lỏng tay quanh thân ống hút thành ống tròn, dán băng dính cố định. Bịt thật kín 1 đầu ống giấy (gấp nhọn làm mũi tên lửa), vẽ trang trí rồi luồn lại vào ống hút và thổi mạnh!',
          'Đánh dấu vị trí tên lửa rơi xa nhất, cùng bé đo bằng số bước chân xem tên lửa bay được bao nhiêu bước.'
        ],
        questions: [
          'Điều gì xảy ra nếu đầu mũi tên lửa bị hở một lỗ nhỏ?',
          'Con thử ngẩng ống hút lên cao hơn hoặc thấp hơn xem góc phóng nào bay xa nhất?',
          'Nếu mình gắn thêm cánh đuôi cho tên lửa, đường bay có thẳng hơn không?'
        ],
        science: 'Khi con thổi vào ống hút, không khí bị nén lại bên trong và bị chặn bởi đầu mũi tên lửa bịt kín. Áp suất khí tăng lên đẩy mạnh vào mũi tên lửa, phóng nó bay vút về phía trước!',
        whatIfs: [
          'Thử cắt thêm 3 cánh đuôi hình tam giác dán vào đuôi tên lửa xem nó bay có thẳng và xa hơn không?',
          'Thử làm thêm 1 chiếc tên lửa dài hơn và 1 chiếc ngắn hơn rồi thi xem chiếc nào là "vô địch đường dài"!',
          'Đặt một chiếc rổ hoặc vòng tròn trên sàn cách 2 mét để thi "Phóng tên lửa hạ cánh lên Mặt Trăng"!'
        ]
      },
      {
        id: 'den-chieu-bong',
        title: 'Đèn chiếu bóng kỳ diệu',
        emoji: '🔦',
        ageGroup: '6-8',
        ageLabel: '6–8 tuổi',
        steam: ['S', 'A'],
        materialsTags: ['giay-bia', 'ong-hut-bang-dinh'],
        duration: 15,
        summary: 'Biến bức tường phòng ngủ thành rạp chiếu phim bóng tối với những nhân vật do chính tay bé thiết kế.',
        checklist: [
          'Lõi giấy vệ sinh hoặc cốc giấy cắt đáy',
          'Bìa cứng mỏng / màng bọc thực phẩm & bút dạ',
          'Đèn pin điện thoại & băng dính'
        ],
        stages: [
          'Tắt bớt đèn phòng, chiếu đèn pin điện thoại lên tường và cho bé dùng bàn tay tạo bóng con chim, con chó để khơi gợi sự tò mò về ánh sáng và bóng tối.',
          'Cắt hình nhân vật (ngôi sao, khủng long, siêu nhân...) từ bìa cứng dán lên que ống hút, HOẶC căng màng bọc lên miệng lõi giấy rồi vẽ hình lên đó. Chiếu đèn pin xuyên qua để kể chuyện trên tường!',
          'Cùng bé di chuyển đèn pin lại gần và ra xa nhân vật để xem kích thước cái bóng thay đổi kỳ diệu thế nào.'
        ],
        questions: [
          'Muốn con khủng long trên tường to khổng lồ, con phải đưa nó lại gần đèn pin hay ra xa đèn pin?',
          'Tại sao ánh sáng không đi xuyên qua được miếng bìa cứng nhỉ?',
          'Con muốn sáng tác câu chuyện gì cho nhân vật bóng tối này?'
        ],
        science: 'Ánh sáng luôn đi theo đường thẳng! Khi gặp miếng bìa cứng chắn ngang, ánh sáng không đi qua được nên tạo ra vùng tối phía sau gọi là "bóng". Vật càng gần nguồn sáng thì chắn càng nhiều tia sáng nên bóng càng to!',
        whatIfs: [
          'Thử dùng giấy bóng kính màu (hoặc tô bút dạ lên màng bọc thực phẩm) để tạo ra "rạp chiếu phim có màu" trên tường!',
          'Thử dùng 2 chiếc đèn pin chiếu từ 2 góc khác nhau vào cùng 1 nhân vật — con đếm được mấy cái bóng?',
          'Thử tạo một vở kịch ngắn 1 phút với 2 nhân vật bóng tối và nhờ bố mẹ làm khán giả!'
        ]
      },
      {
        id: 'du-ha-canh-an-toan',
        title: 'Dù hạ cánh an toàn',
        emoji: '🪂',
        ageGroup: '9-11',
        ageLabel: '9–11 tuổi',
        steam: ['S', 'E', 'M'],
        materialsTags: ['giay-bia', 'ong-hut-bang-dinh', 'bong-bay-day-chun'],
        duration: 15,
        summary: 'Thiết kế chiếc dù giảm tốc từ túi nilon/giấy ăn để giúp "phi hành gia đồ chơi" hạ cánh êm ái từ trên cao.',
        checklist: [
          '1 túi nilon mỏng hoặc tờ giấy ăn khổ lớn',
          '4 đoạn dây chỉ / dây chun dài bằng nhau (khoảng 25cm)',
          'Băng dính & 1 món đồ chơi nhỏ (nhân vật Lego, cục tẩy)'
        ],
        stages: [
          'Thả thử món đồ chơi từ độ cao ngang ngực xuống đệm/sàn cho bé thấy nó rơi rất nhanh. Đặt bài toán: "Làm sao để phi hành gia hạ cánh thật chậm và êm?"',
          'Cắt túi nilon thành hình vuông hoặc hình tròn làm tán dù. Buộc/dán 4 sợi dây vào 4 góc đều nhau, túm 4 đầu dây còn lại buộc vào "phi hành gia". Thả thử từ trên cao (ghế chắc chắn, có bố mẹ quan sát) và bấm giờ rơi.',
          'Quan sát xem tán dù có bung đều không, dây có bị rối không và thảo luận cách cải tiến.'
        ],
        questions: [
          'Điều gì đã đỡ chiếc dù lại khiến nó rơi chậm hơn hẳn?',
          'Nếu 4 sợi dây buộc dài ngắn không đều nhau, chiếc dù sẽ rơi như thế nào?',
          'Con nghĩ tán dù to hơn hay nhỏ hơn sẽ giúp phi hành gia rơi chậm hơn?'
        ],
        science: 'Chiếc dù tận dụng "lực cản không khí". Khi tán dù bung rộng, nó hứng rất nhiều không khí ở phía dưới, tạo ra lực cản ngược chiều với trọng lực giúp làm chậm tốc độ rơi!',
        whatIfs: [
          'Thử khoét một lỗ nhỏ xíu ở chính giữa đỉnh tán dù xem chiếc dù có bay thẳng và ít bị lắc lư hơn không?',
          'Thử làm thêm 1 chiếc dù có tán hình tròn và so sánh thời gian rơi với tán hình vuông!',
          'Thử tăng gấp đôi cân nặng của "phi hành gia" — con cần đổi kích thước tán dù thế nào để vẫn hạ cánh êm?'
        ]
      },
      {
        id: 'cau-vong-nuoc-leo-day',
        title: 'Cầu vồng nước leo dây',
        emoji: '🌈',
        ageGroup: '9-11',
        ageLabel: '9–11 tuổi',
        steam: ['S', 'A'],
        materialsTags: ['giay-bia', 'nuoc-coc'],
        duration: 15,
        summary: 'Thí nghiệm khoa học kỳ thú: dẫn nước màu tự động di chuyển từ cốc cao sang cốc thấp qua cầu giấy ăn và tự pha màu mới.',
        checklist: [
          '3 chiếc cốc trong suốt',
          '2 tờ giấy ăn dày (hoặc giấy thấm bếp)',
          'Nước lọc & màu nước/màu thực phẩm (Đỏ, Vàng, Xanh dương)'
        ],
        stages: [
          'Xếp 3 cốc thành hàng ngang: cốc 1 đựng nước màu Đỏ, cốc 2 để trống, cốc 3 đựng nước màu Xanh dương (hoặc Vàng). Đố bé: "Làm sao đưa nước sang cốc giữa mà không nhấc cốc lên đổ?"',
          'Xoắn 2 tờ giấy ăn thành 2 sợi dây bắc cầu: 1 đầu nhúng vào cốc màu, đầu kia thả vào cốc trống ở giữa. Quan sát nước màu bắt đầu leo lên sợi giấy và nhỏ giọt sang cốc giữa để tạo ra màu sắc mới!',
          'Ghi nhận tốc độ nước leo và màu sắc mới vừa được pha trộn ở cốc giữa.'
        ],
        questions: [
          'Con thấy nước đang chảy ngược lên trên trước khi chảy xuống đúng không? Sao nước làm được vậy nhỉ?',
          'Nếu mình kê 2 cốc nước màu cao hơn cốc ở giữa (đặt lên 1 cuốn sách), nước có chảy nhanh hơn không?',
          'Hiện tượng này giống bộ phận nào của cây xanh ngoài thiên nhiên?'
        ],
        science: 'Đây là hiện tượng "Mao dẫn" kết hợp với "Trọng lực": nước bám vào các sợi xenlulo li ti trong giấy ăn và tự kéo nhau leo lên, giống hệt cách rễ cây hút nước từ đất đưa lên tận ngọn lá!',
        whatIfs: [
          'Thử kê 2 cốc ngoài lên cao hơn cốc giữa 3cm để xem tốc độ "dẫn nước" tăng lên nhanh cỡ nào!',
          'Thử thay giấy ăn bằng một sợi dây len hoặc dải vải cotton xem vật liệu nào dẫn nước nhanh nhất?',
          'Thử xếp thành vòng tròn 6 cốc với 3 màu cơ bản (Đỏ - Vàng - Xanh) để tạo trọn bộ vòng tròn màu sắc!'
        ]
      }
    ];

    // PARENT SOS DATA (3 Situations)
export const SOS_SCENARIOS = [
      {
        title: 'Bé làm hỏng / nản chí',
        reminder: '💡 Nhắc nhỏ bố mẹ: Trong STEAM, "làm hỏng" chính là dữ liệu thử nghiệm quý giá nhất. Đừng vội sửa hộ, hãy cùng con đóng vai thám tử tìm nguyên nhân nhé!',
        phrases: [
          '“Thử nghiệm chưa thành công là bước đầu của mọi kỹ sư, mình thử cách khác nhé!”',
          '“Ôi hay quá, mình vừa phát hiện ra 1 cách chưa hiệu quả! Theo con thì bộ phận nào đang bị yếu nhất?”',
          '“Con muốn nghỉ 1 phút hít thở rồi mình nâng cấp phiên bản số 2 không?”'
        ]
      },
      {
        title: 'Bé mất tập trung / không hợp tác',
        reminder: '💡 Nhắc nhỏ bố mẹ: Trẻ nhỏ có khoảng chú ý ngắn. Nếu bé muốn đổi hướng chơi theo ý bé, cứ thả lỏng — niềm vui kết nối quan trọng hơn việc làm đúng 100% hướng dẫn!',
        phrases: [
          '“Bố/mẹ đang tò mò quá, con làm giám khảo bấm giờ giúp bố/mẹ thử nghiệm cái này được không?”',
          '“Ồ, con thích chơi kiểu mới này à? Kể cho bố/mẹ nghe ý tưởng của con đi!”',
          '“Mình chỉ cần chơi thêm 2 phút nữa thôi, xong con muốn cất đồ chơi hay thử nghiệm thêm?”'
        ]
      },
      {
        title: 'Bố mẹ sắp sốt ruột muốn làm hộ',
        reminder: '💡 Nhắc nhỏ bố mẹ: Sản phẩm méo mó do tay bé tự làm luôn giá trị gấp 10 lần sản phẩm đẹp do bố mẹ làm hộ. Hãy lùi lại 1 bước làm "trợ lý" của con nhé!',
        phrases: [
          '“Bố/mẹ giữ giúp con góc này, còn con là kỹ sư trưởng quyết định dán ở đâu nhé!”',
          '“Con cần trợ lý cắt giúp đoạn băng dính hay con muốn tự làm hết?”',
          '“Bố/mẹ thấy con đang rất kiên trì, cứ làm theo cách con nghĩ là ổn nhất nhé!”'
        ]
      }
    ];

