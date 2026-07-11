# ChainMarket / 链上集市

[English](./README.md) | [中文](./README.zh-CN.md)

ChainMarket 是一个基于 Next.js App Router 的 Web3 二手交易网站。项目面向本地开发、测试网演示和全栈作品展示，提供类似二手交易信息流的商品浏览、发布、收藏、订单、私聊、评价、举报、通知和管理员后台体验，同时集成钱包签名登录、Hardhat 与 Solidity 托管合约示例。

> 安全声明：本项目包含的智能合约仅用于本地链和测试网演示，未经审计，不能直接用于生产环境或真实资金托管。

## 功能亮点

- 国际化路由：支持 `/zh` 和 `/en`，默认中文。
- 邮箱密码认证：注册接口、Credentials 登录、bcryptjs 密码哈希。
- 钱包签名登录：nonce 生成、签名验签、过期时间、使用后失效、防重放。
- 商品系统：商品列表、详情、发布、编辑、删除/下架、图片上传、分类、成色、状态。
- 搜索筛选：关键词、分类、价格区间、成色、最新、低价、高价、热门排序。
- 收藏系统：收藏、取消收藏、收藏数量、我的收藏页、唯一约束防重复收藏。
- 订单系统：创建订单、模拟支付、发货、确认收货、取消、争议、状态流转。
- 私聊系统：会话创建、消息列表、聊天详情、未读消息、每 3 秒轮询。
- 评价系统：完成订单后评价、评分、评价通知、用户主页评价统计。
- 举报系统：举报商品、订单或用户，管理员处理举报。
- 通知系统：订单、消息、评价、举报状态变化通知，支持已读/未读。
- 管理员后台：用户、商品、订单、举报管理和平台统计。
- 移动端体验：响应式布局、移动端底部导航、Toast、Dialog、Dropdown、Tabs、Skeleton、空状态。
- 深色模式：本地保存显示偏好。
- Web3 合约：Solidity Escrow 合约、ETH/ERC20 托管、Hardhat 测试和部署脚本。

## 技术栈

| 分类 | 技术 |
| --- | --- |
| 前端 | Next.js App Router、React、TypeScript、Tailwind CSS、shadcn/ui 风格组件 |
| 交互 | Framer Motion、Lucide Icons、Sonner Toast、React Hook Form |
| 国际化 | next-intl |
| 认证 | NextAuth/Auth.js、Credentials Provider、bcryptjs |
| 数据库 | PostgreSQL、Prisma ORM |
| 校验 | Zod |
| Web3 | wagmi、viem、Reown AppKit / WalletConnect 依赖预置 |
| 合约 | Solidity `^0.8.24`、Hardhat、OpenZeppelin Contracts v5 |
| 开发环境 | Docker Compose、pnpm |

## 项目结构

```text
app/
  [locale]/                 # App Router 页面，支持 zh/en
  api/                      # Route Handlers API
components/                 # UI、商品、订单、聊天、后台等组件
contracts/                  # Solidity 合约
i18n/                       # next-intl 路由和请求配置
lib/                        # auth、db、订单、商品、Web3、校验等业务模块
messages/                   # zh/en 翻译文件
prisma/                     # Prisma schema、migration、seed
scripts/                    # Hardhat 部署脚本
test/                       # Hardhat 合约测试
public/uploads/             # 开发环境图片上传目录
```

## 页面清单

| 页面 | 说明 |
| --- | --- |
| `/[locale]` | 首页、精选商品和分类入口 |
| `/[locale]/login` | 邮箱密码登录、钱包签名登录 |
| `/[locale]/register` | 邮箱密码注册 |
| `/[locale]/products` | 商品列表、搜索和筛选 |
| `/[locale]/products/[id]` | 商品详情、收藏、购买、私聊、举报 |
| `/[locale]/products/new` | 发布商品 |
| `/[locale]/products/[id]/edit` | 编辑商品 |
| `/[locale]/search` | 搜索入口重定向 |
| `/[locale]/favorites` | 我的收藏 |
| `/[locale]/orders` | 买家/卖家订单列表 |
| `/[locale]/orders/[id]` | 订单详情、模拟支付、状态操作、评价、举报 |
| `/[locale]/messages` | 私聊列表 |
| `/[locale]/messages/[conversationId]` | 私聊详情 |
| `/[locale]/profile/[userId]` | 用户主页、商品和评价统计 |
| `/[locale]/settings` | 设置和外观说明 |
| `/[locale]/admin` | 管理员后台概览 |
| `/[locale]/admin/products` | 商品管理 |
| `/[locale]/admin/users` | 用户管理 |
| `/[locale]/admin/orders` | 订单管理 |
| `/[locale]/admin/reports` | 举报管理 |

## API 清单

