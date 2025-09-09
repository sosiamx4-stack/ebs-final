const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting database seeding with realistic data...");

  // Create admin users
  const adminPassword = await bcrypt.hash("admin123", 10);
  const editorPassword = await bcrypt.hash("editor123", 10);

  const adminUser = await prisma.user.upsert({
    where: { email: "admin@ethiopianEBIMS.org" },
    update: {},
    create: {
      email: "admin@ethiopianEBIMS.org",
      password: adminPassword,
      firstName: "Dawit",
      lastName: "Tekle",
      role: "SUPER_ADMIN",
    },
  });

  const editorUser = await prisma.user.upsert({
    where: { email: "editor@ethiopianEBIMS.org" },
    update: {},
    create: {
      email: "editor@ethiopianEBIMS.org",
      password: editorPassword,
      firstName: "Meron",
      lastName: "Haile",
      role: "ADMIN",
    },
  });

  // Create realistic home page content
  await prisma.homePageContent.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      bannerHeadline: "Welcome to Ethiopian EBIMS Society",
      bannerIntro:
        "Advancing Ethiopia's construction industry through Building Information Modeling technology, education, and collaboration.",
      introVideoUrl: "https://www.youtube.com/watch?v=ggGwxqeqxzw",
      introVideoCaption:
        "Discover how Ethiopian EBIMS Society is transforming construction in Ethiopia",
      EBIMSVideoUrl: "https://www.youtube.com/watch?v=yY6PX_qNdQg",
      EBIMSVideoCaption:
        "What is EBIMS? Understanding Building Information Modeling in 2 minutes",
    },
  });

  // Create realistic about us content
  await prisma.aboutUsContent.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      storyHeadline: "Transforming Ethiopia's Construction Industry",
      storyContent:
        "Founded in 2020, the Ethiopian EBIMS Society emerged from a vision to modernize Ethiopia's construction sector through digital transformation. Our founding members, comprising architects, engineers, and construction professionals, recognized the urgent need to bridge the technology gap in our industry. We started with a small group of passionate professionals and have grown into a nationwide community of over 500 members.",
      visionContent:
        "To position Ethiopia as a leader in digital construction technologies across Africa, creating a sustainable and innovative built environment that serves our growing population and economy.",
      missionContent:
        "We advance Ethiopia's construction industry by promoting EBIMS adoption, providing world-class training, facilitating knowledge sharing, and fostering collaboration between industry stakeholders, academia, and government institutions.",
      EBIMSDescription:
        "Building Information Modeling (EBIMS) is a digital process that creates intelligent 3D models containing rich data about every aspect of a building project. From design and construction to operation and maintenance, EBIMS enables better collaboration, reduces errors, saves time and costs, and improves project outcomes.",
      EBIMSLearnMoreUrl: "https://www.youtube.com/watch?v=yY6PX_qNdQg",
    },
  });

  // Create partnership tiers
  const platinumTier = await prisma.partnershipTier.upsert({
    where: { name: "Platinum" },
    create: {
      name: "Platinum",
      description: "Premium partnership with maximum visibility and benefits",
      displayStyle: "large",
      displayOrder: 1,
    },
    update: {
      description: "Premium partnership with maximum visibility and benefits",
      displayStyle: "large",
      displayOrder: 1,
    },
  });

  const goldTier = await prisma.partnershipTier.upsert({
    where: { name: "Gold" },
    create: {
      name: "Gold",
      description:
        "Gold partnership with enhanced visibility and networking opportunities",
      displayStyle: "medium",
      displayOrder: 2,
    },
    update: {
      description:
        "Gold partnership with enhanced visibility and networking opportunities",
      displayStyle: "medium",
      displayOrder: 2,
    },
  });

  const silverTier = await prisma.partnershipTier.upsert({
    where: { name: "Silver" },
    create: {
      name: "Silver",
      description:
        "Silver partnership with standard visibility and community access",
      displayStyle: "small",
      displayOrder: 3,
    },
    update: {
      description:
        "Silver partnership with standard visibility and community access",
      displayStyle: "small",
      displayOrder: 3,
    },
  });

  // Create affiliating tiers
  const primaryAffiliate = await prisma.affiliatingTier.upsert({
    where: { name: "Strategic Partner" },
    create: {
      name: "Strategic Partner",
      description: "Key strategic partners and government institutions",
      displayStyle: "large",
      displayOrder: 1,
    },
    update: {
      description: "Key strategic partners and government institutions",
      displayStyle: "large",
      displayOrder: 1,
    },
  });

  const academicAffiliate = await prisma.affiliatingTier.upsert({
    where: { name: "Academic Partner" },
    create: {
      name: "Academic Partner",
      description: "Universities and educational institutions",
      displayStyle: "medium",
      displayOrder: 2,
    },
    update: {
      description: "Universities and educational institutions",
      displayStyle: "medium",
      displayOrder: 2,
    },
  });

  const industryAffiliate = await prisma.affiliatingTier.upsert({
    where: { name: "Industry Associate" },
    create: {
      name: "Industry Associate",
      description: "Professional associations and industry bodies",
      displayStyle: "small",
      displayOrder: 3,
    },
    update: {
      description: "Professional associations and industry bodies",
      displayStyle: "small",
      displayOrder: 3,
    },
  });

  // Create realistic membership types
  await prisma.membershipType.upsert({
    where: { name: "Professional Membership" },
    create: {
      name: "Professional Membership",
      description:
        "For practicing architects, engineers, and construction professionals",
      benefits: JSON.stringify([
        "Access to all EBIMS training workshops and seminars",
        "Monthly EBIMS newsletter and industry updates",
        "Networking opportunities with industry leaders",
        "Professional development certificates",
        "Voting rights in society decisions",
        "Access to EBIMS software discounts",
        "Priority registration for international conferences",
        "Mentorship program participation",
      ]),
      instructions:
        "Complete the online registration form with professional credentials\nUpload proof of professional license or degree\nPay the annual membership fee of 2,500 ETB\nAttend orientation session\nReceive membership certificate and benefits package",
      formUrl: "https://forms.gle/professional-membership-ethiopian-EBIMS",
      displayOrder: 1,
      isActive: true,
    },
    update: {
      description:
        "For practicing architects, engineers, and construction professionals",
      benefits: JSON.stringify([
        "Access to all EBIMS training workshops and seminars",
        "Monthly EBIMS newsletter and industry updates",
        "Networking opportunities with industry leaders",
        "Professional development certificates",
        "Voting rights in society decisions",
        "Access to EBIMS software discounts",
        "Priority registration for international conferences",
        "Mentorship program participation",
      ]),
      instructions:
        "Complete the online registration form with professional credentials\nUpload proof of professional license or degree\nPay the annual membership fee of 2,500 ETB\nAttend orientation session\nReceive membership certificate and benefits package",
      formUrl: "https://forms.gle/professional-membership-ethiopian-EBIMS",
      displayOrder: 1,
      isActive: true,
    },
  });

  await prisma.membershipType.upsert({
    where: { name: "Student Membership" },
    create: {
      name: "Student Membership",
      description:
        "Special membership for full-time students in architecture, engineering, and construction",
      benefits: JSON.stringify([
        "Access to student-focused EBIMS workshops",
        "Monthly newsletter and educational resources",
        "Student networking events",
        "Free access to basic EBIMS training materials",
        "Discounted event fees (50% off)",
        "Career guidance and internship opportunities",
        "Access to student project competitions",
        "Mentorship from industry professionals",
      ]),
      instructions:
        "Fill out the student registration form\nUpload current student ID and enrollment letter\nPay the reduced annual fee of 500 ETB\nAttend student orientation\nReceive student membership benefits",
      formUrl: "https://forms.gle/student-membership-ethiopian-EBIMS",
      displayOrder: 2,
      isActive: true,
    },
    update: {
      description:
        "Special membership for full-time students in architecture, engineering, and construction",
      benefits: JSON.stringify([
        "Access to student-focused EBIMS workshops",
        "Monthly newsletter and educational resources",
        "Student networking events",
        "Free access to basic EBIMS training materials",
        "Discounted event fees (50% off)",
        "Career guidance and internship opportunities",
        "Access to student project competitions",
        "Mentorship from industry professionals",
      ]),
      instructions:
        "Fill out the student registration form\nUpload current student ID and enrollment letter\nPay the reduced annual fee of 500 ETB\nAttend student orientation\nReceive student membership benefits",
      formUrl: "https://forms.gle/student-membership-ethiopian-EBIMS",
      displayOrder: 2,
      isActive: true,
    },
  });

  await prisma.membershipType.upsert({
    where: { name: "Corporate Membership" },
    create: {
      name: "Corporate Membership",
      description:
        "For companies and organizations in the construction industry",
      benefits: JSON.stringify([
        "Up to 10 employee memberships included",
        "Corporate training packages",
        "Priority access to EBIMS consultancy services",
        "Company logo on society website",
        "Participation in industry advisory board",
        "Custom training programs for employees",
        "Networking events for corporate members",
        "Annual EBIMS implementation assessment",
      ]),
      instructions:
        "Submit corporate membership application\nProvide company registration documents\nPay annual corporate fee of 25,000 ETB\nDesignate company representatives\nSchedule corporate onboarding session",
      formUrl: "https://forms.gle/corporate-membership-ethiopian-EBIMS",
      displayOrder: 3,
      isActive: true,
    },
    update: {
      description:
        "For companies and organizations in the construction industry",
      benefits: JSON.stringify([
        "Up to 10 employee memberships included",
        "Corporate training packages",
        "Priority access to EBIMS consultancy services",
        "Company logo on society website",
        "Participation in industry advisory board",
        "Custom training programs for employees",
        "Networking events for corporate members",
        "Annual EBIMS implementation assessment",
      ]),
      instructions:
        "Submit corporate membership application\nProvide company registration documents\nPay annual corporate fee of 25,000 ETB\nDesignate company representatives\nSchedule corporate onboarding session",
      formUrl: "https://forms.gle/corporate-membership-ethiopian-EBIMS",
      displayOrder: 3,
      isActive: true,
    },
  });

  // Create realistic contact info
  await prisma.contactInfo.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      email: "info@ethiopianEBIMS.org",
      phone: "+251-11-551-7890",
      address:
        "Kazanchis Business Center, 4th Floor, Office 401, Addis Ababa, Ethiopia",
      mapEmbedCode:
        '<iframe src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3940.6177!2d38.7577!3d9.0192!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x164b85cef5ab402d%3A0x8467b6b037a24d49!2sAddis%20Ababa%2C%20Ethiopia!5e0!3m2!1sen!2sus!4v1234567890" width="600" height="450" style="border:0;" allowfullscreen="" loading="lazy"></iframe>',
      socialLinks: JSON.stringify({
        facebook: "https://facebook.com/EthiopianEBIMSSociety",
        twitter: "https://twitter.com/EthiopianEBIMS",
        linkedin: "https://linkedin.com/company/ethiopian-EBIMS-society",
        youtube: "https://youtube.com/@EthiopianEBIMSSociety",
        telegram: "https://t.me/EthiopianEBIMSSociety",
        instagram: "https://instagram.com/ethiopianEBIMS",
      }),
    },
  });

  // Create realistic partners
  await prisma.partner.createMany({
    data: [
      {
        name: "Autodesk",
        description:
          "Leading provider of EBIMS software solutions including Revit, AutoCAD, and EBIMS 360",
        logoUrl:
          "https://images.autodesk.com/content/dam/autodesk/www/company/autodesk-logo-primary-rgb-black-large.png",
        websiteUrl: "https://www.autodesk.com",
        tierId: platinumTier.id,
      },
      {
        name: "Bentley Systems",
        description:
          "Infrastructure engineering software company providing comprehensive EBIMS solutions",
        logoUrl:
          "https://www.bentley.com/-/media/bentley/bentley-redesign/global/logos/bentley-logo.png",
        websiteUrl: "https://www.bentley.com",
        tierId: platinumTier.id,
      },
      {
        name: "Trimble",
        description:
          "Technology solutions for construction, including SketchUp and Tekla EBIMS software",
        logoUrl: "https://www.trimble.com/themes/trimble/logo.svg",
        websiteUrl: "https://www.trimble.com",
        tierId: goldTier.id,
      },
      {
        name: "Nemetschek Group",
        description:
          "Software solutions for architecture, engineering, and construction industries",
        logoUrl:
          "https://www.nemetschek.com/typo3conf/ext/nemetschek_template/Resources/Public/Images/logo.svg",
        websiteUrl: "https://www.nemetschek.com",
        tierId: goldTier.id,
      },
      {
        name: "Ethiopian Construction Works Corporation",
        description:
          "Leading Ethiopian construction company embracing EBIMS technologies",
        logoUrl: "https://example.com/ecwc-logo.png",
        websiteUrl: "https://www.ecwc.gov.et",
        tierId: silverTier.id,
      },
    ],
  });

  // Create affiliating organizations
  await prisma.affiliatingOrganization.createMany({
    data: [
      {
        name: "Ministry of Urban Development and Construction",
        description:
          "Government ministry overseeing construction industry development in Ethiopia",
        logoUrl: "https://example.com/mudc-logo.png",
        websiteUrl: "https://www.mudc.gov.et",
        tierId: primaryAffiliate.id,
      },
      {
        name: "Addis Ababa University - School of Architecture",
        description: "Leading architecture education institution in Ethiopia",
        logoUrl: "https://example.com/aau-logo.png",
        websiteUrl: "https://www.aau.edu.et",
        tierId: academicAffiliate.id,
      },
      {
        name: "Ethiopian Institute of Architecture",
        description: "Professional association for architects in Ethiopia",
        logoUrl: "https://example.com/eia-logo.png",
        websiteUrl: "https://www.eia.org.et",
        tierId: industryAffiliate.id,
      },
    ],
  });

  // Create governing body members
  await prisma.governingBodyMember.createMany({
    data: [
      {
        name: "Dr. Alemayehu Molla",
        role: "President",
        bio: "Dr. Alemayehu is a renowned architect with over 20 years of experience in sustainable design and EBIMS implementation. He holds a PhD in Architecture from MIT and has led numerous landmark projects across Ethiopia.",
        photoUrl: null,
        displayOrder: 1,
      },
      {
        name: "Eng. Hanan Ahmed",
        role: "Vice President",
        bio: "Eng. Hanan is a structural engineer specializing in EBIMS-based design and analysis. She has been instrumental in introducing EBIMS technologies to major infrastructure projects in Ethiopia and holds certifications in multiple EBIMS platforms.",
        photoUrl: null,
        displayOrder: 2,
      },
      {
        name: "Arch. Dawit Bekele",
        role: "Secretary General",
        bio: "Arch. Dawit is a practicing architect and EBIMS consultant with extensive experience in training and capacity building. He has conducted EBIMS workshops for over 1000 professionals across East Africa.",
        photoUrl: null,
        displayOrder: 3,
      },
      {
        name: "Eng. Sara Tesfaye",
        role: "Treasurer",
        bio: "Eng. Sara is a project manager and cost engineer who specializes in EBIMS-based quantity takeoff and cost estimation. She has managed multi-million dollar construction projects using advanced EBIMS workflows.",
        photoUrl: null,
        displayOrder: 4,
      },
      {
        name: "Dr. Michael Tadesse",
        role: "Technical Director",
        bio: "Dr. Michael is a construction technology researcher and professor at Addis Ababa University. His research focuses on digital construction technologies and their application in developing countries.",
        photoUrl: null,
        displayOrder: 5,
      },
    ],
  });

  // Create realistic upcoming events for 2025
  await prisma.event.createMany({
    data: [
      {
        title: "EBIMS Fundamentals Workshop - New Year Edition",
        description:
          "Start 2025 with comprehensive EBIMS training! A 3-day intensive workshop covering EBIMS basics, software introduction, and hands-on exercises for beginners and professionals.",
        date: new Date("2025-01-15T09:00:00Z"),
        imageUrl: "https://example.com/events/EBIMS-fundamentals-2025.jpg",
        isUpcoming: true,
        authorId: adminUser.id,
      },
      {
        title: "Digital Construction Conference 2025",
        description:
          "The premier annual conference bringing together industry leaders, government officials, and technology providers to discuss digital transformation in Ethiopian construction.",
        date: new Date("2025-02-20T08:00:00Z"),
        imageUrl:
          "https://example.com/events/digital-construction-conf-2025.jpg",
        isUpcoming: true,
        authorId: adminUser.id,
      },
      {
        title: "Revit Architecture & MEP Masterclass",
        description:
          "Advanced training on Autodesk Revit for architectural and MEP design, including family creation, project collaboration, clash detection, and documentation workflows.",
        date: new Date("2025-03-10T10:00:00Z"),
        imageUrl: "https://example.com/events/revit-masterclass-2025.jpg",
        isUpcoming: true,
        authorId: adminUser.id,
      },
      {
        title: "EBIMS for Infrastructure & Smart Cities",
        description:
          "Specialized workshop focusing on EBIMS applications in roads, bridges, utilities, and smart city development projects across Ethiopia.",
        date: new Date("2025-04-05T09:00:00Z"),
        imageUrl: "https://example.com/events/EBIMS-infrastructure-2025.jpg",
        isUpcoming: true,
        authorId: adminUser.id,
      },
      {
        title: "Ethiopian EBIMS Standards Implementation Workshop",
        description:
          "Learn about the new Ethiopian EBIMS standards and how to implement them in your projects. Includes certification for compliance.",
        date: new Date("2025-05-15T09:00:00Z"),
        imageUrl: "https://example.com/events/EBIMS-standards-2025.jpg",
        isUpcoming: true,
        authorId: adminUser.id,
      },
      {
        title: "EBIMS Project Management & Coordination",
        description:
          "Master EBIMS project management techniques, coordination workflows, and team collaboration strategies for large-scale construction projects.",
        date: new Date("2025-06-20T08:30:00Z"),
        imageUrl: "https://example.com/events/EBIMS-project-mgmt-2025.jpg",
        isUpcoming: true,
        authorId: adminUser.id,
      },
      {
        title: "Sustainable Design with EBIMS",
        description:
          "Explore how EBIMS can enhance sustainable design practices, energy analysis, and green building certification in Ethiopian climate conditions.",
        date: new Date("2025-07-25T09:00:00Z"),
        imageUrl: "https://example.com/events/sustainable-EBIMS-2025.jpg",
        isUpcoming: true,
        authorId: adminUser.id,
      },
      {
        title: "EBIMS for Cost Estimation & Quantity Takeoff",
        description:
          "Advanced techniques for accurate cost estimation and automated quantity takeoff using EBIMS models, tailored for Ethiopian construction market.",
        date: new Date("2025-08-30T10:00:00Z"),
        imageUrl: "https://example.com/events/EBIMS-cost-estimation-2025.jpg",
        isUpcoming: true,
        authorId: adminUser.id,
      },
      {
        title: "International EBIMS Conference - Addis Ababa",
        description:
          "Major international conference featuring global EBIMS experts, showcasing latest technologies and best practices from around the world.",
        date: new Date("2025-09-15T08:00:00Z"),
        imageUrl:
          "https://example.com/events/international-EBIMS-conf-2025.jpg",
        isUpcoming: true,
        authorId: adminUser.id,
      },
      {
        title: "EBIMS Implementation for Government Projects",
        description:
          "Special workshop for government officials and public sector professionals on implementing EBIMS in public construction projects.",
        date: new Date("2025-10-20T09:00:00Z"),
        imageUrl: "https://example.com/events/government-EBIMS-2025.jpg",
        isUpcoming: true,
        authorId: adminUser.id,
      },
      {
        title: "Advanced EBIMS Technologies: AI & VR Integration",
        description:
          "Explore cutting-edge technologies including AI-powered EBIMS tools, virtual reality visualization, and augmented reality applications.",
        date: new Date("2025-11-25T10:00:00Z"),
        imageUrl: "https://example.com/events/advanced-EBIMS-tech-2025.jpg",
        isUpcoming: true,
        authorId: adminUser.id,
      },
      {
        title: "Ethiopian EBIMS Society Annual Awards & Gala",
        description:
          "Celebrate the year's achievements in EBIMS implementation across Ethiopia. Awards ceremony followed by networking gala dinner.",
        date: new Date("2025-12-10T18:00:00Z"),
        imageUrl: "https://example.com/events/annual-awards-2025.jpg",
        isUpcoming: true,
        authorId: adminUser.id,
      },
    ],
  });

  // Create past events from 2024 for event history
  await prisma.event.createMany({
    data: [
      {
        title: "EBIMS Awareness Campaign 2024",
        description:
          "Nationwide campaign to raise awareness about EBIMS technology benefits in Ethiopian construction industry.",
        date: new Date("2024-03-15T09:00:00Z"),
        imageUrl: "https://example.com/events/EBIMS-awareness-2024.jpg",
        isUpcoming: false,
        authorId: adminUser.id,
      },
      {
        title: "Autodesk Partnership Launch Event",
        description:
          "Official launch of the strategic partnership between Ethiopian EBIMS Society and Autodesk for training programs.",
        date: new Date("2024-07-20T14:00:00Z"),
        imageUrl: "https://example.com/events/autodesk-partnership-2024.jpg",
        isUpcoming: false,
        authorId: adminUser.id,
      },
      {
        title: "First Ethiopian EBIMS Standards Workshop",
        description:
          "Historic workshop where the first Ethiopian EBIMS standards were introduced and discussed with industry stakeholders.",
        date: new Date("2024-08-15T10:00:00Z"),
        imageUrl:
          "https://example.com/events/first-standards-workshop-2024.jpg",
        isUpcoming: false,
        authorId: adminUser.id,
      },
      {
        title: "University EBIMS Training Program Launch",
        description:
          "Launch of EBIMS training programs in Ethiopian universities, starting with Addis Ababa University and Jimma University.",
        date: new Date("2024-09-10T09:00:00Z"),
        imageUrl: "https://example.com/events/university-program-2024.jpg",
        isUpcoming: false,
        authorId: adminUser.id,
      },
      {
        title: "EBIMS Society Foundation Day Celebration",
        description:
          "Celebration of the Ethiopian EBIMS Society's establishment and achievements in promoting EBIMS technology adoption.",
        date: new Date("2024-11-20T16:00:00Z"),
        imageUrl: "https://example.com/events/foundation-day-2024.jpg",
        isUpcoming: false,
        authorId: adminUser.id,
      },
    ],
  });

  // Create news articles
  await prisma.newsArticle.createMany({
    data: [
      {
        title: "Ethiopia Launches National EBIMS Standards Initiative",
        excerpt:
          "The Ministry of Urban Development announces new national standards for EBIMS implementation in public construction projects.",
        content:
          "In a groundbreaking move for Ethiopia's construction industry, the Ministry of Urban Development and Construction has officially launched the National EBIMS Standards Initiative. This comprehensive framework will establish standardized practices for Building Information Modeling across all public construction projects valued over 50 million ETB. The initiative, developed in collaboration with the Ethiopian EBIMS Society, aims to improve project efficiency, reduce costs, and enhance quality control in the construction sector. The standards will be implemented in phases, starting with major infrastructure projects in Addis Ababa and expanding nationwide by 2025.",
        imageUrl: "https://example.com/news/national-EBIMS-standards.jpg",
        source: "Ministry of Urban Development and Construction",
        citation: "MUDC Press Release, August 2024",
        publishDate: new Date("2024-08-15T10:00:00Z"),
        isPublished: true,
        authorId: adminUser.id,
      },
      {
        title:
          "Ethiopian EBIMS Society Partners with Autodesk for Training Program",
        excerpt:
          "New partnership will provide free EBIMS software licenses and training to 500 Ethiopian students and professionals.",
        content:
          'The Ethiopian EBIMS Society has announced a strategic partnership with Autodesk to launch the "EBIMS for Ethiopia" training program. This initiative will provide free access to Autodesk software including Revit, AutoCAD, and EBIMS 360 to 500 students and young professionals across the country. The program includes comprehensive training modules, certification opportunities, and mentorship from industry experts. Participants will work on real-world projects and contribute to a national EBIMS library of Ethiopian building components and standards.',
        imageUrl: "https://example.com/news/autodesk-partnership.jpg",
        source: "Ethiopian EBIMS Society",
        citation: "EBS Newsletter, July 2024",
        publishDate: new Date("2024-07-20T14:30:00Z"),
        isPublished: true,
        authorId: adminUser.id,
      },
      {
        title: "First EBIMS-Designed Hospital Opens in Addis Ababa",
        excerpt:
          "The new 200-bed Tikur Anbessa Specialized Hospital showcases the benefits of EBIMS technology in healthcare facility design.",
        content:
          "The newly opened Tikur Anbessa Specialized Hospital represents a milestone in Ethiopian construction, being the first major healthcare facility designed entirely using EBIMS technology. The 200-bed hospital, located in Addis Ababa, demonstrates significant improvements in design coordination, construction efficiency, and facility management. The project reduced construction time by 20% and eliminated over 300 design conflicts that would have been costly to resolve during construction. The hospital features advanced medical equipment integration, optimized patient flow, and sustainable design elements, all coordinated through the EBIMS model.",
        imageUrl: "https://example.com/news/tikur-anbessa-hospital.jpg",
        source: "Ethiopian Health Ministry",
        citation: "Health Ministry Press Release, June 2024",
        publishDate: new Date("2024-06-10T09:15:00Z"),
        isPublished: true,
        authorId: adminUser.id,
      },
    ],
  });

  // Create research papers
  await prisma.researchPaper.createMany({
    data: [
      {
        title:
          "EBIMS Adoption Challenges and Opportunities in Ethiopian Construction Industry",
        authors: "Dr. Alemayehu Molla, Eng. Hanan Ahmed, Arch. Dawit Bekele",
        publishDate: new Date("2024-05-15T00:00:00Z"),
        pdfUrl: "https://example.com/research/EBIMS-adoption-ethiopia.pdf",
        source: "Journal of Construction Technology and Management",
        citation:
          "Molla, A., Ahmed, H., & Bekele, D. (2024). EBIMS Adoption Challenges and Opportunities in Ethiopian Construction Industry. Journal of Construction Technology and Management, 15(2), 45-62.",
        authorId: adminUser.id,
      },
      {
        title:
          "Sustainable Design Integration through EBIMS: Case Studies from East Africa",
        authors: "Dr. Michael Tadesse, Eng. Sara Tesfaye",
        publishDate: new Date("2024-03-20T00:00:00Z"),
        pdfUrl:
          "https://example.com/research/sustainable-EBIMS-east-africa.pdf",
        source: "International Journal of Sustainable Construction",
        citation:
          "Tadesse, M., & Tesfaye, S. (2024). Sustainable Design Integration through EBIMS: Case Studies from East Africa. International Journal of Sustainable Construction, 8(1), 23-38.",
        authorId: adminUser.id,
      },
    ],
  });

  // Create magazine issues
  await prisma.magazineIssue.createMany({
    data: [
      {
        title: "Ethiopian EBIMS Quarterly - Issue 1, 2024",
        publishDate: new Date("2024-03-01T00:00:00Z"),
        pdfUrl: "https://example.com/magazines/ebq-2024-q1.pdf",
        coverImageUrl: "https://example.com/magazines/covers/ebq-2024-q1.jpg",
        authorId: adminUser.id,
      },
      {
        title: "Ethiopian EBIMS Quarterly - Issue 2, 2024",
        publishDate: new Date("2024-06-01T00:00:00Z"),
        pdfUrl: "https://example.com/magazines/ebq-2024-q2.pdf",
        coverImageUrl: "https://example.com/magazines/covers/ebq-2024-q2.jpg",
        authorId: adminUser.id,
      },
    ],
  });

  // Create webinar records
  await prisma.webinarRecord.createMany({
    data: [
      {
        title: "Introduction to EBIMS for Ethiopian Architects",
        description:
          "A comprehensive introduction to Building Information Modeling concepts, benefits, and implementation strategies specifically for the Ethiopian context.",
        webinarUrl: "https://zoom.us/rec/play/EBIMS-intro-architects-ethiopia",
        date: new Date("2024-07-15T14:00:00Z"),
        authorId: adminUser.id,
      },
      {
        title: "EBIMS Project Collaboration and Coordination",
        description:
          "Learn best practices for multi-disciplinary collaboration using EBIMS tools and cloud-based platforms.",
        webinarUrl: "https://zoom.us/rec/play/EBIMS-collaboration-coordination",
        date: new Date("2024-06-20T15:30:00Z"),
        authorId: adminUser.id,
      },
      {
        title: "Cost Estimation and Quantity Takeoff with EBIMS",
        description:
          "Advanced techniques for accurate cost estimation and automated quantity takeoff using EBIMS models.",
        webinarUrl: "https://zoom.us/rec/play/EBIMS-cost-estimation-takeoff",
        date: new Date("2024-05-25T13:00:00Z"),
        authorId: adminUser.id,
      },
    ],
  });

  // Create quick links
  await prisma.quickLink.createMany({
    data: [
      {
        title: "Media Center",
        url: "/media",
        displayOrder: 1,
      },
      {
        title: "Upcoming Events",
        url: "/events",
        displayOrder: 2,
      },
      {
        title: "Training Programs",
        url: "/training",
        displayOrder: 3,
      },
      {
        title: "Membership",
        url: "/membership",
        displayOrder: 4,
      },
    ],
  });

  console.log(
    "✅ Database seeding completed successfully with realistic data!"
  );
  console.log(`👤 Super Admin: ${adminUser.email} (password: admin123)`);
  console.log(`👤 Admin: editor@ethiopianEBIMS.org (password: editor123)`);
  console.log(`📊 Created: ${await prisma.newsArticle.count()} news articles`);
  console.log(`📊 Created: ${await prisma.event.count()} events`);
  console.log(`📊 Created: ${await prisma.partner.count()} partners`);
  console.log(
    `📊 Created: ${await prisma.governingBodyMember.count()} governing body members`
  );
  console.log(
    `📊 Created: ${await prisma.membershipType.count()} membership types`
  );
}

main()
  .catch((e) => {
    console.error("❌ Error during seeding:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
