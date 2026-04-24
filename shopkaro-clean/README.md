# ShopKaro - Clean MERN E-Commerce

Clean React + Node structure with only useful project files.

## Structure

```txt
shopkaro-clean/
├── backend/
│   ├── server.js
│   ├── package.json
│   ├── .env.example
│   ├── models/
│   │   ├── User.js
│   │   ├── Product.js
│   │   └── Order.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── productRoutes.js
│   │   └── orderRoutes.js
│   └── middleware/
│       └── auth.js
│
└── frontend/
    ├── index.html
    ├── package.json
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── style.css
        ├── api/axios.js
        ├── context/AuthContext.jsx
        ├── components/
        │   ├── Navbar.jsx
        │   └── ProductCard.jsx
        └── pages/
            ├── Home.jsx
            ├── ProductDetails.jsx
            ├── Cart.jsx
            ├── Login.jsx
            ├── Register.jsx
            └── Orders.jsx
```

## Run

```bash
npm install
npm run install-all
```

Create `.env` file:

```bash
cd backend
copy .env.example .env
```

Run project:

```bash
cd ..
npm run dev
```

Frontend: http://localhost:5173  
Backend: http://localhost:5000