| API | 方法 | 说明 |
| --- | --- | --- |
| `/api/auth/register` | `POST` | 邮箱密码注册 |
| `/api/auth/wallet/nonce` | `POST` | 钱包登录 nonce 生成 |
| `/api/auth/[...nextauth]` | `GET/POST` | NextAuth 认证入口 |
| `/api/products` | `GET/POST` | 商品查询、发布 |
| `/api/products/[id]` | `GET/PATCH/DELETE` | 商品详情、更新、删除/下架 |
| `/api/products/[id]/favorite` | `POST/DELETE` | 收藏、取消收藏 |
| `/api/uploads` | `POST` | 开发环境图片上传 |
| `/api/orders` | `GET/POST` | 订单列表、创建订单 |
| `/api/orders/[id]` | `GET/PATCH` | 订单详情、状态操作 |
| `/api/conversations` | `GET/POST` | 会话列表、创建/复用会话 |
| `/api/messages` | `GET/POST` | 拉取消息、发送消息 |
| `/api/reviews` | `POST` | 创建评价 |
| `/api/reports` | `POST` | 创建举报 |
| `/api/notifications` | `GET/PATCH` | 通知列表、标记已读 |
| `/api/admin/stats` | `GET` | 管理员统计 |
| `/api/admin/reports/[id]` | `PATCH` | 管理员处理举报 |

## 业务状态

### 商品状态

| 状态 | 含义 |
| --- | --- |
| `DRAFT` | 草稿 |
| `ON_SALE` | 在售 |
| `LOCKED` | 已被订单锁定 |
| `SOLD` | 已售出 |
| `OFFLINE` | 已下架 |

### 订单状态

| 状态 | 含义 |
| --- | --- |
| `PENDING_PAYMENT` | 待支付 |
| `PAID` | 已模拟支付 |
| `SHIPPED` | 卖家已发货 |
| `COMPLETED` | 买家确认收货，商品变为已售出 |
| `CANCELLED` | 订单取消，商品恢复在售 |
| `DISPUTED` | 争议中 |

## 环境变量

复制 `.env.example` 为 `.env`：

```bash
cp .env.example .env
```

| 变量 | 说明 |
| --- | --- |
| `NODE_ENV` | Node/Next.js 运行环境 |
| `NEXT_PUBLIC_APP_URL` | 应用地址，默认 `http://localhost:3000` |
| `NEXTAUTH_URL` | NextAuth 回调地址 |
| `NEXTAUTH_SECRET` | NextAuth 密钥，本地请替换为随机长字符串 |
| `DATABASE_URL` | PostgreSQL 连接串 |
| `NEXT_PUBLIC_REOWN_PROJECT_ID` | Reown/WalletConnect Project ID |
| `NEXT_PUBLIC_SEPOLIA_RPC_URL` | Sepolia 公共 RPC 地址 |
| `NEXT_PUBLIC_LOCAL_CHAIN_RPC_URL` | Hardhat 本地链 RPC |
| `NEXT_PUBLIC_LOCAL_CHAIN_ID` | 本地链 ID，默认 `31337` |
| `NEXT_PUBLIC_ESCROW_CHAIN_ID` | Escrow 合约所在链 ID |
| `NEXT_PUBLIC_MARKETPLACE_ESCROW_ADDRESS` | Escrow 合约地址 |
| `SEPOLIA_RPC_URL` | Hardhat 部署到 Sepolia 时使用 |
| `DEPLOYER_PRIVATE_KEY` | Hardhat 部署账户私钥，不要提交真实私钥 |

## 本地启动

要求：

- Node.js 18+
- pnpm
- Docker / Docker Compose

启动步骤：

```bash
pnpm install
cp .env.example .env
docker compose up -d
pnpm prisma:migrate
pnpm prisma:seed
pnpm dev
```

访问地址：

- 中文版: `http://localhost:3000/zh`
- English: `http://localhost:3000/en`

## 数据库和种子数据

启动 PostgreSQL：

```bash
docker compose up -d
```

执行迁移和 seed：

```bash
pnpm prisma:migrate
pnpm prisma:seed
```

Seed 会创建：

- 1 个管理员账号
- 3 个普通用户
- 8 个商品分类
- 24 个商品，每个商品至少 2 张图片
- 收藏数据
- 订单和模拟托管记录
- 私聊、消息、评价、举报、通知数据

测试账号密码统一为：

```text
password123
```

| 角色 | 邮箱 |
| --- | --- |
| 管理员 | `admin@chainmarket.local` |
| 普通用户 | `alice@chainmarket.local` |
| 普通用户 | `ben@chainmarket.local` |
| 普通用户 | `cora@chainmarket.local` |

## 常用脚本

