import { PrismaClient, UserRole, OperationPhase } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Clean existing data
  await prisma.auditTrail.deleteMany();
  await prisma.photo.deleteMany();
  await prisma.checklist.deleteMany();
  await prisma.claim.deleteMany();
  await prisma.incident.deleteMany();
  await prisma.invoice.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.session.deleteMany();
  await prisma.operation.deleteMany();
  await prisma.certificate.deleteMany();
  await prisma.document.deleteMany();
  await prisma.maintenanceLog.deleteMany();
  await prisma.crew.deleteMany();
  await prisma.vessel.deleteMany();
  await prisma.client.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.setting.deleteMany();
  await prisma.user.deleteMany();
  await prisma.company.deleteMany();

  // Create default company
  const company = await prisma.company.create({
    data: {
      name: 'PETROBIG S.A.',
      legalName: 'PETROBIG S.A.',
      registrationNumber: 'PB-001',
      taxId: 'FR12345678901',
      address: '12 Rue des Consuls',
      city: 'Casablanca',
      country: 'Maroc',
      phone: '+212 5XX XX XX XX',
      email: 'contact@petrobig.ma',
      subscriptionTier: 'enterprise',
      maxUsers: 100,
      maxVessels: 50,
    },
  });

  console.log(`✅ Company created: ${company.name}`);

  // Create users
  const passwordHash = await bcrypt.hash('Admin123!', 12);

  const usersData = [
    { email: 'superadmin@petrobig.ma', firstName: 'Super', lastName: 'Admin', role: 'SUPER_ADMIN' as UserRole },
    { email: 'admin@petrobig.ma', firstName: 'Admin', lastName: 'Principal', role: 'ADMIN' as UserRole },
    { email: 'manager@petrobig.ma', firstName: 'Fleet', lastName: 'Manager', role: 'MANAGER' as UserRole },
    { email: 'rm@petrobig.ma', firstName: 'Responsable', lastName: 'Maritime', role: 'RM' as UserRole },
    { email: 'cmm@petrobig.ma', firstName: 'Commercial', lastName: 'Marine', role: 'CMM' as UserRole },
    { email: 'q@petrobig.ma', firstName: 'QHSE', lastName: 'Officer', role: 'QHSE' as UserRole },
    { email: 'client@petrobig.ma', firstName: 'Client', lastName: 'Demo', role: 'CLIENT' as UserRole },
  ];

  const users = [];
  for (const u of usersData) {
    const user = await prisma.user.create({
      data: {
        ...u,
        passwordHash,
        companyId: company.id,
        emailVerified: true,
        isActive: true,
      },
    });
    users.push(user);
    console.log(`✅ User created: ${user.email} (${user.role})`);
  }

  // Create vessels
  const vesselsData = [
    { name: 'M/T PETROBIG ONE', imoNumber: 'IMO9876543', mmsi: '123456789', flag: 'Panama', vesselType: 'tanker', yearBuilt: 2015, grossTonnage: 12500, deadweight: 18000 },
    { name: 'M/T PETROBIG TWO', imoNumber: 'IMO9876544', mmsi: '123456790', flag: 'Liberia', vesselType: 'tanker', yearBuilt: 2018, grossTonnage: 15000, deadweight: 22000 },
    { name: 'M/T ATLANTIC STAR', imoNumber: 'IMO9876545', mmsi: '123456791', flag: 'Marshall Islands', vesselType: 'tanker', yearBuilt: 2020, grossTonnage: 8500, deadweight: 12000 },
  ];

  const vessels = [];
  for (const v of vesselsData) {
    const vessel = await prisma.vessel.create({
      data: { ...v, companyId: company.id },
    });
    vessels.push(vessel);
    console.log(`✅ Vessel created: ${vessel.name}`);
  }

  // Create client
  const client = await prisma.client.create({
    data: {
      companyId: company.id,
      name: 'BIGTRANS MARITIME',
      legalName: 'BIGTRANS MARITIME S.A.',
      registrationNumber: 'BT-2024-001',
      taxId: 'MA123456789',
      address: '15 Avenue des Forces Armées Royales',
      city: 'Casablanca',
      country: 'Maroc',
      phone: '+212 5XX XX XX XX',
      email: 'contact@bigtrans.ma',
      contactPerson: 'Ahmed Benali',
      contactEmail: 'a.benali@bigtrans.ma',
      paymentTerms: '30 jours',
      creditLimit: 500000,
    },
  });
  console.log(`✅ Client created: ${client.name}`);

  // Create operations at various phases
  const phases: OperationPhase[] = ['DRAFT', 'TECHNICAL_REVIEW', 'GO_APPROVED', 'BUNKERING_IN_PROGRESS', 'DELIVERED', 'BDN_SIGNED', 'OPERATION_CLOSED', 'INVOICED'];

  for (let i = 0; i < phases.length; i++) {
    const phase = phases[i];
    const opNumber = `OP-${20260620}-${String(i + 1).padStart(4, '0')}`;

    const phaseTimestamps: Record<string, Date> = {};
    const phaseIndex = ['DRAFT', 'TECHNICAL_REVIEW', 'GO_APPROVED', 'NOMINATION_RECEIVED', 'OPERATION_OPEN', 'PORT_COORDINATION', 'CUSTOMS_CLEARANCE', 'OPERATION_PLANNED', 'LOADING_COMPLETED', 'PORT_ENTRY', 'PRE_BUNKERING_APPROVED', 'BUNKERING_IN_PROGRESS', 'DELIVERED', 'BDN_SIGNED', 'OPERATION_CLOSED', 'INVOICED', 'ARCHIVED'];

    const currentIdx = phaseIndex.indexOf(phase);
    for (let j = 0; j <= currentIdx; j++) {
      const p = phaseIndex[j];
      if (p) {
        const key = `${p.charAt(0).toLowerCase() + p.slice(1).replace(/_([a-z])/g, (_, c) => c.toUpperCase())}At`
          .replace('technicalReviewAt', 'technicalReviewAt')
          .replace('goApprovedAt', 'goApprovedAt')
          .replace('nominationReceivedAt', 'nominationReceivedAt')
          .replace('operationOpenAt', 'operationOpenAt')
          .replace('portCoordinationAt', 'portCoordinationAt')
          .replace('customsClearanceAt', 'customsClearanceAt')
          .replace('operationPlannedAt', 'operationPlannedAt')
          .replace('loadingCompletedAt', 'loadingCompletedAt')
          .replace('portEntryAt', 'portEntryAt')
          .replace('preBunkeringApprovedAt', 'preBunkeringApprovedAt')
          .replace('bunkeringInProgressAt', 'bunkeringStartedAt')
          .replace('deliveredAt', 'deliveredAt')
          .replace('bdnSignedAt', 'bdnSignedAt')
          .replace('operationClosedAt', 'operationClosedAt')
          .replace('invoicedAt', 'invoicedAt')
          .replace('archivedAt', 'archivedAt');

        const allowedKeys = ['technicalReviewAt', 'goApprovedAt', 'nominationReceivedAt', 'operationOpenAt', 'portCoordinationAt', 'customsClearanceAt', 'operationPlannedAt', 'loadingCompletedAt', 'portEntryAt', 'preBunkeringApprovedAt', 'bunkeringStartedAt', 'deliveredAt', 'bdnSignedAt', 'operationClosedAt', 'invoicedAt', 'archivedAt'];

        if (allowedKeys.includes(key)) {
          phaseTimestamps[key] = new Date(Date.now() - (currentIdx - j) * 3600000);
        }
      }
    }

    const operation = await prisma.operation.create({
      data: {
        companyId: company.id,
        clientId: client.id,
        vesselId: vessels[i % vessels.length]?.id,
        operationNumber: opNumber,
        phase,
        productType: 'MGO',
        quantityRequested: 150 + i * 50,
        quantityDelivered: phaseIndex.indexOf(phase) >= 12 ? 145 + i * 48 : null,
        unit: 'MT',
        flashpoint: 65,
        nominationRef: `NOM-${20260620}-${String(i + 1).padStart(3, '0')}`,
        createdById: users[1]!.id,
        ...phaseTimestamps,
      },
    });
    console.log(`✅ Operation created: ${operation.operationNumber} (${phase})`);
  }

  // Create settings
  const settingsData = [
    { key: 'app.name', value: 'Marine Manager', category: 'general', description: 'Nom de l\'application' },
    { key: 'app.language', value: 'fr', category: 'general', description: 'Langue par défaut' },
    { key: 'app.timezone', value: 'Africa/Casablanca', category: 'general', description: 'Fuseau horaire' },
    { key: 'notifications.email', value: 'true', category: 'notifications', description: 'Notifications par email' },
    { key: 'security.mfa', value: 'false', category: 'security', description: 'Authentification multi-facteurs' },
  ];

  for (const s of settingsData) {
    await prisma.setting.create({ data: s });
  }
  console.log(`✅ Settings created: ${settingsData.length}`);

  console.log('\n🎉 Seed completed successfully!');
  console.log('📧 Default accounts (all passwords: Admin123!):');
  console.log('   superadmin@petrobig.ma (SUPER_ADMIN)');
  console.log('   admin@petrobig.ma (ADMIN)');
  console.log('   manager@petrobig.ma (MANAGER)');
  console.log('   client@petrobig.ma (CLIENT)');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
