import {
  EscrowTransactionStatus,
  NotificationType,
  OrderStatus,
  PrismaClient,
  ProductCondition,
  ProductStatus,
  ReportReason,
  ReportStatus,
  UserRole
} from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const password = "password123";

const categories = [
  { slug: "digital", nameZh: "数码设备", nameEn: "Digital", icon: "Laptop", sortOrder: 1 },
  { slug: "collectibles", nameZh: "潮流收藏", nameEn: "Collectibles", icon: "Gem", sortOrder: 2 },
  { slug: "home", nameZh: "家居生活", nameEn: "Home", icon: "Sofa", sortOrder: 3 },
  { slug: "fashion", nameZh: "服饰鞋包", nameEn: "Fashion", icon: "Shirt", sortOrder: 4 },
  { slug: "sports", nameZh: "运动户外", nameEn: "Sports", icon: "Bike", sortOrder: 5 },
  { slug: "books", nameZh: "图书学习", nameEn: "Books", icon: "BookOpen", sortOrder: 6 },
  { slug: "gaming", nameZh: "游戏装备", nameEn: "Gaming", icon: "Gamepad2", sortOrder: 7 },
  { slug: "web3", nameZh: "Web3 周边", nameEn: "Web3", icon: "Hexagon", sortOrder: 8 }
];

const users = [
  {
    email: "admin@chainmarket.local",
    name: "链上管理员",
    role: UserRole.ADMIN,
    location: "上海",
    bio: "负责 ChainMarket 社区治理与商品安全巡检。"
  },
  {
    email: "alice@chainmarket.local",
    name: "Alice",
    role: UserRole.USER,
    location: "杭州",
    bio: "数码爱好者，偏爱轻量设备和链上收藏。"
  },
  {
    email: "ben@chainmarket.local",
    name: "Ben",
    role: UserRole.USER,
    location: "深圳",
    bio: "搬家断舍离中，诚信交易，优先同城。"
  },
  {
    email: "cora@chainmarket.local",
    name: "Cora",
    role: UserRole.USER,
    location: "成都",
    bio: "喜欢复古游戏、咖啡器具和户外装备。"
  }
];

const imagePools = [
  [
    "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=900&q=80"
  ],
  [
    "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?auto=format&fit=crop&w=900&q=80"
  ],
  [
    "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1487215078519-e21cc028cb29?auto=format&fit=crop&w=900&q=80"
  ],
  [
    "https://images.unsplash.com/photo-1511556820780-d912e42b4980?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=900&q=80"
  ],
  [
    "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1551698618-1dfe5d97d256?auto=format&fit=crop&w=900&q=80"
  ],
  [
    "https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&w=900&q=80"
  ],
  [
    "https://images.unsplash.com/photo-1593305841991-05c297ba4575?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1605901309584-818e25960a8f?auto=format&fit=crop&w=900&q=80"
  ],
  [
    "https://images.unsplash.com/photo-1639322537228-f710d846310a?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1642104704074-907c0698cbd9?auto=format&fit=crop&w=900&q=80"
  ]
];

const productTemplates = [
  ["digital", "轻薄笔记本 14 寸", "办公学习都很稳，电池健康良好，外壳有细小使用痕迹。", 4299, ProductCondition.GOOD, "杭州"],
  ["digital", "4K 设计显示器", "色彩表现准确，带原装支架和电源线，适合剪辑和开发。", 1599, ProductCondition.LIKE_NEW, "上海"],
  ["digital", "降噪蓝牙耳机", "通勤常用，功能正常，耳罩已清洁消毒。", 499, ProductCondition.GOOD, "深圳"],
  ["collectibles", "限量潮玩摆件", "带原盒，展示柜保存，没有明显瑕疵。", 388, ProductCondition.LIKE_NEW, "成都"],
  ["collectibles", "复古胶片相机", "可正常过片，测光略有偏差，适合收藏或入门拍摄。", 860, ProductCondition.FAIR, "广州"],
  ["collectibles", "艺术家联名钥匙扣", "未拆封，附购买凭证。", 128, ProductCondition.NEW, "南京"],
  ["home", "人体工学椅", "腰托和扶手可调，坐垫弹性不错，自提优先。", 680, ProductCondition.GOOD, "上海"],
  ["home", "手冲咖啡套装", "含滤杯、分享壶和电子秤，适合新手。", 260, ProductCondition.GOOD, "成都"],
  ["home", "小型空气净化器", "滤芯剩余约 70%，适合卧室。", 399, ProductCondition.GOOD, "杭州"],
  ["fashion", "城市通勤双肩包", "容量大，防泼水，背负系统完整。", 220, ProductCondition.GOOD, "深圳"],
  ["fashion", "复古牛仔夹克", "版型硬挺，轻微水洗痕迹。", 180, ProductCondition.GOOD, "武汉"],
  ["fashion", "跑步训练外套", "尺码 M，春秋适合，几乎无磨损。", 168, ProductCondition.LIKE_NEW, "北京"],
  ["sports", "折叠露营椅一对", "轻量铝合金，收纳袋完整。", 210, ProductCondition.GOOD, "广州"],
  ["sports", "公路车锁踏", "使用一季，轴承顺滑，含备用锁片。", 320, ProductCondition.GOOD, "南京"],
  ["sports", "瑜伽训练垫", "加厚防滑，边角有轻微压痕。", 88, ProductCondition.FAIR, "杭州"],
  ["books", "产品经理书籍套装", "共 6 本，有少量划线，适合系统学习。", 150, ProductCondition.GOOD, "上海"],
  ["books", "Solidity 入门资料", "含英文原版书和笔记，适合智能合约初学。", 199, ProductCondition.GOOD, "深圳"],
  ["books", "设计系统参考书", "保存良好，内页干净。", 120, ProductCondition.LIKE_NEW, "成都"],
  ["gaming", "掌机保护套与底座", "适配主流掌机，配件齐全。", 139, ProductCondition.GOOD, "北京"],
  ["gaming", "机械键盘 75 配列", "热插拔轴体，卫星轴已润滑。", 360, ProductCondition.GOOD, "杭州"],
  ["gaming", "无线游戏手柄", "摇杆无漂移，带接收器。", 210, ProductCondition.LIKE_NEW, "深圳"],
  ["web3", "硬件钱包保护盒", "仅保护盒，不含钱包本体。", 79, ProductCondition.NEW, "上海"],
  ["web3", "开发者大会纪念帽", "Web3 活动周边，未佩戴。", 99, ProductCondition.NEW, "成都"],
  ["web3", "链上艺术印刷海报", "A2 尺寸，哑光纸，附防折包装。", 188, ProductCondition.LIKE_NEW, "杭州"]
] as const;