| 命令 | 说明 |
| --- | --- |
| `pnpm dev` | 启动开发服务器 |
| `pnpm build` | 生产构建 |
| `pnpm start` | 启动生产服务器 |
| `pnpm lint` | ESLint 检查 |
| `pnpm typecheck` | TypeScript 检查 |
| `pnpm prisma:generate` | 生成 Prisma Client |
| `pnpm prisma:migrate` | 执行 Prisma 迁移 |
| `pnpm prisma:seed` | 写入种子数据 |
| `pnpm hardhat:compile` | 编译合约 |
| `pnpm hardhat:test` | 运行合约测试 |
| `pnpm hardhat node` | 启动 Hardhat 本地链 |

## Web3 和合约

`MarketplaceEscrow.sol` 只处理资金托管，不存储商品详情。商品、订单、用户、聊天、评价、举报和通知都保存在 PostgreSQL 中。

合约能力：

- ETH 托管
- ERC20 托管
- `SafeERC20`
- `ReentrancyGuard`
- `Ownable`
- 买家确认释放资金
- 卖家退款
- 买家或卖家发起争议
- 管理员只能处理争议，不能随意提取用户资金
- 事件：`OrderCreated`、`OrderPaid`、`OrderReleased`、`OrderCancelled`、`DisputeOpened`、`DisputeResolved`

运行合约测试：

```bash
pnpm hardhat:compile
pnpm hardhat:test
```

启动本地链并部署：

```bash
pnpm hardhat node
pnpm hardhat run scripts/deploy.ts --network localhost
```

部署后把输出地址写入 `.env`：

```env
NEXT_PUBLIC_MARKETPLACE_ESCROW_ADDRESS="0x..."
NEXT_PUBLIC_ESCROW_CHAIN_ID="31337"
```

## 图片上传

开发环境上传到：

```text
public/uploads
```

限制：

- 最多 9 张
- 单张最大 5MB
- 仅允许 `jpg`、`png`、`webp`

生产环境建议替换为对象存储，例如 S3、R2、OSS 或 Supabase Storage。

## 权限与安全

- 注册密码使用 bcryptjs 哈希，不保存明文密码。
- 所有关键 API 使用 Zod 校验输入。
- 商品编辑、删除、订单访问、消息读取、后台接口均校验登录和资源权限。
- 管理员后台和管理员 API 仅允许 `ADMIN` 用户访问。
- 订单金额来自服务端商品价格，不信任前端传入金额。
- 创建订单会原子锁定商品，防止一个商品被多个买家同时购买。
- 取消订单恢复商品 `ON_SALE`，完成订单变为 `SOLD`。
- 钱包登录 nonce 有过期时间，签名使用后失效。
- `.env`、私钥、真实 RPC、数据库密码和 WalletConnect/Reown Project ID 不应提交到仓库。

## 已验证命令

当前代码已通过以下检查：

```bash
pnpm prisma:generate
pnpm prisma validate
pnpm lint
pnpm typecheck
pnpm build
pnpm hardhat:compile
pnpm hardhat:test
pnpm hardhat run scripts/deploy.ts
```

注意：`pnpm prisma:migrate` 和 `pnpm prisma:seed` 需要本机 PostgreSQL 正常运行。如果遇到数据库连接失败，请先确认 Docker 已启动。

## 常见问题

### 数据库连接失败

确认 Docker 正在运行：

```bash
docker compose up -d
```

并检查 `.env` 中的 `DATABASE_URL` 是否和 `docker-compose.yml` 一致。

### Prisma Client 报错

重新生成 Prisma Client：

```bash
pnpm prisma:generate
```

### 钱包登录失败

浏览器需要安装钱包扩展。WalletConnect/Reown 真实连接需要配置：

```env
NEXT_PUBLIC_REOWN_PROJECT_ID="..."
```

钱包签名只用于服务端验签，不会发起链上交易。

### 模拟支付会扣真实资金吗

不会。当前前端订单的模拟支付只在数据库创建 `EscrowTransaction` 演示记录并生成模拟 `txHash`。真实链上托管请使用 Hardhat 本地链或测试网合约测试。

### 商品图片无法显示

Seed 商品使用远程占位图，需要能访问对应图片域名。用户上传图片保存在 `public/uploads`。

## 路线图

- 将轮询聊天升级为 WebSocket 或 Server-Sent Events。
- 接入生产级对象存储和图片处理服务。
- 完成 Reown AppKit 钱包连接 UI。
- 将模拟支付替换为真实链上交易确认后更新数据库状态。
- 增加端到端测试和 API 集成测试。
- 增加更完整的管理员审计日志。

## License

本项目用于学习、演示和作品集展示。发布到生产或用于真实资金交易前，请补充正式许可证、完整安全审计、合规审查和生产级基础设施。

## 免责声明

`MarketplaceEscrow.sol` 未经审计，仅用于本地和测试网演示。不要把该合约直接用于主网或真实资金托管。任何真实资产操作都应在专业审计、充分测试和风险评估后进行。
