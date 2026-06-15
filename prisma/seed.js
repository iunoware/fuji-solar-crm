const { PrismaClient } = require('@prisma/client')
const { PrismaPg }     = require('@prisma/adapter-pg')
const pg               = require('pg')
require('dotenv').config()

const pool    = new pg.Pool({ connectionString: process.env.DATABASE_URL })
const adapter = new PrismaPg(pool)
const prisma  = new PrismaClient({ adapter })

async function main() {

  // 1. Create cities
  const chennai = await prisma.city.upsert({
    where:  { name: 'Chennai' },
    update: {},
    create: { name: 'Chennai', isActive: true },
  })

  const madurai = await prisma.city.upsert({
    where:  { name: 'Madurai' },
    update: {},
    create: { name: 'Madurai', isActive: true },
  })

  console.log('✅ Cities created')

  // 2. Create users
  await prisma.user.upsert({
    where:  { email: 'admin@fujisolar.in' },
    update: {},
    create: {
      name:         'Super Admin',
      email:        'admin@fujisolar.in',
      passwordHash: 'admin123',
      role:         'SUPER_ADMIN',
      isActive:     true,
    },
  })

  await prisma.user.upsert({
    where:  { email: 'rep.chennai@fujisolar.in' },
    update: {},
    create: {
      name:         'Chennai Rep',
      email:        'rep.chennai@fujisolar.in',
      phone:        '9000000001',
      passwordHash: 'rep123',
      role:         'CITY_ADMIN',
      cityId:       chennai.id,
      isActive:     true,
    },
  })

  await prisma.user.upsert({
    where:  { email: 'rep.madurai@fujisolar.in' },
    update: {},
    create: {
      name:         'Madurai Rep',
      email:        'rep.madurai@fujisolar.in',
      phone:        '9000000002',
      passwordHash: 'rep123',
      role:         'CITY_ADMIN',
      cityId:       madurai.id,
      isActive:     true,
    },
  })

  console.log('✅ Users created')

  // 3. Document checklist
  const docs = [
    { name: 'Aadhaar Card',        inputType: 'TEXT',   isRequired: true  },
    { name: 'EB Bill',             inputType: 'TEXT',   isRequired: true  },
    { name: 'Site Photo',          inputType: 'TEXT',   isRequired: true  },
    { name: 'Net Metering Form',   inputType: 'TEXT',   isRequired: false },
    { name: 'Subsidy Application', inputType: 'TEXT',   isRequired: false },
    { name: 'Sanction Load (kW)',  inputType: 'NUMBER', isRequired: true  },
    { name: 'Roof Type',           inputType: 'TEXT',   isRequired: false },
    { name: 'Installation Date',   inputType: 'DATE',   isRequired: false },
  ]

  for (const doc of docs) {
    await prisma.documentMaster.create({ data: doc })
  }

  console.log('✅ Document checklist created')

  // 4. Material master
  const materials = [
    { systemKw: 2,  materialName: 'Solar Panel (500W)',    quantity: 4,   unit: 'pcs'   },
    { systemKw: 2,  materialName: 'String Inverter (2kW)', quantity: 1,   unit: 'pcs'   },
    { systemKw: 2,  materialName: 'MC4 Connector',         quantity: 10,  unit: 'pairs' },
    { systemKw: 2,  materialName: 'DC Cable',              quantity: 30,  unit: 'mtr'   },
    { systemKw: 2,  materialName: 'Mounting Structure',    quantity: 1,   unit: 'set'   },
    { systemKw: 5,  materialName: 'Solar Panel (500W)',    quantity: 10,  unit: 'pcs'   },
    { systemKw: 5,  materialName: 'String Inverter (5kW)', quantity: 1,   unit: 'pcs'   },
    { systemKw: 5,  materialName: 'MC4 Connector',         quantity: 20,  unit: 'pairs' },
    { systemKw: 5,  materialName: 'DC Cable',              quantity: 60,  unit: 'mtr'   },
    { systemKw: 5,  materialName: 'Mounting Structure',    quantity: 1,   unit: 'set'   },
    { systemKw: 10, materialName: 'Solar Panel (500W)',    quantity: 20,  unit: 'pcs'   },
    { systemKw: 10, materialName: 'String Inverter (10kW)',quantity: 1,   unit: 'pcs'   },
    { systemKw: 10, materialName: 'MC4 Connector',         quantity: 40,  unit: 'pairs' },
    { systemKw: 10, materialName: 'DC Cable',              quantity: 100, unit: 'mtr'   },
    { systemKw: 10, materialName: 'Mounting Structure',    quantity: 2,   unit: 'set'   },
  ]

  await prisma.materialMaster.createMany({ data: materials })

  console.log('✅ Material master created')
  console.log('')
  console.log('🎉 Seed complete!')
  console.log('   Admin:        admin@fujisolar.in')
  console.log('   Chennai Rep:  rep.chennai@fujisolar.in')
  console.log('   Madurai Rep:  rep.madurai@fujisolar.in')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())