async function main() {
  const passwordHash = await bcrypt.hash(password, 12);

  await prisma.notification.deleteMany();
  await prisma.report.deleteMany();
  await prisma.review.deleteMany();
  await prisma.message.deleteMany();
  await prisma.conversation.deleteMany();
  await prisma.escrowTransaction.deleteMany();
  await prisma.order.deleteMany();
  await prisma.favorite.deleteMany();
  await prisma.productImage.deleteMany();
  await prisma.product.deleteMany();
  await prisma.walletNonce.deleteMany();
  await prisma.account.deleteMany();
  await prisma.session.deleteMany();
  await prisma.verificationToken.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();

  const createdUsers = await Promise.all(
    users.map((user) =>
      prisma.user.create({
        data: {
          ...user,
          passwordHash
        }
      })
    )
  );

  const createdCategories = await Promise.all(
    categories.map((category) =>
      prisma.category.create({
        data: category
      })
    )
  );

  const categoryBySlug = new Map(createdCategories.map((category) => [category.slug, category]));
  const sellers = createdUsers.filter((user) => user.role === UserRole.USER);

  const createdProducts = [];
  for (const [index, template] of productTemplates.entries()) {
    const [categorySlug, title, description, price, condition, location] = template;
    const category = categoryBySlug.get(categorySlug);

    if (!category) {
      throw new Error(`Missing category ${categorySlug}`);
    }

    const seller = sellers[index % sellers.length];
    const imageSet = imagePools[index % imagePools.length];

    const product = await prisma.product.create({
      data: {
        title,
        description,
        price,
        condition,
        location,
        status: ProductStatus.ON_SALE,
        sellerId: seller.id,
        categoryId: category.id,
        images: {
          create: imageSet.map((url, sortOrder) => ({
            url,
            alt: title,
            sortOrder
          }))
        }
      }
    });

    createdProducts.push(product);
  }

  const favoritePairs = [
    [0, 1],
    [0, 7],
    [1, 0],
    [1, 8],
    [1, 16],
    [2, 3],
    [2, 12],
    [2, 21]
  ];

  for (const [userIndex, productIndex] of favoritePairs) {
    await prisma.favorite.create({
      data: {
        userId: sellers[userIndex].id,
        productId: createdProducts[productIndex].id
      }
    });
  }

  const now = new Date();
  const seedOrders = [
    {
      orderNo: "CM-SEED-0001",
      productIndex: 4,
      buyerIndex: 0,
      status: OrderStatus.PENDING_PAYMENT,
      productStatus: ProductStatus.LOCKED
    },
    {
      orderNo: "CM-SEED-0002",
      productIndex: 5,
      buyerIndex: 1,
      status: OrderStatus.PAID,
      productStatus: ProductStatus.LOCKED,
      escrowStatus: EscrowTransactionStatus.FUNDED,
      txHash: `0x${"2".padStart(64, "0")}`,
      escrowId: "seed-escrow-2",
      paidAt: now
    },
    {
      orderNo: "CM-SEED-0003",
      productIndex: 6,
      buyerIndex: 2,
      status: OrderStatus.COMPLETED,
      productStatus: ProductStatus.SOLD,
      escrowStatus: EscrowTransactionStatus.RELEASED,
      txHash: `0x${"3".padStart(64, "0")}`,
      escrowId: "seed-escrow-3",
      paidAt: now,
      shippedAt: now,
      completedAt: now
    }
  ];

  const createdOrders = [];
  for (const orderSeed of seedOrders) {
    const product = createdProducts[orderSeed.productIndex];
    const buyer = sellers[orderSeed.buyerIndex];
    const seller = sellers.find((item) => item.id === product.sellerId);

    if (!seller) {
      throw new Error(`Missing seller for product ${product.id}`);
    }

    await prisma.product.update({
      where: { id: product.id },
      data: { status: orderSeed.productStatus }
    });

    const order = await prisma.order.create({
      data: {
        orderNo: orderSeed.orderNo,
        productId: product.id,
        buyerId: buyer.id,
        sellerId: seller.id,
        amount: product.price,
        currency: product.currency,
        status: orderSeed.status,
        paidAt: orderSeed.paidAt,
        shippedAt: orderSeed.shippedAt,
        completedAt: orderSeed.completedAt
      }
    });
    createdOrders.push(order);

    if (orderSeed.escrowStatus) {
      await prisma.escrowTransaction.create({
        data: {
          orderId: order.id,
          escrowId: orderSeed.escrowId,
          txHash: orderSeed.txHash,
          chainId: 31337,
          contractAddress: "0x0000000000000000000000000000000000000000",
          amount: product.price,
          currency: product.currency,
          status: orderSeed.escrowStatus
        }
      });
    }
  }

  const conversations = [
    {
      product: createdProducts[0],
      participantA: sellers[0],
      participantB: sellers[1],
      messages: [
        [sellers[1], "你好，这台笔记本还在吗？支持当面验机吗？"],
        [sellers[0], "还在，可以杭州同城验机，电池健康截图也可以发你。"],
        [sellers[1], "好，我晚上再看看详情，合适就下单。"]
      ]
    },
    {
      product: createdProducts[8],
      participantA: sellers[2],
      participantB: sellers[0],
      messages: [
        [sellers[0], "空气净化器滤芯大概还能用多久？"],
        [sellers[2], "大约三个月，App 显示剩余 70%。"]
      ]
    },
    {
      product: createdProducts[21],
      participantA: sellers[0],
      participantB: sellers[2],
      messages: [
        [sellers[2], "硬件钱包保护盒是未拆封吗？"],
        [sellers[0], "是全新未拆封，不过不包含钱包本体。"]
      ]
    }
  ];

  for (const [conversationIndex, conversationSeed] of conversations.entries()) {
    const conversation = await prisma.conversation.create({
      data: {
        participantAId: conversationSeed.participantA.id,
        participantBId: conversationSeed.participantB.id,
        productId: conversationSeed.product.id,
        lastMessageAt: new Date(now.getTime() + conversationIndex * 60_000)
      }
    });

    for (const [messageIndex, messageSeed] of conversationSeed.messages.entries()) {
      const sender = messageSeed[0] as (typeof sellers)[number];
      const body = messageSeed[1] as string;
      await prisma.message.create({
        data: {
          conversationId: conversation.id,
          senderId: sender.id,
          body,
          readAt: messageIndex === conversationSeed.messages.length - 1 ? null : now,
          createdAt: new Date(now.getTime() + conversationIndex * 60_000 + messageIndex * 10_000)
        }
      });
    }
  }

  const completedOrder = createdOrders.find((order) => order.status === OrderStatus.COMPLETED);
  if (completedOrder) {
    await prisma.review.create({
      data: {
        orderId: completedOrder.id,
        productId: completedOrder.productId,
        reviewerId: completedOrder.buyerId,
        revieweeId: completedOrder.sellerId,
        rating: 5,
        comment: "卖家响应很快，商品描述准确，交易流程顺畅。"
      }
    });
  }

  await prisma.report.create({
    data: {
      reporterId: sellers[1].id,
      reportedUserId: sellers[2].id,
      productId: createdProducts[10].id,
      reason: ReportReason.SPAM,
      details: "疑似重复发布相似商品，希望管理员确认。",
      status: ReportStatus.OPEN
    }
  });

  await prisma.notification.createMany({
    data: [
      {
        userId: sellers[0].id,
        type: NotificationType.MESSAGE,
        title: "你有新的私聊消息",
        body: "Ben 询问了轻薄笔记本的验机方式。",
        href: "/zh/messages"
      },
      {
        userId: sellers[1].id,
        type: NotificationType.ORDER,
        title: "订单已创建",
        body: "商品已被锁定，请在订单页完成下一步。",
        href: "/zh/orders"
      },
      {
        userId: sellers[2].id,
        type: NotificationType.REVIEW,
        title: "你收到了一条评价",
        body: "买家确认收货后留下了 5 星评价。",
        href: `/zh/profile/${sellers[2].id}`
      },
      {
        userId: createdUsers[0].id,
        type: NotificationType.REPORT,
        title: "新的举报待处理",
        body: "有用户举报疑似重复发布，请前往后台处理。",
        href: "/zh/admin/reports"
      }
    ]
  });

  console.log("Seed completed.");
  console.log("Admin:", "admin@chainmarket.local", password);
  console.log("Users:", users.filter((user) => user.role === UserRole.USER).map((user) => user.email).join(", "), password);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
