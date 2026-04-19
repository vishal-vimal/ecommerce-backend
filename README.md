# E-Commerce Backend

A full-stack MERN e-commerce application with Express, MongoDB backend and Next.js frontend.

## Tech Stack

- **Backend**: Node.js, Express, MongoDB, Mongoose, JWT
- **Frontend**: Next.js 15, React, Tailwind CSS, Framer Motion, Lucide Icons
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Styling**: Tailwind CSS with custom design system

## Features

- User authentication (register/login/logout)
- Product browsing with search, filters, and sorting
- Shopping cart management
- Order placement and tracking
- **Wishlist functionality** (add/remove products, move to cart)
- **Product reviews and ratings** (1-5 stars, comments)
- Responsive design
- Protected routes for authenticated users

## Project Structure

```
├── config/
│   └── auth.js              # JWT configuration
├── controllers/
│   ├── authController.js   # Authentication logic
│   ├── cartController.js    # Cart management
│   ├── orderController.js  # Order handling
│   ├── productController.js
│   ├── profileController.js
│   ├── reviewController.js # Review management
│   └── wishlistController.js# Wishlist logic
├── middleware/
│   └── authMiddleware.js    # JWT verification
├── models/
│   ├── Cart.js
│   ├── Order.js
│   ├── Product.js
│   ├── Review.js            # Review schema
│   ├── User.js
│   └── Wishlist.js          # Wishlist schema
├── routes/
│   ├── authRoutes.js
│   ├── cartRoutes.js
│   ├── orderRoutes.js
│   ├── productRoutes.js
│   ├── profileRoutes.js
│   ├── reviewRoutes.js
│   └── wishlistRoutes.js
├── server.js                # Express server
├── frontend/
│   ├── app/
│   │   ├── (protected)/
│   │   │   ├── account/
│   │   │   ├── cart/
│   │   │   ├── checkout/
│   │   │   ├── orders/
│   │   │   ├── profile/
│   │   │   └── wishlist/
│   │   ├── login/
│   │   ├── product/[id]/
│   │   ├── products/
│   │   └── register/
│   └── components/
│       ├── AuthProvider.jsx
│       ├── Navbar.jsx
│       ├── ProductCard.jsx  # Includes wishlist heart icon
│       ├── ProductDetailsView.jsx # Reviews & wishlist
│       ├── ProductDiscoveryView.jsx
│       ├── RatingStars.jsx
│       └── ...
└── package.json
```

---

## Installation

```bash
# Install backend dependencies
npm install

# Install frontend dependencies
cd frontend && npm install
```

## Running the Project

### Terminal 1 - Backend
```bash
npm start
# Server runs on http://localhost:5000
```

### Terminal 2 - Frontend
```bash
cd frontend && npm run dev
# Frontend runs on http://localhost:3000
```

## Environment Variables

Create a `.env` file in the root directory:

```env
MONGODB_URI=mongodb://localhost:27017/ecommerce-backend
JWT_SECRET=your-secret-key
PORT=5000
CORS_ORIGIN=http://localhost:3000
```

---

## API Endpoints

### Authentication
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register` | Register new user | No |
| POST | `/api/auth/login` | Login user | No |
| GET | `/api/auth/me` | Get current user | Yes |

### Products
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/products` | List all products | No |
| GET | `/api/products/:id` | Get single product | No |
| POST | `/api/products` | Create product | No (seed) |

### Cart
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/cart` | Get user cart | Yes |
| POST | `/api/cart` | Add to cart | Yes |
| PUT | `/api/cart/:productId` | Update quantity | Yes |
| DELETE | `/api/cart/:productId` | Remove item | Yes |

### Orders
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/orders` | List user orders | Yes |
| POST | `/api/orders` | Create new order | Yes |
| GET | `/api/orders/:id` | Get order details | Yes |

### Wishlist
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/wishlist` | Get user wishlist | Yes |
| POST | `/api/wishlist` | Add to wishlist | Yes |
| DELETE | `/api/wishlist/:productId` | Remove from wishlist | Yes |
| POST | `/api/wishlist/:productId/move-to-cart` | Move to cart | Yes |

### Reviews
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/products/:id/reviews` | Get product reviews | No |
| POST | `/api/products/:id/reviews` | Submit review | Yes |

---

## Testing APIs

```bash
# Health check
curl http://localhost:5000/api/health

# Products (public)
curl http://localhost:5000/api/products

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'

# Get wishlist (requires auth)
curl -H "Authorization: Bearer <token>" http://localhost:5000/api/wishlist

# Add to wishlist (requires auth)
curl -X POST http://localhost:5000/api/wishlist \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"productId":"..."}'

# Get product reviews (public)
curl http://localhost:5000/api/products/<productId>/reviews

# Submit review (requires auth)
curl -X POST http://localhost:5000/api/products/<productId>/reviews \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"rating":5,"comment":"Great product!"}'
```

## Frontend Pages

| URL | Description |
|-----|-------------|
| `/` | Homepage |
| `/products` | Product listing with filters |
| `/product/:id` | Product details with reviews |
| `/wishlist` | Saved items (requires login) |
| `/cart` | Shopping cart |
| `/checkout` | Checkout flow |
| `/orders` | Order history |
| `/login` | Login page |
| `/register` | Registration page |

---

## License

MIT
