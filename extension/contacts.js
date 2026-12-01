/* School contacts directory (from the Fellowship prototype), filled from the school's public pages.
   Checked November 2026. "src" is where each detail comes from.
   ESILV classes moved to the Campus du Parc in September 2026 (29 allée Le Corbusier, Nanterre, per esilv.fr and emlv.fr;
   some older pages said 41). The school hasn't published the reception's hours or the services' offices there yet. */
window.FS_CONTACTS = {
  reception: { campus: 'Campus du Parc', phone: '01 81 00 28 38', phoneLabel: 'ESILV switchboard', address: '29 allée Le Corbusier, 92000 Nanterre', access: 'RER A or RER E · Nanterre La Folie, next to the parc André Malraux', hours: null, src: 'https://www.esilv.fr/lecole/vie-etudiante/le-campus/campus-paris-la-defense/' },
  services: [
    { name: 'Academic office (scolarité)', desc: 'Enrolment, certificates, exam timetables and absences.', email: '', where: 'Campus du Parc', note: 'No public address: write through the portal’s Help center.', link: { label: 'Help center', quick: 'help' } },
    { name: 'Health & listening (infirmerie)', desc: 'Nurse without appointment during opening hours, private talks with the health referent or a psychologist on sign-up, and Pros-Consulte support 24/7.', email: 'elena.niati@devinci.fr', where: 'Office E200, IGH, 2nd floor, Campus du Pôle', note: 'The school’s page still gives this office at the Pôle: check with reception, it may have moved to the Campus du Parc.', hours: 'Tue & Thu 9:00 – 12:30 · Wed 8:00 – 12:30 and 14:00 – 16:30', src: 'https://www.esilv.fr/lecole/vie-etudiante/sante-prevention-handicap/' },
    { name: 'Disability support', desc: 'Exam adjustments, accessibility on campus and support through your studies.', email: 'handi@devinci.fr', where: 'Campus du Parc', src: 'https://www.esilv.fr/lecole/vie-etudiante/sante-prevention-handicap/' },
    { name: 'Student life & associations', desc: 'Creating an association, events and funding.', email: 'vie.associative@devinci.fr', where: 'Campus du Parc', src: 'https://www.esilv.fr/drones-et-defense-deux-nouvelles-associations-technologiques-a-lesilv/' },
    { name: 'International welcome desk', desc: 'Housing, visas and arrival help for international and exchange students.', email: 'incoming@devinci.fr', phone: '01 41 16 72 47', where: 'Campus du Parc', src: 'https://www.esilv.fr/international/welcome-desk/' },
    { name: 'Internships & careers', desc: 'Internship agreements, apprenticeships and job offers from the company relations department.', email: '', where: 'Campus du Parc', note: 'Offers are on JobTeaser and in the Company menu.', link: { label: 'JobTeaser', href: 'https://devinci.jobteaser.com/' } },
    { name: 'IT helpdesk', desc: 'Passwords, Wi-Fi, software licences and printing.', email: 'si@devinci.fr', where: 'Campus du Parc', note: 'Address from an older student guide, it may have changed. See also IT resources.', link: { label: 'IT resources', quick: 'it' }, src: 'https://www.hs-augsburg.de/Binaries/Binary41570/international-student-guide-pole-leonard-de-vinci-Nov.pdf' },
    { name: 'Sports department', desc: 'Compulsory sport classes, competitions and sports facilities.', email: '', where: 'Campus du Parc', hours: 'Gym: 11:30–15:00 and 17:30–19:30', note: 'No public address: ask your sport teacher or at reception. The Campus du Parc has its own sports hall.', link: { label: 'Sport at ESILV', href: 'https://www.esilv.fr/vie-etudiante/sport/' } }
  ],
  campuses: [
    { name: 'Campus du Parc · ESILV since September 2026', address: '29 allée Le Corbusier, 92000 Nanterre' },
    { name: 'Campus du Pôle', address: '12 avenue Léonard de Vinci, 92400 Courbevoie' },
    { name: 'Campus de l’Arche', address: '47 boulevard de Pesaro, 92000 Nanterre' },
    { name: 'Campus des Terrasses', address: '32 rue des 3 Fontanot, 92000 Nanterre' },
    { name: 'Campus Cyber', address: '5-7 rue Bellini, 92800 La Défense' },
    { name: 'Montpellier · Campus CastelMed', address: '2 allée des Meulières, 34170 Castelnau-le-Lez' }
  ]
};
