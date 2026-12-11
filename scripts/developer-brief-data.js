window.developerBriefs = {
  'avelin-row': {
    type: 'Independent concept · Salon website',
    title: 'Avelin Row',
    subtitle: 'A salon website concept for a fictional Quezon City studio.',
    description: 'Explore the studio, compare haircut examples, browse stylist profiles, and plan a sample visit.',
    role: 'I adapted TechUptodate’s Scissor layout for Avelin Row, shaping the studio identity, service copy, and visual direction.',
    process: ['Create a salon identity and organize its services.', 'Adapt the layouts for editorial images, stylist profiles, and haircut comparisons.', 'Connect services to a visit planner that previews a local draft.'],
    tools: 'React, Vite, and Framer Motion.',
    status: 'Live website preview and recorded walkthrough available.',
    limitation: 'The salon and its content are fictional. The visit planner creates a local draft.',
    link: 'https://avelin-row.vercel.app/',
    label: 'Live preview'
  },
  'mara-velasco': {
    type: 'Independent concept · Creative portfolio',
    title: 'Mara Velasco',
    subtitle: 'A portfolio concept for a fictional Manila brand designer and art director.',
    description: 'Three case studies cover packaging, campaign art direction, and web design. The homepage image stack opens into a gallery of selected work.',
    role: 'I shaped Mara’s profile, wrote the portfolio and case-study copy, and used AI tools to create visual assets for the concept.',
    process: ['Define the designer’s profile, services, and body of work.', 'Write and illustrate three concept case studies.', 'Adapt the layout for the animated work gallery and responsive project pages.'],
    tools: 'React, Vite, and CSS motion.',
    status: 'Live website preview and recorded walkthrough available.',
    limitation: 'The profile and case studies are fictional. The inquiry form previews a draft in the browser.',
    link: 'https://mara-velasco.vercel.app/',
    label: 'Live preview'
  },
  bytetek: {
    type: 'Developer project · Corporate website',
    title: 'BYTETEK Supply and Services OPC',
    subtitle: 'A corporate website for an engineering and technology services company.',
    description: 'The site introduces BYTETEK’s services and technical capabilities, presents selected work with photos and scope summaries, and offers a downloadable capability statement.',
    role: 'I organized the company’s services, project examples, and capability statement into a responsive website.',
    process: ['Organize the service and company information.', 'Present selected projects with photos and scope summaries.', 'Build responsive layouts with light and dark themes.', 'Deploy a web preview.'],
    tools: 'HTML, CSS, JavaScript, a Python site builder, and Vercel for hosting the preview.',
    status: 'Web preview available.',
    limitation: 'The official domain has yet to launch.',
    link: 'https://bytetek-website.vercel.app/',
    label: 'Web preview'
  },
  tantiya: {
    type: 'Developer project · Construction estimating web app',
    title: 'Tantiya',
    subtitle: 'An offline-ready construction estimator for projects in the Philippines.',
    description: 'Tantiya turns site measurements into material quantities and cost estimates in Philippine pesos. It includes eight calculators, an editable price book, and locally saved projects. Users can export a bill of quantities as a PDF or an editable Excel workbook.',
    role: 'I defined the estimating workflow based on my construction experience, guided the AI-assisted development, and refined the branding and interface through hands-on review.',
    process: [
      'Map the workflow from site measurements to material quantities, pricing, and a bill of quantities.',
      'Build eight calculators for common work, including concrete slabs, block walls, tiling, and painting.',
      'Add editable peso rates, local project storage, and backup and restore.',
      'Check the estimating and export workflow, then deploy the app to Cloudflare Pages.'
    ],
    tools: 'HTML, CSS, JavaScript, Node.js, esbuild, pdfmake, ExcelJS, GitHub Actions, and Cloudflare Pages.',
    status: 'Live web app and standalone offline build available.',
    limitation: 'The web app includes an editable sample project. The bundled prices are illustrative starter rates that users can replace with their own supplier quotes.',
    link: 'https://tantiya.pages.dev/',
    label: 'Live web app'
  },
  'assured-capture': {
    type: 'Client project · Field inspection app',
    title: 'Assured Capture',
    subtitle: 'A field-inspection workflow for capturing findings and preparing documentation.',
    description: 'A mobile-first field inspection app for recording scope, findings, and photo evidence, then preparing reports for export.',
    role: 'I directed the inspection flow, from setting the scope and recording photo evidence to reviewing an export. I used AI tools to implement and debug the demo, including its offline capture and export workflow.',
    process: ['Set the inspection scope.', 'Record findings and attach photo evidence.', 'Keep records available offline.', 'Preview and export a report.'],
    tools: 'IndexedDB for local records, photo markup, and PDF or DOCX export. AI tools helped with implementation and debugging.',
    status: 'The public demo includes five sample inspections. No sign-in is needed.',
    limitation: 'Edits in the demo stay in this browser.',
    link: 'https://assured-capture-demo.vercel.app/',
    label: 'Open demo',
    repo: 'https://github.com/jdpappdev/assured-capture-demo',
    qrImage: '/assets/assured-capture-qr.png'
  },
  'field-and-follow': {
    type: 'Developer project · Web and Android app',
    title: 'Field and Follow',
    subtitle: 'A local-first planner for contacts, field visits, and follow-ups.',
    description: 'Keep a visit history for each contact, schedule follow-ups in a calendar, and organize saved locations by territory. Records are stored on the device, with JSON export and restore for backups.',
    role: 'I directed the contact, visit, and follow-up workflows, reviewed the mobile interface, and used AI tools to build and refine the app.',
    process: ['Link contact profiles to visits and follow-ups.', 'Add a calendar and territory maps.', 'Support local backups and restore.', 'Package the app for web and Android.'],
    tools: 'React, TypeScript, Vite, Tailwind CSS, IndexedDB, Leaflet, and Capacitor.',
    status: 'The web app is live. An Android build is also available for the project.',
    limitation: 'Records stay on the device. Map tiles need an internet connection.',
    link: 'https://field-and-follow.vercel.app/',
    label: 'Open web app',
    repo: 'https://github.com/jdpappdev/field-and-follow',
    qrImage: '/assets/field-and-follow-qr.png'
  }
};
