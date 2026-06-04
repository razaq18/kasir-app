import { PrismaClient } from '@prisma/client'

import bcrypt           from 'bcryptjs'


const prisma = new PrismaClient()


async function main() {

  const hashed = await bcrypt.hash('admin123', 12)


  // upsert = update jika ada, create jika belum ada

  // Aman dijalankan berkali-kali — tidak akan duplikat

  const admin = await prisma.user.upsert({

    where:  { email: 'admin@kasir.com' },

    update: {},  // jika sudah ada, tidak diupdate

    create: {

      name:     'Admin Utama',

      email:    'admin@kasir.com',

      password: hashed,

      role:     'ADMIN'

    }

  })


  // Seed beberapa meja contoh

  const tables = ['A1','A2','A3','B1','B2','VIP']

  for (const no of tables) {

    await prisma.table.upsert({

      where:  { tableNo: no },

      update: {},

      create: { tableNo: no, capacity: no === 'VIP' ? 8 : 4 }

    })

  }


  console.log('✅ Admin:', admin.email)

  console.log('✅ Meja dibuat:', tables.join(', '))
  const menuData = [

  { name: 'Nasi Goreng',    price: 18000, category: 'Makanan' },

  { name: 'Mie Goreng',     price: 16000, category: 'Makanan' },

  { name: 'Ayam Bakar',     price: 25000, category: 'Makanan' },

  { name: 'Es Teh Manis',   price: 5000,  category: 'Minuman' },

  { name: 'Es Jeruk',       price: 8000,  category: 'Minuman' },

  { name: 'Jus Alpukat',    price: 15000, category: 'Minuman' },

  { name: 'Kerupuk',        price: 3000,  category: 'Lainnya' },

  ]

  for (const m of menuData) {

    await prisma.menu.upsert({

      where:  { id: m.name },   // tidak bisa upsert by name, pakai create saja jika db kosong

      update: {},

      create: { name: m.name, price: m.price, category: m.category }

    })

  }

  // Karena id adalah uuid, kita pakai createMany dengan skipDuplicates

  // Ganti bagian for loop di atas dengan ini (lebih clean):

  await prisma.menu.createMany({

    data: menuData,

    skipDuplicates: true   // skip jika nama sudah ada

  })

  console.log('✅ Menu seeded')
}


main().catch(console.error).finally(() => prisma.$disconnect())