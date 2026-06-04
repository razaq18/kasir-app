import express    from 'express'
import cors       from 'cors'
import dotenv     from 'dotenv'
import authRoutes from './routes/auth.routes.js'
import menuRoutes  from './routes/menu.routes.js'
import tableRoutes from './routes/table.routes.js'
import orderRoutes from './routes/order.routes.js'
import adminRoutes from './routes/admin.routes.js'
import { errorHandler } from './middleware/error.middleware.js'

dotenv.config()  // HARUS dipanggil paling atas sebelum pakai process.env


const app = express()


// Middleware global

app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }))
app.use(express.json())        // parse JSON body — wajib ada
app.use(express.urlencoded({ extended: true }))  // parse form body


// Routes

app.use('/api/auth', authRoutes)

// Nanti tambahkan: app.use('/api/menus', menuRoutes)

// Nanti tambahkan: app.use('/api/orders', orderRoutes)


// Health check

app.get('/', (req, res) => res.json({ status: 'ok', db: 'MySQL' }))
app.use('/api/menus', menuRoutes)
app.use('/api/tables', tableRoutes)
app.use('/api/orders', orderRoutes)
app.use('/api/admin', adminRoutes)

const PORT = process.env.PORT || 3000

app.listen(PORT, () => console.log(`🐬 Server MySQL di http://localhost:${PORT}`))

app.use(errorHandler)