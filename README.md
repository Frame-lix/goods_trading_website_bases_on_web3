# ChainMarket

[English](./README.md) | [中文](./README.zh-CN.md)

ChainMarket is a Web3-aware second-hand marketplace built with Next.js App Router. It is designed for local development, testnet demos, and full-stack portfolio presentation. The app includes product feeds, listing publishing, favorites, orders, chat, reviews, reports, notifications, an admin dashboard, wallet signature login, and a Solidity escrow contract example.

> Security notice: the smart contract in this repository is for local-chain and testnet demonstration only. It has not been audited and must not be used directly in production or for real-value escrow.

## Highlights

- Internationalized routing: `/zh` and `/en`, with Chinese as the default language.
- Email/password authentication: registration API, Credentials login, and bcryptjs password hashing.
- Wallet signature login: nonce creation, server-side signature verification, nonce expiry, single-use nonce, and replay protection.
- Product system: listing feed, detail page, publish, edit, delete/offline, image upload, categories, condition, and status.
- Search and filters: keyword, category, price range, condition, latest, low price, high price, and popular sorting.
- Favorites: favorite/unfavorite, favorite count, favorites page, and unique constraint against duplicates.
- Orders: order creation, simulated payment, shipment, receipt confirmation, cancellation, disputes, and state transitions.
- Chat: conversation creation, message list, chat detail page, unread count, and polling every 3 seconds.
- Reviews: review after completed order, rating, review notification, and profile review stats.
- Reports: report products, orders, or users; admin-side handling.
- Notifications: order, message, review, and report status notifications with read/unread state.
- Admin dashboard: user, product, order, report management, and platform statistics.
- Mobile UX: responsive layout, bottom navigation, toast, dialog, dropdown, tabs, skeleton loading, and empty states.
- Dark mode: browser-local display preference.
- Web3 contract: Solidity escrow contract, ETH/ERC20 escrow, Hardhat tests, and deployment script.

## Tech Stack

| Area | Stack |
| --- | --- |
| Frontend | Next.js App Router, React, TypeScript, Tailwind CSS, shadcn/ui-style components |
| UX | Framer Motion, Lucide Icons, Sonner Toast, React Hook Form |
| i18n | next-intl |
| Auth | NextAuth/Auth.js, Credentials Provider, bcryptjs |
| Database | PostgreSQL, Prisma ORM |
| Validation | Zod |
| Web3 | wagmi, viem, Reown AppKit / WalletConnect dependencies |
| Contracts | Solidity `^0.8.24`, Hardhat, OpenZeppelin Contracts v5 |
| Local Dev | Docker Compose, pnpm |

## Project Structure

```text
app/
  [locale]/                 # App Router pages for zh/en
  api/                      # Route Handlers API
components/                 # UI, product, order, chat, admin components
contracts/                  # Solidity contracts
i18n/                       # next-intl routing and request config
lib/                        # auth, db, orders, products, Web3, validation modules
messages/                   # zh/en translation files
prisma/                     # Prisma schema, migrations, seed
scripts/                    # Hardhat deployment script
test/                       # Hardhat contract tests
public/uploads/             # Local development upload directory
```

## Pages

| Page | Description |
| --- | --- |
| `/[locale]` | Home page, featured listings, and category entry points |
| `/[locale]/login` | Email/password login and wallet signature login |
| `/[locale]/register` | Email/password registration |
| `/[locale]/products` | Product list, search, and filters |
| `/[locale]/products/[id]` | Product detail, favorite, buy, chat, report |
| `/[locale]/products/new` | Publish product |
| `/[locale]/products/[id]/edit` | Edit product |
| `/[locale]/search` | Search entry redirect |
| `/[locale]/favorites` | My favorites |
| `/[locale]/orders` | Buyer/seller order list |
| `/[locale]/orders/[id]` | Order detail, simulated payment, state actions, review, report |
| `/[locale]/messages` | Conversation list |
| `/[locale]/messages/[conversationId]` | Chat detail |
| `/[locale]/profile/[userId]` | User profile, listings, and review stats |
| `/[locale]/settings` | Settings and appearance notes |
| `/[locale]/admin` | Admin dashboard overview |
| `/[locale]/admin/products` | Product management |
| `/[locale]/admin/users` | User management |
| `/[locale]/admin/orders` | Order management |
| `/[locale]/admin/reports` | Report management |

