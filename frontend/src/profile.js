export const links = {
  github: 'https://github.com/moinhu',
  linkedin: 'https://www.linkedin.com/in/momoin/',
  leetcode: 'https://leetcode.com/u/khansahabmoin/',
  email: 'mailto:momoin737@gmail.com'
};

export const experience = [
  {
    role: 'Software Engineer', company: 'Profinch Solutions', period: 'Jan 2026 — Present', location: 'Bengaluru, India',
    intro: 'Enterprise banking software and internal engineering platforms.',
    highlights: [
      'Developed and enhanced CUBE, an enterprise knowledge platform serving 200+ users, using Spring Boot, React and Oracle.',
      'Built 3+ REST APIs, JWT authentication, role-based access control and Oracle BLOB-based document storage.',
      'Implemented business rules and validations for RTGS, cross-border payments, trade finance and customer accounts in Oracle FLEXCUBE.',
      'Optimized SQL and metadata queries, integrated REST services and supported WebLogic deployment and testing.'
    ],
    stack: ['Java', 'Spring Boot', 'PL/SQL', 'Oracle', 'React', 'WebLogic']
  },
  {
    role: 'AI/ML Engineer Intern', company: 'VECC · Department of Atomic Energy', period: 'May — Jul 2025', location: 'Kolkata, India',
    intro: 'Multilingual video dataset tooling and machine learning.',
    highlights: [
      'Developed a Python desktop application supporting video collection across 20+ Indian languages.',
      'Integrated real-time face detection and audio/video processing with Dlib, OpenCV and FFmpeg.',
      'Automated dataset quality validation and certificate generation; trained models using GPU resources on Linux.'
    ],
    stack: ['Python', 'Tkinter', 'OpenCV', 'Dlib', 'FFmpeg', 'Linux']
  }
];

export const projects = [
  { name: 'HuntBoard', type: 'Full-stack', description: 'Job application tracker with duplicate detection, persistent records, search, daily reporting and CSV exports. Includes validated APIs and MCP tools with owner-only access and revision checks.', stack: ['Vite', 'Express', 'PostgreSQL', 'MCP'], href: 'https://github.com/moinhu/HuntBoard', stat: 'Job tracking & reporting', color: 'mint' },
  { name: 'AlgoVisualizer', type: 'Frontend', description: 'Interactive algorithm learning platform covering sorting, searching, graph traversal, shortest paths and dynamic programming. Custom inputs, step-by-step execution and complexity displays.', stack: ['React', 'Tailwind CSS', 'Framer Motion', 'WebAssembly'], href: 'https://github.com/moinhu/AlgoVisualizer', stat: 'Algorithms in motion', color: 'blue' },
  { name: 'CUBE Knowledge Center', type: 'Enterprise', description: 'Enterprise knowledge and project management platform with searchable content, role-based permissions, attachment workflows and Oracle-backed storage. Contributions made at Profinch Solutions.', stack: ['Spring Boot', 'React', 'Oracle', 'JWT'], stat: '200+ users', color: 'gold' },
  { name: 'Multilingual Video Platform', type: 'AI / ML', description: 'Desktop dataset collection and quality validation tools with real-time face detection and video processing, developed during the VECC internship.', stack: ['Python', 'Tkinter', 'OpenCV', 'FFmpeg'], stat: '20+ languages', color: 'rose' }
];
export const skills = [
  ['Languages', ['Java', 'C++', 'Python', 'JavaScript', 'SQL', 'PL/SQL']],
  ['Backend & APIs', ['Spring Boot', 'Spring MVC', 'Node.js', 'Express.js', 'REST', 'JWT', 'RBAC']],
  ['Frontend', ['React', 'HTML', 'CSS', 'Tailwind CSS']],
  ['Databases', ['Oracle', 'PostgreSQL', 'MySQL', 'MongoDB']],
  ['Tools & deployment', ['Git', 'GitHub', 'Postman', 'Linux', 'Oracle WebLogic']],
  ['AI / ML libraries', ['OpenCV', 'Dlib', 'FFmpeg', 'TensorFlow', 'PyTorch']]
];
