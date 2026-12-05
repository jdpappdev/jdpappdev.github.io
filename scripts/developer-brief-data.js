window.developerBriefs = {
  bytetek: {
    type: 'Developer project · Client website',
    title: 'BYTETEK Supply and Services OPC',
    subtitle: 'A corporate website for an engineering and technology services company.',
    description: 'The site introduces BYTETEK’s services and technical capabilities, presents selected work with photos and scope summaries, and offers a downloadable capability statement.',
    role: 'I prepared the website preview for client review, organizing the company’s services, project examples, and capability statement into a responsive site.',
    process: ['Organize the service and company information.', 'Present selected projects with photos and scope summaries.', 'Build responsive layouts with light and dark themes.', 'Share the Vercel preview for client review.'],
    tools: 'HTML, CSS, JavaScript, a Python site builder, and Vercel for the review preview.',
    status: 'Under client review.',
    limitation: 'The official domain launch is pending client review.',
    link: 'https://bytetek-website.vercel.app/',
    label: 'Web preview'
  },
  plotline: {
    type: 'Developer project · Frontend demo',
    title: 'Plotline',
    subtitle: 'A browser dashboard for projects, tasks, events, and focus time',
    description: 'A browser-based workspace for organizing projects, tasks, people, events, and focus sessions. The current demo uses seeded sample data and saves changes in local browser storage.',
    role: 'I directed the project, task, calendar, and focus views. I used AI tools for planning and coding, then reviewed and adjusted the implementation.',
    process: ['Set up project and task records.', 'Build overview, project, calendar, and focus views.', 'Connect the interface to browser storage.', 'Add sample data so the demo has something to explore.'],
    tools: 'React, TypeScript, Vite, Tailwind CSS, and Zustand. The demo saves sample data in this browser.',
    status: 'Interactive front-end demo with sample data.',
    limitation: 'Changes stay in this browser and do not sync between users.',
    link: 'https://plotline-phi.vercel.app/',
    label: 'Open live demo',
    repo: 'https://github.com/jdpappdev/Plotline'
  },
  'assured-capture': {
    type: 'Developer project · Demonstration project',
    title: 'Assured Capture',
    subtitle: 'A field-inspection workflow for capturing findings and preparing documentation.',
    description: 'A mobile-first demo for recording inspection scope, issues, and photo evidence, then preparing reviewable documentation for export.',
    role: 'I directed the inspection flow, from setting the scope and recording photo evidence to reviewing an export. I used AI tools to implement and debug the demo, including its offline capture and export workflow.',
    process: ['Set the inspection scope.', 'Record findings and attach photo evidence.', 'Keep records available offline.', 'Preview and export a report.'],
    tools: 'IndexedDB for local records, photo markup, and PDF or DOCX export. AI tools helped with implementation and debugging.',
    status: 'Open the sample workspace to explore five fictional inspections. No sign-in is needed.',
    limitation: 'Edits stay in this browser.',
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