## API Routes

| API | Method | Description |
| --- | --- | --- |
| `/api/auth/register` | `POST` | Email/password registration |
| `/api/auth/wallet/nonce` | `POST` | Wallet login nonce creation |
| `/api/auth/[...nextauth]` | `GET/POST` | NextAuth entry point |
| `/api/products` | `GET/POST` | Query and publish products |
| `/api/products/[id]` | `GET/PATCH/DELETE` | Product detail, update, delete/offline |
| `/api/products/[id]/favorite` | `POST/DELETE` | Favorite and unfavorite |
| `/api/uploads` | `POST` | Local development image upload |
| `/api/orders` | `GET/POST` | Order list and order creation |
| `/api/orders/[id]` | `GET/PATCH` | Order detail and state actions |
| `/api/conversations` | `GET/POST` | List conversations and create/reuse conversation |
| `/api/messages` | `GET/POST` | Fetch and send messages |
| `/api/reviews` | `POST` | Create review |
| `/api/reports` | `POST` | Create report |
| `/api/notifications` | `GET/PATCH` | Notification list and mark as read |
| `/api/admin/stats` | `GET` | Admin statistics |
| `/api/admin/reports/[id]` | `PATCH` | Admin report handling |

## Business States

### Product Status

| Status | Meaning |
| --- | --- |
| `DRAFT` | Draft |
| `ON_SALE` | On sale |
| `LOCKED` | Locked by an order |
| `SOLD` | Sold |
| `OFFLINE` | Offline |

### Order Status

| Status | Meaning |
| --- | --- |
| `PENDING_PAYMENT` | Pending payment |
| `PAID` | Simulated payment completed |
| `SHIPPED` | Seller marked as shipped |
| `COMPLETED` | Buyer confirmed receipt; product becomes sold |
| `CANCELLED` | Order cancelled; product returns to on sale |
| `DISPUTED` | In dispute |

## Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

| Variable | Description |
| --- | --- |
| `NODE_ENV` | Node/Next.js runtime environment |
| `NEXT_PUBLIC_APP_URL` | App URL, default `http://localhost:3000` |
| `NEXTAUTH_URL` | NextAuth callback URL |
| `NEXTAUTH_SECRET` | NextAuth secret; replace with a strong random value locally |
| `DATABASE_URL` | PostgreSQL connection string |
| `NEXT_PUBLIC_REOWN_PROJECT_ID` | Reown/WalletConnect Project ID |
| `NEXT_PUBLIC_SEPOLIA_RPC_URL` | Public Sepolia RPC URL |
| `NEXT_PUBLIC_LOCAL_CHAIN_RPC_URL` | Hardhat local-chain RPC |
| `NEXT_PUBLIC_LOCAL_CHAIN_ID` | Local chain ID, default `31337` |
| `NEXT_PUBLIC_ESCROW_CHAIN_ID` | Chain ID of the escrow contract |
| `NEXT_PUBLIC_MARKETPLACE_ESCROW_ADDRESS` | Escrow contract address |
| `SEPOLIA_RPC_URL` | Used by Hardhat when deploying to Sepolia |
| `DEPLOYER_PRIVATE_KEY` | Hardhat deployer private key. Never commit a real private key |

## Local Setup

Requirements:

- Node.js 18+
- pnpm
- Docker / Docker Compose

Run:

```bash
pnpm install
cp .env.example .env
docker compose up -d
pnpm prisma:migrate
pnpm prisma:seed
pnpm dev
```

Open:

- Chinese: `http://localhost:3000/zh`
- English: `http://localhost:3000/en`

## Database and Seed Data

Start PostgreSQL:

```bash
docker compose up -d
```

Run migrations and seed:

```bash
pnpm prisma:migrate
pnpm prisma:seed
```

Seed creates:

- 1 admin account
- 3 regular users
- 8 product categories
- 24 products, each with at least 2 images
- Favorite data
- Orders and simulated escrow records
- Conversations, messages, reviews, reports, and notifications

All seeded accounts use:

```text
password123
```

| Role | Email |
| --- | --- |
| Admin | `admin@chainmarket.local` |
| User | `alice@chainmarket.local` |
| User | `ben@chainmarket.local` |
| User | `cora@chainmarket.local` |

## Scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Start dev server |
| `pnpm build` | Production build |
| `pnpm start` | Start production server |
| `pnpm lint` | ESLint check |
| `pnpm typecheck` | TypeScript check |
| `pnpm prisma:generate` | Generate Prisma Client |
| `pnpm prisma:migrate` | Run Prisma migrations |
| `pnpm prisma:seed` | Seed database |
| `pnpm hardhat:compile` | Compile contracts |
| `pnpm hardhat:test` | Run contract tests |
| `pnpm hardhat node` | Start Hardhat local chain |

## Web3 and Contract

`MarketplaceEscrow.sol` only handles funds escrow. It does not store product details. Products, orders, users, chats, reviews, reports, and notifications are stored in PostgreSQL.

Contract features:

- Native ETH escrow
- ERC20 escrow
- `SafeERC20`
- `ReentrancyGuard`
- `Ownable`
- Buyer releases funds after receipt confirmation
- Seller refunds buyer
- Buyer or seller can open a dispute
- Admin can only resolve disputes and cannot arbitrarily withdraw user funds
- Events: `OrderCreated`, `OrderPaid`, `OrderReleased`, `OrderCancelled`, `DisputeOpened`, `DisputeResolved`

Run contract checks:

```bash
pnpm hardhat:compile
pnpm hardhat:test
```

Start local chain and deploy:

```bash
pnpm hardhat node
pnpm hardhat run scripts/deploy.ts --network localhost
```

After deployment, write the contract address to `.env`:

```env
NEXT_PUBLIC_MARKETPLACE_ESCROW_ADDRESS="0x..."
NEXT_PUBLIC_ESCROW_CHAIN_ID="31337"
```

## Image Upload

Development uploads are stored in:

```text
public/uploads
```

Limits:

- Up to 9 images
- Up to 5MB per image
- Only `jpg`, `png`, and `webp`

For production, replace local uploads with object storage such as S3, R2, OSS, or Supabase Storage.

## Permissions and Security

- Registration passwords are hashed with bcryptjs. Plaintext passwords are not stored.
- All critical APIs validate input with Zod.
- Product editing/deletion, order access, message reading, and admin APIs validate authentication and ownership.
- Admin pages and APIs require `ADMIN`.
- Order amount is derived from the server-side product price and does not trust client input.
- Order creation atomically locks the product to prevent multiple buyers from purchasing the same item.
- Cancelled orders restore product status to `ON_SALE`; completed orders set product status to `SOLD`.
- Wallet login nonce expires and becomes invalid after use.
- Do not commit `.env`, private keys, real RPC URLs, database passwords, or WalletConnect/Reown Project IDs.

## Verified Commands

The codebase has been verified with:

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

Note: `pnpm prisma:migrate` and `pnpm prisma:seed` require a running local PostgreSQL instance. If the database connection fails, start Docker first.

## FAQ

### Database connection failed

Make sure Docker is running:

```bash
docker compose up -d
```

Then verify that `DATABASE_URL` in `.env` matches `docker-compose.yml`.

### Prisma Client error

Regenerate Prisma Client:

```bash
pnpm prisma:generate
```

### Wallet login failed

Install a browser wallet extension. WalletConnect/Reown usage requires:

```env
NEXT_PUBLIC_REOWN_PROJECT_ID="..."
```

Wallet signatures are only used for server-side verification and do not send on-chain transactions.

### Does simulated payment spend real funds?

No. The current simulated payment creates a local `EscrowTransaction` record and a simulated `txHash` in the database. Use the Hardhat local chain or a testnet contract for real on-chain escrow testing.

### Product images do not load

Seeded products use remote placeholder images, so the development environment must be able to access those image domains. User-uploaded images are stored in `public/uploads`.

## Roadmap

- Replace polling chat with WebSocket or Server-Sent Events.
- Add production-grade object storage and image processing.
- Complete Reown AppKit wallet connection UI.
- Replace simulated payment with database updates after real on-chain transaction confirmation.
- Add end-to-end tests and API integration tests.
- Add more complete admin audit logs.

## License

This project is intended for learning, demo, and portfolio use. Before using it in production or with real-value transactions, add a formal license, full security audit, compliance review, and production-grade infrastructure.

## Disclaimer

`MarketplaceEscrow.sol` has not been audited and is only intended for local-chain and testnet demos. Do not use it directly on mainnet or for real-value escrow. Any real-asset workflow should go through professional auditing, sufficient testing, and risk assessment.
