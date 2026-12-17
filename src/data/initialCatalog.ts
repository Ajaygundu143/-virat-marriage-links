import type { MatrimonialProfile, PrivateContact, SuccessStory } from '../types';

export interface SeedProfileItem extends Omit<MatrimonialProfile, 'createdAt' | 'updatedAt' | 'isFallbackSample'> {
  contact: Omit<PrivateContact, 'ownerId' | 'updatedAt'>;
}

export const INITIAL_SEED_PROFILES: SeedProfileItem[] = [
  {
    id: 'prof_ananya_reddy',
    ownerId: 'bureau_member_ananya',
    fullName: 'Ananya Reddy',
    gender: 'Female',
    age: 25,
    height: "5'4\"",
    religion: 'Hindu',
    community: 'Reddy',
    maritalStatus: 'Never Married',
    motherTongue: 'Telugu',
    education: 'B.Tech',
    occupation: 'Software Engineer',
    city: 'Hyderabad',
    state: 'Telangana',
    about:
      'Warm, family-oriented software engineer working in HITEC City, Hyderabad. Enjoys classical music, filter coffee, and weekend family gatherings.',
    familyDetails:
      'Father is a retired government gazetted officer; mother is a homemaker. One elder brother, married and settled in Bengaluru.',
    partnerExpectations:
      'Seeking an educated, kind-hearted partner with strong family values, settled in Telangana or major metro cities.',
    verified: true,
    featured: true,
    status: 'active',
    contact: {
      phone: '+91 98480 11223',
      email: 'ananya.family@example.in',
      guardianName: 'Sri Srinivas Reddy (Father)',
      address: 'Jubilee Hills, Hyderabad, Telangana',
    },
  },
  {
    id: 'prof_priya_sharma',
    ownerId: 'bureau_member_priya',
    fullName: 'Priya Sharma',
    gender: 'Female',
    age: 28,
    height: "5'5\"",
    religion: 'Hindu',
    community: 'Sharma',
    maritalStatus: 'Never Married',
    motherTongue: 'Hindi',
    education: 'MBBS',
    occupation: 'Doctor',
    city: 'Delhi',
    state: 'Delhi',
    about:
      'Practicing resident physician dedicated to patient care. Values honesty, intellectual curiosity, and balanced family traditions.',
    familyDetails:
      'Parents are based in South Delhi; father runs a medical diagnostics practice and mother is a school principal.',
    partnerExpectations:
      'Looking for a respectful professional from a progressive, cultured family.',
    verified: true,
    featured: true,
    status: 'active',
    contact: {
      phone: '+91 98110 22334',
      email: 'sharma.family@example.in',
      guardianName: 'Dr. Rajesh Sharma (Father)',
      address: 'Greater Kailash, New Delhi',
    },
  },
  {
    id: 'prof_rohan_mehta',
    ownerId: 'bureau_member_rohan',
    fullName: 'Rohan Mehta',
    gender: 'Male',
    age: 29,
    height: "5'10\"",
    religion: 'Hindu',
    community: 'Mehta',
    maritalStatus: 'Never Married',
    motherTongue: 'Gujarati',
    education: 'B.E.',
    occupation: 'Business Owner',
    city: 'Ahmedabad',
    state: 'Gujarat',
    about:
      'Second-generation entrepreneur managing a precision textiles and export business. Enjoys travel, community service, and fitness.',
    familyDetails:
      'Joint family in Navrangpura, Ahmedabad. Parents and one younger sister pursuing architecture.',
    partnerExpectations:
      'Looking for an affectionate, well-educated partner who appreciates family warmth and shared ambitions.',
    verified: true,
    featured: true,
    status: 'active',
    contact: {
      phone: '+91 98250 33445',
      email: 'mehta.family@example.in',
      guardianName: 'Sri Harish Mehta (Father)',
      address: 'Navrangpura, Ahmedabad, Gujarat',
    },
  },
  {
    id: 'prof_arjun_rao',
    ownerId: 'bureau_member_arjun',
    fullName: 'Arjun Rao',
    gender: 'Male',
    age: 29,
    height: "5'9\"",
    religion: 'Hindu',
    community: 'Rao',
    maritalStatus: 'Never Married',
    motherTongue: 'Telugu',
    education: 'M.Tech',
    occupation: 'Data Scientist',
    city: 'Bengaluru',
    state: 'Karnataka',
    about:
      'Senior data scientist originally from Siddipet, Telangana, currently working in Bengaluru. Loves Carnatic music, trekking, and home-cooked Telugu food.',
    familyDetails:
      'Close-knit family settled in Siddipet. Father is an educator and mother is a homemaker.',
    partnerExpectations:
      'Seeking a caring, grounded life partner with mutual respect for career and family traditions.',
    verified: true,
    featured: true,
    status: 'active',
    contact: {
      phone: '+91 75693 44556',
      email: 'rao.siddipet@example.in',
      guardianName: 'Sri Venkateshwar Rao (Father)',
      address: 'Vidyanagar, Siddipet, Telangana',
    },
  },
  {
    id: 'prof_sneha_polasa',
    ownerId: 'bureau_member_sneha',
    fullName: 'Sneha Goud',
    gender: 'Female',
    age: 24,
    height: "5'3\"",
    religion: 'Hindu',
    community: 'Goud',
    maritalStatus: 'Never Married',
    motherTongue: 'Telugu',
    education: 'MBA Finance',
    occupation: 'Bank Officer',
    city: 'Siddipet',
    state: 'Telangana',
    about:
      'Assistant manager at a nationalized bank in Siddipet. Respects elders, enjoys cooking traditional Telangana dishes, and values simplicity.',
    familyDetails:
      'Respected business family in Siddipet town. Parents and one younger brother.',
    partnerExpectations:
      'Looking for a well-settled, teetotaler groom from Telangana with caring family values.',
    verified: true,
    featured: false,
    status: 'active',
    contact: {
      phone: '+91 75693 55667',
      email: 'sneha.siddipet@example.in',
      guardianName: 'Sri Narasimha Goud (Father)',
      address: 'Subhash Nagar, Siddipet, Telangana',
    },
  },
  {
    id: 'prof_karthik_varma',
    ownerId: 'bureau_member_karthik',
    fullName: 'Karthik Varma',
    gender: 'Male',
    age: 30,
    height: "5'11\"",
    religion: 'Hindu',
    community: 'Varma',
    maritalStatus: 'Never Married',
    motherTongue: 'Telugu',
    education: 'MS Computer Science',
    occupation: 'Cloud Architect',
    city: 'Hyderabad',
    state: 'Telangana',
    about:
      'Working with a multinational technology firm in Hyderabad after completing MS. Calm, family-focused, and passionate about photography.',
    familyDetails:
      'Parents reside in Karimnagar and Hyderabad; sister is settled in Pune.',
    partnerExpectations:
      'Seeking an understanding, educated bride who values family bonding and open communication.',
    verified: true,
    featured: false,
    status: 'active',
    contact: {
      phone: '+91 90001 66778',
      email: 'varma.hyd@example.in',
      guardianName: 'Sri Raghuram Varma (Father)',
      address: 'Banjara Hills, Hyderabad, Telangana',
    },
  },
];

