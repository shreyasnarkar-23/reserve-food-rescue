import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding ReServe platform database for Bengaluru, Karnataka...");

  // Clear existing records
  await prisma.feedback.deleteMany();
  await prisma.delivery.deleteMany();
  await prisma.offer.deleteMany();
  await prisma.allocation.deleteMany();
  await prisma.donationItem.deleteMany();
  await prisma.donation.deleteMany();
  await prisma.csrReport.deleteMany();
  await prisma.userBadge.deleteMany();
  await prisma.badge.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.complaint.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.riderProfile.deleteMany();
  await prisma.receiverProfile.deleteMany();
  await prisma.donorProfile.deleteMany();
  await prisma.user.deleteMany();
  await prisma.appSettings.deleteMany();

  const standardPassword = "password123";
  const standardHash = await bcrypt.hash(standardPassword, 10);
  const donorHash = await bcrypt.hash("donor123", 10);
  const receiverHash = await bcrypt.hash("receiver123", 10);
  const riderHash = await bcrypt.hash("rider123", 10);
  const adminHash = await bcrypt.hash("admin123", 10);

  // 1. App Configuration Settings
  await prisma.appSettings.create({
    data: {
      key: "ALGORITHM_WEIGHTS",
      valueJson: JSON.stringify({
        needGap: 0.25,
        vulnerability: 0.2,
        hungerUrgency: 0.2,
        proximity: 0.15,
        reliability: 0.1,
        recentAllocationPenalty: 0.1,
      }),
    },
  });

  await prisma.appSettings.create({
    data: {
      key: "IMPACT_FACTORS",
      valueJson: JSON.stringify({
        co2ePerKgFood: 2.5,
        cityAverageSpeedKmH: 20,
        handlingBufferMinutes: 15,
        minMealsAllocation: 10,
        maxReceiversPerDonation: 4,
      }),
    },
  });

  // 2. Badges
  const badges = await Promise.all([
    prisma.badge.create({
      data: {
        code: "FIRST_DELIVERY",
        title: "First Delivery Hero",
        description: "Successfully transported and handed over your first food rescue run.",
        icon: "Bike",
      },
    }),
    prisma.badge.create({
      data: {
        code: "TEN_DELIVERIES",
        title: "Pillar of the Community",
        description: "Completed 10 verified OTP deliveries across Bengaluru.",
        icon: "Award",
      },
    }),
    prisma.badge.create({
      data: {
        code: "THOUSAND_MEALS",
        title: "1,000 Meals Moved",
        description: "Transported over 1,000 surplus meals to underserved shelters.",
        icon: "Utensils",
      },
    }),
    prisma.badge.create({
      data: {
        code: "NIGHT_HERO",
        title: "Night Hero",
        description: "Answered an emergency late-night rescue call after 9 PM.",
        icon: "Moon",
      },
    }),
    prisma.badge.create({
      data: {
        code: "RELIABLE_HERO",
        title: "Punctuality Legend",
        description: "Maintained a 100% on-time pickup rate for 5 consecutive assignments.",
        icon: "Clock",
      },
    }),
  ]);

  // 3. Admin Account
  const adminUser = await prisma.user.create({
    data: {
      email: "admin@reserve.org",
      passwordHash: adminHash,
      name: "Dr. Arvind Rao",
      phone: "+91 98450 00001",
      role: "ADMIN",
    },
  });

  // 4. Donors (10 Bengaluru venues)
  const donorSeed = [
    {
      email: "donor@reserve.org", // Primary Demo Donor
      passwordHash: donorHash,
      name: "Rajesh Murthy",
      orgName: "The Oberoi Bengaluru",
      orgType: "Hotel",
      phone: "+91 80 2558 5858",
      address: "37-39, MG Road, Yellappa Garden, Bengaluru, Karnataka 560001",
      lat: 12.9754,
      lng: 77.6066,
      fssai: "11223344556677",
      csrEmail: "csr@oberoihotels.com",
    },
    {
      email: "itc@reserve.org",
      passwordHash: standardHash,
      name: "Meenakshi Sundaram",
      orgName: "ITC Gardenia Luxury Hotel",
      orgType: "Hotel",
      phone: "+91 80 2211 9898",
      address: "1, Residency Road, Shanthala Nagar, Ashok Nagar, Bengaluru 560025",
      lat: 12.9678,
      lng: 77.596,
      fssai: "11223344556688",
      csrEmail: "csr.gardenia@itchotels.in",
    },
    {
      email: "mtr@reserve.org",
      passwordHash: standardHash,
      name: "Hemamalini Maiya",
      orgName: "Mavalli Tiffin Room (MTR 1924)",
      orgType: "Restaurant",
      phone: "+91 80 2222 0022",
      address: "14, Lalbagh Road, Mavalli, Bengaluru 560004",
      lat: 12.9553,
      lng: 77.5855,
      fssai: "11223344556699",
      csrEmail: "contact@mtr1924.com",
    },
    {
      email: "vidyarthi@reserve.org",
      passwordHash: standardHash,
      name: "Arun Adiga",
      orgName: "Vidyarthi Bhavan Gandhi Bazaar",
      orgType: "Restaurant",
      phone: "+91 80 2667 7588",
      address: "32, Gandhi Bazaar Main Rd, Basavanagudi, Bengaluru 560004",
      lat: 12.9463,
      lng: 77.5732,
      fssai: "11223344556611",
      csrEmail: "info@vidyarthibhavan.in",
    },
    {
      email: "nagarjuna@reserve.org",
      passwordHash: standardHash,
      name: "Sanjay Reddy",
      orgName: "Nagarjuna Andhra Meals",
      orgType: "Restaurant",
      phone: "+91 80 2521 1999",
      address: "Indiranagar 100ft Road, Defence Colony, Bengaluru 560038",
      lat: 12.9719,
      lng: 77.6412,
      fssai: "11223344556622",
      csrEmail: "contact@nagarjunarestaurants.com",
    },
    {
      email: "a2b@reserve.org",
      passwordHash: standardHash,
      name: "K. Srinivasan",
      orgName: "Adyar Ananda Bhavan Caterers",
      orgType: "Caterer",
      phone: "+91 80 2668 5544",
      address: "Outer Ring Rd, BTM 2nd Stage, Bengaluru 560076",
      lat: 12.9166,
      lng: 77.6101,
      fssai: "11223344556633",
      csrEmail: "catering@a2b.com",
    },
    {
      email: "palacegrounds@reserve.org",
      passwordHash: standardHash,
      name: "Gopalakrishna Raju",
      orgName: "Palace Grounds Royal Ballroom",
      orgType: "Wedding hall",
      phone: "+91 80 2361 7788",
      address: "Jayachamarajendra Art Gallery, Sadashivanagar, Bengaluru 560006",
      lat: 13.0068,
      lng: 77.5813,
      fssai: "11223344556644",
      csrEmail: "weddings@palacegrounds.com",
    },
    {
      email: "infosysmess@reserve.org",
      passwordHash: standardHash,
      name: "Naveen Chandran",
      orgName: "Infosys Oasis Cafeteria",
      orgType: "Corporate cafeteria",
      phone: "+91 80 2852 0261",
      address: "Electronics City Phase 1, Hosur Road, Bengaluru 560100",
      lat: 12.8452,
      lng: 77.6602,
      fssai: "11223344556655",
      csrEmail: "esg@infosys.com",
    },
    {
      email: "iisc@reserve.org",
      passwordHash: standardHash,
      name: "Prof. S. Ranganathan",
      orgName: "IISc Main Campus Hostel Mess",
      orgType: "Hostel mess",
      phone: "+91 80 2293 2001",
      address: "CV Raman Rd, Malleshwaram, Bengaluru 560012",
      lat: 13.0219,
      lng: 77.5671,
      fssai: "11223344556666",
      csrEmail: "mess.chair@iisc.ac.in",
    },
    {
      email: "forumsouth@reserve.org",
      passwordHash: standardHash,
      name: "Deepak Chawla",
      orgName: "Forum South Bengaluru Food Court",
      orgType: "Canteen",
      phone: "+91 80 6799 4444",
      address: "Konanakunte Cross, Kanakapura Rd, Bengaluru 560062",
      lat: 12.8876,
      lng: 77.5562,
      fssai: "11223344556600",
      csrEmail: "ops@forumsouth.com",
    },
  ];

  const createdDonors = [];
  for (const d of donorSeed) {
    const user = await prisma.user.create({
      data: {
        email: d.email,
        passwordHash: d.passwordHash,
        name: d.name,
        phone: d.phone,
        role: "DONOR",
      },
    });

    const profile = await prisma.donorProfile.create({
      data: {
        userId: user.id,
        organizationName: d.orgName,
        organizationType: d.orgType,
        contactPerson: d.name,
        email: d.email,
        phone: d.phone,
        address: d.address,
        latitude: d.lat,
        longitude: d.lng,
        fssaiLicense: d.fssai,
        csrContactEmail: d.csrEmail,
        isVerified: true,
      },
    });
    createdDonors.push(profile);
  }

  // 5. Receivers (15 verified Bengaluru NGOs & Shelters)
  const receiverSeed = [
    {
      email: "receiver@reserve.org", // Primary Demo Receiver
      passwordHash: receiverHash,
      lead: "Sister Clara D'Souza",
      orgName: "Sneha Care Children Home",
      orgType: "Orphanage",
      address: "8th Block, Koramangala, Bengaluru 560095",
      lat: 12.9352,
      lng: 77.6245,
      headcount: 78,
      adults: 8,
      children: 70,
      elderly: 0,
      diet: "VEGETARIAN",
      capacityKg: 80,
      night: true,
      vehicle: true,
      reliability: 0.98,
    },
    {
      email: "karunashraya@reserve.org",
      passwordHash: standardHash,
      lead: "Dr. Mathew Cherian",
      orgName: "Karunashraya Hospice & Shelter",
      orgType: "Shelter",
      address: "Old Airport Road, Varthur Main Rd, Kundalahalli, Bengaluru 560037",
      lat: 12.9592,
      lng: 77.7126,
      headcount: 65,
      adults: 15,
      children: 0,
      elderly: 50,
      diet: "VEGETARIAN",
      capacityKg: 90,
      night: true,
      vehicle: true,
      reliability: 0.95,
    },
    {
      email: "ashakiran@reserve.org",
      passwordHash: standardHash,
      lead: "Savitha Murthy",
      orgName: "Asha Kiran Orphanage",
      orgType: "Orphanage",
      address: "4th Block, Jayanagar, Bengaluru 560011",
      lat: 12.9298,
      lng: 77.5838,
      headcount: 50,
      adults: 5,
      children: 45,
      elderly: 0,
      diet: "VEGETARIAN",
      capacityKg: 60,
      night: false,
      vehicle: false,
      reliability: 0.92,
    },
    {
      email: "nightingale@reserve.org",
      passwordHash: standardHash,
      lead: "Radha Krishnaswamy",
      orgName: "Nightingales Elders Care Home",
      orgType: "Old Age Home",
      address: "17th Cross, Malleshwaram West, Bengaluru 560055",
      lat: 13.0031,
      lng: 77.5685,
      headcount: 45,
      adults: 5,
      children: 0,
      elderly: 40,
      diet: "VEGETARIAN",
      capacityKg: 50,
      night: false,
      vehicle: false,
      reliability: 0.96,
    },
    {
      email: "boscomane@reserve.org",
      passwordHash: standardHash,
      lead: "Fr. Edward Thomas",
      orgName: "BOSCO Mane Destitute Youth Shelter",
      orgType: "Shelter",
      address: "Chamrajpet 1st Main Rd, Bengaluru 560018",
      lat: 12.9587,
      lng: 77.5654,
      headcount: 60,
      adults: 10,
      children: 50,
      elderly: 0,
      diet: "NON_VEGETARIAN",
      capacityKg: 75,
      night: true,
      vehicle: true,
      reliability: 0.97,
    },
    {
      email: "shantiseva@reserve.org",
      passwordHash: standardHash,
      lead: "Munawar Pasha",
      orgName: "Shanti Seva Community Kitchen",
      orgType: "Community Center",
      address: "Broadway Road, Shivajinagar, Bengaluru 560051",
      lat: 12.9866,
      lng: 77.6042,
      headcount: 110,
      adults: 70,
      children: 30,
      elderly: 10,
      diet: "NON_VEGETARIAN",
      capacityKg: 120,
      night: true,
      vehicle: true,
      reliability: 0.94,
    },
    {
      email: "infantjesus@reserve.org",
      passwordHash: standardHash,
      lead: "Sister Maria Goretti",
      orgName: "Infant Jesus Child Welfare Center",
      orgType: "Orphanage",
      address: "Viveknagar Main Road, Bengaluru 560047",
      lat: 12.9515,
      lng: 77.6255,
      headcount: 55,
      adults: 5,
      children: 50,
      elderly: 0,
      diet: "VEGETARIAN",
      capacityKg: 65,
      night: false,
      vehicle: false,
      reliability: 0.91,
    },
    {
      email: "stmarys@reserve.org",
      passwordHash: standardHash,
      lead: "Rev. David Joseph",
      orgName: "St. Mary's Shelter for Destitute Men",
      orgType: "Shelter",
      address: "Someshwara Temple Rd, Ulsoor, Bengaluru 560008",
      lat: 12.9818,
      lng: 77.6288,
      headcount: 40,
      adults: 35,
      children: 0,
      elderly: 5,
      diet: "NON_VEGETARIAN",
      capacityKg: 50,
      night: true,
      vehicle: false,
      reliability: 0.89,
    },
    {
      email: "samarthanam@reserve.org",
      passwordHash: standardHash,
      lead: "Mahantesh G. Kivadasannavar",
      orgName: "Samarthanam Trust for the Disabled",
      orgType: "Shelter",
      address: "CA Site No. 11, 17th Cross, Sector 4, HSR Layout, Bengaluru 560102",
      lat: 12.9116,
      lng: 77.6389,
      headcount: 85,
      adults: 60,
      children: 20,
      elderly: 5,
      diet: "VEGETARIAN",
      capacityKg: 100,
      night: true,
      vehicle: true,
      reliability: 0.98,
    },
    {
      email: "sparsh@reserve.org",
      passwordHash: standardHash,
      lead: "Dr. Shailaja V.",
      orgName: "Sparsh Child Nutrition Center",
      orgType: "Orphanage",
      address: "Bannerghatta Main Rd, Hulimavu, Bengaluru 560076",
      lat: 12.8798,
      lng: 77.5968,
      headcount: 45,
      adults: 5,
      children: 40,
      elderly: 0,
      diet: "VEGETARIAN",
      capacityKg: 55,
      night: false,
      vehicle: false,
      reliability: 0.93,
    },
    {
      email: "navajeevana@reserve.org",
      passwordHash: standardHash,
      lead: "K. Venkatesh",
      orgName: "Navajeevana Slum Children Welfare",
      orgType: "Community Center",
      address: "1st Block, Rajajinagar, Bengaluru 560010",
      lat: 12.9982,
      lng: 77.5531,
      headcount: 70,
      adults: 20,
      children: 45,
      elderly: 5,
      diet: "VEGETARIAN",
      capacityKg: 80,
      night: true,
      vehicle: true,
      reliability: 0.94,
    },
    {
      email: "grace@reserve.org",
      passwordHash: standardHash,
      lead: "Elizabeth George",
      orgName: "Grace Senior Living Sanctuary",
      orgType: "Old Age Home",
      address: "Immidahalli Main Road, Whitefield, Bengaluru 560066",
      lat: 12.9698,
      lng: 77.7499,
      headcount: 35,
      adults: 5,
      children: 0,
      elderly: 30,
      diet: "VEGETARIAN",
      capacityKg: 45,
      night: false,
      vehicle: false,
      reliability: 0.95,
    },
    {
      email: "ashwini@reserve.org",
      passwordHash: standardHash,
      lead: "Ramesh Nayak",
      orgName: "Ashwini Destitute Night Shelter",
      orgType: "Shelter",
      address: "Pipeline Road, Yeshwanthpur, Bengaluru 560022",
      lat: 13.0234,
      lng: 77.5489,
      headcount: 50,
      adults: 45,
      children: 0,
      elderly: 5,
      diet: "NON_VEGETARIAN",
      capacityKg: 60,
      night: true,
      vehicle: false,
      reliability: 0.9,
    },
    {
      email: "vatsalya@reserve.org",
      passwordHash: standardHash,
      lead: "Girija Shankar",
      orgName: "Vatsalya Children Haven",
      orgType: "Orphanage",
      address: "Bull Temple Road, Basavanagudi, Bengaluru 560019",
      lat: 12.9421,
      lng: 77.5684,
      headcount: 60,
      adults: 10,
      children: 50,
      elderly: 0,
      diet: "VEGETARIAN",
      capacityKg: 70,
      night: false,
      vehicle: true,
      reliability: 0.96,
    },
    {
      email: "jeevaraksha@reserve.org",
      passwordHash: standardHash,
      lead: "Syed Tanveer",
      orgName: "Jeeva Raksha Urban Welfare Kitchen",
      orgType: "Community Center",
      address: "Bellary Road, Ganganagar, Hebbal, Bengaluru 560032",
      lat: 13.0289,
      lng: 77.5912,
      headcount: 90,
      adults: 60,
      children: 20,
      elderly: 10,
      diet: "NON_VEGETARIAN",
      capacityKg: 100,
      night: true,
      vehicle: true,
      reliability: 0.93,
    },
  ];

  const createdReceivers = [];
  for (const r of receiverSeed) {
    const user = await prisma.user.create({
      data: {
        email: r.email,
        passwordHash: r.passwordHash,
        name: r.lead,
        phone: "+91 98450 11111",
        role: "RECEIVER",
      },
    });

    const profile = await prisma.receiverProfile.create({
      data: {
        userId: user.id,
        organizationName: r.orgName,
        organizationType: r.orgType,
        contactPerson: r.lead,
        address: r.address,
        latitude: r.lat,
        longitude: r.lng,
        headcount: r.headcount,
        adultsCount: r.adults,
        childrenCount: r.children,
        elderlyCount: r.elderly,
        dietaryConstraint: r.diet,
        storageCapacityKg: r.capacityKg,
        acceptingHoursStart: "07:30",
        acceptingHoursEnd: "22:00",
        canAcceptAtNight: r.night,
        hasOwnVehicle: r.vehicle,
        status: "ACCEPTING",
        verificationStatus: "VERIFIED",
        reliabilityScore: r.reliability,
      },
    });
    createdReceivers.push(profile);
  }

  // 6. Delivery Partners (8 riders)
  const riderSeed = [
    {
      email: "rider@reserve.org", // Primary Demo Rider
      passwordHash: riderHash,
      name: "Vikram Reddy",
      phone: "+91 98450 77701",
      partnerType: "VOLUNTEER",
      vehicleType: "BIKE",
      maxCapacityKg: 25.0,
      serviceRadiusKm: 15.0,
      lat: 12.9716,
      lng: 77.5946,
      points: 480,
    },
    {
      email: "pooja@reserve.org",
      passwordHash: standardHash,
      name: "Pooja Sharma",
      phone: "+91 98450 77702",
      partnerType: "VOLUNTEER",
      vehicleType: "BIKE",
      maxCapacityKg: 20.0,
      serviceRadiusKm: 12.0,
      lat: 12.9352,
      lng: 77.6245,
      points: 320,
    },
    {
      email: "suresh@reserve.org",
      passwordHash: standardHash,
      name: "Suresh Gowda",
      phone: "+91 98450 77703",
      partnerType: "NGO_DRIVER",
      vehicleType: "VAN",
      maxCapacityKg: 150.0,
      serviceRadiusKm: 25.0,
      lat: 12.9592,
      lng: 77.7126,
      points: 750,
    },
    {
      email: "karthik@reserve.org",
      passwordHash: standardHash,
      name: "Karthik Raman",
      phone: "+91 98450 77704",
      partnerType: "VOLUNTEER",
      vehicleType: "BIKE",
      maxCapacityKg: 20.0,
      serviceRadiusKm: 10.0,
      lat: 12.9678,
      lng: 77.596,
      points: 210,
    },
    {
      email: "farhan@reserve.org",
      passwordHash: standardHash,
      name: "Farhan Ahmed",
      phone: "+91 98450 77705",
      partnerType: "VOLUNTEER",
      vehicleType: "CAR",
      maxCapacityKg: 60.0,
      serviceRadiusKm: 20.0,
      lat: 12.9866,
      lng: 77.6042,
      points: 540,
    },
    {
      email: "ananya@reserve.org",
      passwordHash: standardHash,
      name: "Ananya Rao",
      phone: "+91 98450 77706",
      partnerType: "VOLUNTEER",
      vehicleType: "BIKE",
      maxCapacityKg: 18.0,
      serviceRadiusKm: 12.0,
      lat: 12.9166,
      lng: 77.6101,
      points: 290,
    },
    {
      email: "manjunath@reserve.org",
      passwordHash: standardHash,
      name: "Manjunath Swamy",
      phone: "+91 98450 77707",
      partnerType: "PAID_RIDER",
      vehicleType: "BIKE",
      maxCapacityKg: 30.0,
      serviceRadiusKm: 18.0,
      lat: 13.0068,
      lng: 77.5813,
      points: 620,
    },
    {
      email: "divya@reserve.org",
      passwordHash: standardHash,
      name: "Divya Krishnan",
      phone: "+91 98450 77708",
      partnerType: "VOLUNTEER",
      vehicleType: "BIKE",
      maxCapacityKg: 20.0,
      serviceRadiusKm: 15.0,
      lat: 12.9463,
      lng: 77.5732,
      points: 410,
    },
  ];

  const createdRiders = [];
  for (const rd of riderSeed) {
    const user = await prisma.user.create({
      data: {
        email: rd.email,
        passwordHash: rd.passwordHash,
        name: rd.name,
        phone: rd.phone,
        role: "DELIVERY_PARTNER",
      },
    });

    const profile = await prisma.riderProfile.create({
      data: {
        userId: user.id,
        name: rd.name,
        phone: rd.phone,
        partnerType: rd.partnerType,
        vehicleType: rd.vehicleType,
        maxCapacityKg: rd.maxCapacityKg,
        serviceRadiusKm: rd.serviceRadiusKm,
        isAvailable: true,
        currentLatitude: rd.lat,
        currentLongitude: rd.lng,
        points: rd.points,
        verificationStatus: "VERIFIED",
      },
    });
    createdRiders.push(profile);

    // Assign badges
    await prisma.userBadge.create({
      data: {
        userId: user.id,
        badgeId: badges[0].id, // FIRST_DELIVERY
      },
    });
    if (rd.points >= 400) {
      await prisma.userBadge.create({
        data: {
          userId: user.id,
          badgeId: badges[1].id, // TEN_DELIVERIES
        },
      });
      await prisma.userBadge.create({
        data: {
          userId: user.id,
          badgeId: badges[2].id, // THOUSAND_MEALS
        },
      });
    }
  }

  // 7. Seed 60 Days of Historical Activity & Deliveries
  console.log("📦 Generating 60 days of historical donations, allocations, and verified deliveries...");

  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;

  // Let's create 35 historical completed donations and 3 live active donations
  for (let i = 1; i <= 35; i++) {
    const donor = createdDonors[i % createdDonors.length];
    const receiver = createdReceivers[(i * 3) % createdReceivers.length];
    const rider = createdRiders[i % createdRiders.length];

    const daysAgo = Math.floor((i * 60) / 35);
    const createdAt = new Date(now - daysAgo * dayMs - 4 * 3600 * 1000);
    const cookedAt = new Date(createdAt.getTime() - 2 * 3600 * 1000);
    const packedAt = new Date(createdAt.getTime() - 1 * 3600 * 1000);
    const expiresAt = new Date(cookedAt.getTime() + 4 * 3600 * 1000);

    const mealCount = 40 + (i % 6) * 15;
    const weightKg = Math.round((mealCount * 0.38) * 10) / 10;

    const donation = await prisma.donation.create({
      data: {
        donorId: donor.id,
        status: "COMPLETED",
        cookedAt,
        packedAt,
        storageCondition: i % 2 === 0 ? "HOT_HELD" : "ROOM_TEMPERATURE",
        packagingAvailable: true,
        pickupAddress: donor.address,
        pickupLatitude: donor.latitude,
        pickupLongitude: donor.longitude,
        pickupWindowStart: createdAt,
        pickupWindowEnd: new Date(createdAt.getTime() + 2 * 3600 * 1000),
        expiresAt,
        deliveryPreference: "VOLUNTEER",
        totalServingsEstimated: mealCount,
        totalWeightKg: weightKg,
        safetyChecklistConfirmed: true,
        createdAt,
        updatedAt: new Date(createdAt.getTime() + 2 * 3600 * 1000),
      },
    });

    await prisma.donationItem.create({
      data: {
        donationId: donation.id,
        foodName: i % 2 === 0 ? "Vegetable Biryani & Sambar" : "Phulka Roti & Mixed Veg Gravy",
        category: i % 2 === 0 ? "RICE_BIRYANI" : "ROTI_BREAD",
        quantity: Math.round(weightKg * 0.7),
        unit: "KILOGRAMS",
        dietaryType: "VEGETARIAN",
        servingsEstimated: mealCount,
        weightKg,
      },
    });

    const allocation = await prisma.allocation.create({
      data: {
        donationId: donation.id,
        receiverId: receiver.id,
        allocatedMeals: mealCount,
        priorityScore: 0.84,
        scoreBreakdownJson: JSON.stringify({
          needGap: 0.9,
          vulnerability: 0.85,
          hungerUrgency: 0.8,
          proximity: 0.82,
          reliability: 0.95,
          recentAllocationPenalty: 0.0,
        }),
        explanationJson: JSON.stringify({
          summary: "Top-ranked eligible shelter with critical need gap",
          highlights: [`High demographic vulnerability`, `Transit time under 25 mins`],
          donorMessage: `${receiver.organizationName} was allocated ${mealCount} servings.`,
        }),
        status: "ACCEPTED",
        createdAt: new Date(createdAt.getTime() + 5 * 60 * 1000),
      },
    });

    await prisma.offer.create({
      data: {
        allocationId: allocation.id,
        receiverId: receiver.id,
        status: "ACCEPTED",
        expiresAt: new Date(createdAt.getTime() + 15 * 60 * 1000),
        respondedAt: new Date(createdAt.getTime() + 8 * 60 * 1000),
        createdAt: new Date(createdAt.getTime() + 5 * 60 * 1000),
      },
    });

    const delivery = await prisma.delivery.create({
      data: {
        allocationId: allocation.id,
        donationId: donation.id,
        receiverId: receiver.id,
        riderId: rider.id,
        status: "DELIVERED",
        pickupOtp: "4829",
        dropoffOtp: "7193",
        pickupOtpAttempts: 1,
        dropoffOtpAttempts: 1,
        pickedUpAt: new Date(createdAt.getTime() + 25 * 60 * 1000),
        deliveredAt: new Date(createdAt.getTime() + 55 * 60 * 1000),
        distanceKm: 4.2,
        createdAt: new Date(createdAt.getTime() + 10 * 60 * 1000),
      },
    });

    await prisma.feedback.create({
      data: {
        deliveryId: delivery.id,
        actualMealsServed: mealCount,
        foodQualityRating: 5,
        spoiledFoodIssue: false,
        shortQuantityIssue: false,
        lateDeliveryIssue: false,
        comments: "Excellent hot food condition. Beneficiaries appreciated the fresh meal.",
        submittedAt: new Date(createdAt.getTime() + 75 * 60 * 1000),
      },
    });
  }

  // 8. Create 3 Active In-Progress Live Donations for Evaluation
  console.log("⚡ Creating live active donations for demo evaluation...");

  // Active 1: Oberoi (Demo Donor) -> Matched with Sneha Care (Demo Receiver)
  const activeDonation1 = await prisma.donation.create({
    data: {
      donorId: createdDonors[0].id, // The Oberoi
      status: "MATCHED",
      cookedAt: new Date(now - 45 * 60 * 1000),
      packedAt: new Date(now - 25 * 60 * 1000),
      storageCondition: "HOT_HELD",
      packagingAvailable: true,
      pickupAddress: createdDonors[0].address,
      pickupLatitude: createdDonors[0].latitude,
      pickupLongitude: createdDonors[0].longitude,
      pickupWindowStart: new Date(now - 15 * 60 * 1000),
      pickupWindowEnd: new Date(now + 90 * 60 * 1000),
      expiresAt: new Date(now + 3 * 3600 * 1000),
      deliveryPreference: "VOLUNTEER",
      totalServingsEstimated: 120,
      totalWeightKg: 38.5,
      safetyChecklistConfirmed: true,
    },
  });

  await prisma.donationItem.create({
    data: {
      donationId: activeDonation1.id,
      foodName: "Vegetarian Hyderabadi Dum Biryani",
      category: "RICE_BIRYANI",
      quantity: 25.0,
      unit: "KILOGRAMS",
      dietaryType: "VEGETARIAN",
      servingsEstimated: 90,
      weightKg: 25.0,
    },
  });

  await prisma.donationItem.create({
    data: {
      donationId: activeDonation1.id,
      foodName: "Dal Makhani & Paneer Gravy",
      category: "DAL_GRAVY",
      quantity: 13.5,
      unit: "LITRES",
      dietaryType: "VEGETARIAN",
      servingsEstimated: 75,
      weightKg: 13.5,
    },
  });

  const alloc1 = await prisma.allocation.create({
    data: {
      donationId: activeDonation1.id,
      receiverId: createdReceivers[0].id, // Sneha Care
      allocatedMeals: 78,
      priorityScore: 0.94,
      scoreBreakdownJson: JSON.stringify({
        needGap: 1.0,
        vulnerability: 0.95,
        hungerUrgency: 0.9,
        proximity: 0.88,
        reliability: 0.98,
        recentAllocationPenalty: 0.0,
      }),
      explanationJson: JSON.stringify({
        summary: "Top Priority: High demographic vulnerability (70 children) with unmet dinner gap",
        highlights: [
          "70 orphan children waiting for evening dinner",
          "Short transit distance of 3.8 km ensures arrival within safe thermal limits",
          "Zero food allocations in the last 48 hours (Fairness prioritized)",
        ],
        donorMessage: "Sneha Care Children Home was prioritized to provide hot dinner for 70 children.",
      }),
      status: "ACCEPTED",
    },
  });

  await prisma.offer.create({
    data: {
      allocationId: alloc1.id,
      receiverId: createdReceivers[0].id,
      status: "ACCEPTED",
      expiresAt: new Date(now + 10 * 60 * 1000),
      respondedAt: new Date(now - 10 * 60 * 1000),
    },
  });

  await prisma.delivery.create({
    data: {
      allocationId: alloc1.id,
      donationId: activeDonation1.id,
      receiverId: createdReceivers[0].id,
      riderId: createdRiders[0].id, // Vikram Reddy (Demo Rider)
      status: "EN_ROUTE_TO_PICKUP",
      pickupOtp: "3941",
      dropoffOtp: "8205",
      distanceKm: 3.8,
    },
  });

  // Active 2: ITC Gardenia -> Pending match/offer
  const activeDonation2 = await prisma.donation.create({
    data: {
      donorId: createdDonors[1].id,
      status: "MATCHED",
      cookedAt: new Date(now - 30 * 60 * 1000),
      packedAt: new Date(now - 15 * 60 * 1000),
      storageCondition: "HOT_HELD",
      packagingAvailable: true,
      pickupAddress: createdDonors[1].address,
      pickupLatitude: createdDonors[1].latitude,
      pickupLongitude: createdDonors[1].longitude,
      pickupWindowStart: new Date(now - 10 * 60 * 1000),
      pickupWindowEnd: new Date(now + 60 * 60 * 1000),
      expiresAt: new Date(now + 2 * 3600 * 1000),
      deliveryPreference: "VOLUNTEER",
      totalServingsEstimated: 65,
      totalWeightKg: 22.0,
      safetyChecklistConfirmed: true,
    },
  });

  await prisma.donationItem.create({
    data: {
      donationId: activeDonation2.id,
      foodName: "Steamed Sona Masoori Rice & Sambar",
      category: "RICE_BIRYANI",
      quantity: 15.0,
      unit: "KILOGRAMS",
      dietaryType: "VEGETARIAN",
      servingsEstimated: 55,
      weightKg: 15.0,
    },
  });

  const alloc2 = await prisma.allocation.create({
    data: {
      donationId: activeDonation2.id,
      receiverId: createdReceivers[1].id, // Karunashraya
      allocatedMeals: 50,
      priorityScore: 0.89,
      scoreBreakdownJson: JSON.stringify({
        needGap: 0.85,
        vulnerability: 0.9,
        hungerUrgency: 0.85,
        proximity: 0.75,
        reliability: 0.95,
        recentAllocationPenalty: 0.0,
      }),
      explanationJson: JSON.stringify({
        summary: "Karunashraya Hospice matched for 50 senior patients",
        highlights: ["High elderly vulnerability", "Dietary match verified"],
        donorMessage: "Karunashraya hospice senior ward matched.",
      }),
      status: "OFFERED",
    },
  });

  await prisma.offer.create({
    data: {
      allocationId: alloc2.id,
      receiverId: createdReceivers[1].id,
      status: "PENDING",
      expiresAt: new Date(now + 8 * 60 * 1000), // 8 mins left to accept
    },
  });

  // 9. Create Branded CSR Impact Reports for Donors
  console.log("📄 Creating certified CSR reports with cryptographic audit hashes...");

  await prisma.csrReport.create({
    data: {
      reportId: "CSR-2026-DEMO-001",
      donorId: createdDonors[0].id, // The Oberoi
      startDate: new Date(now - 60 * dayMs),
      endDate: new Date(now),
      totalMeals: 1420,
      peopleFed: 1780,
      foodKgSaved: 568.0,
      co2eAvoidedKg: 1420.0,
      receiversServedCount: 6,
      verifiedDeliveriesCount: 28,
      reportHash: "a9f8e4b2d1c7e638290f145b8823c91e774df28941bc3098e72fae91244e8bc1",
    },
  });

  await prisma.csrReport.create({
    data: {
      reportId: "CSR-2026-DEMO-002",
      donorId: createdDonors[1].id, // ITC Gardenia
      startDate: new Date(now - 30 * dayMs),
      endDate: new Date(now),
      totalMeals: 850,
      peopleFed: 1020,
      foodKgSaved: 340.0,
      co2eAvoidedKg: 850.0,
      receiversServedCount: 4,
      verifiedDeliveriesCount: 16,
      reportHash: "f3c9e2b1d7a8c439810f245a9934d82f885ea39052cd4109f83ea01255f99cd2",
    },
  });

  console.log("✅ Seed database setup completed successfully!");
  console.log("------------------------------------------------------------------");
  console.log("🔑 DEMO LOGIN CREDENTIALS:");
  console.log("1. Food Donor:        donor@reserve.org       / donor123");
  console.log("2. Receiver Shelter:  receiver@reserve.org    / receiver123");
  console.log("3. Volunteer Rider:   rider@reserve.org       / rider123");
  console.log("4. Platform Admin:    admin@reserve.org       / admin123");
  console.log("------------------------------------------------------------------");
}

main()
  .catch((e) => {
    console.error("❌ Seed script failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