export const INITIAL_SEED_STORIES: Array<Omit<SuccessStory, 'createdAt'>> = [
  {
    id: 'story_ananya_vikram',
    coupleNames: 'Ananya & Vikram',
    story:
      'We matched on shared values and a love of filter coffee. Married in Hyderabad, February 2025.',
    location: 'Hyderabad, Telangana',
    weddingDate: 'February 2025',
  },
  {
    id: 'story_imran_zoya',
    coupleNames: 'Imran & Zoya',
    story:
      'Our families met through the bureau. The verified badge gave both sides confidence to talk.',
    location: 'Siddipet & Secunderabad',
    weddingDate: 'November 2024',
  },
  {
    id: 'story_meera_arun',
    coupleNames: 'Meera & Arun',
    story:
      'Two chats, one coffee, and a wedding in Kochi. Thank you for the introduction.',
    location: 'Kochi, Kerala',
    weddingDate: 'January 2025',
  },
];

export const FALLBACK_DISPLAY_PROFILES: MatrimonialProfile[] = INITIAL_SEED_PROFILES.map((item) => {
  const { contact: _contact, ...rest } = item;
  return {
    ...rest,
    isFallbackSample: true,
  };
});

export const WHY_CHOOSE_US = [
  {
    title: 'Every profile reviewed',
    description: 'Our team approves each profile before it goes live.',
  },
  {
    title: 'Verified badge',
    description: 'Mobile and email checked members carry a green badge.',
  },
  {
    title: 'You decide who sees what',
    description: 'Contact details stay private until both sides accept.',
  },
  {
    title: 'Built for families',
    description: 'Simple enough for parents and grandparents to use.',
  },
];

export const BUREAU_BANNER_IMAGE = '/assets/aistudio/WhatsApp_Image_2026-12-16_at_09.23.55_6a9e19ee.jpeg';
