export const DEFAULT_REQUIRED_SKILLS = [
  { name: 'Python', priority: 'must' },
  { name: 'React', priority: 'must' },
  { name: 'TypeScript', priority: 'must' },
  { name: 'FastAPI', priority: 'nice' },
  { name: 'PostgreSQL', priority: 'nice' },
  { name: 'Docker', priority: 'nice' },
];

export const SAMPLE_RESUME_TEXTS = [
  {
    filename: 'Aarav_Mehta_Senior_FullStack.txt',
    content: `Aarav Mehta
Senior Full-Stack Engineer
aarav.mehta@talentmail.io | +91 98201 44512 | Bengaluru, India

SUMMARY
Full-stack architect with 6.5 years of experience designing high-throughput web platforms using Python, FastAPI, React, and TypeScript.

EXPERIENCE
Senior Software Engineer — UrbanGrid Technologies (Jan 2022 - Present)
- Architected microservices in Python and FastAPI serving 1.2M daily requests.
- Built editorial design systems in React, TypeScript, and Tailwind CSS.
- Managed PostgreSQL clusters and containerized deployments with Docker & Kubernetes.

Software Engineer — FinPulse Systems (Jun 2019 - Dec 2021)
- Developed REST APIs with Node.js and Python; migrated legacy views to React.

EDUCATION
B.Tech in Computer Science, Indian Institute of Technology Bombay (2015 - 2019)

SKILLS
Python, TypeScript, React, FastAPI, PostgreSQL, Docker, Kubernetes, Tailwind CSS, Git, REST API`,
  },
  {
    filename: 'Elena_Rostova_FullStack_ML.txt',
    content: `Elena Rostova
Full-Stack Developer
elena.rostova@cloudmail.dev | +1 (415) 890-3321 | San Francisco, CA

EXPERIENCE
Software Engineer — Vertex Labs (Mar 2021 - Present)
- Built ReactJS and TypeScript analytics dashboards for enterprise hiring teams.
- Implemented Python NLP pipelines and FastAPI endpoints backed by PostgreSQL.

Junior Developer — Northstar Digital (Jul 2019 - Feb 2021)
- Maintained JavaScript, HTML5, CSS3, and SQL reporting tools.

EDUCATION
M.S. in Computer Science, Stanford University (2017 - 2019)

SKILLS
Python, ReactJS, TS, FastAPI, PostgreSQL, Scikit-Learn, Pandas, Git`,
  },
  {
    filename: 'Rohan_Kapoor_Frontend_Lead.txt',
    content: `Rohan Kapoor
Frontend Engineer
rohan.kapoor@designstack.in | +91 99104 77820 | Mumbai, India

EXPERIENCE
Frontend Engineer — Atelier Studio (May 2021 - Present)
- Led UI architecture in React, Next.js, TypeScript, and Tailwind CSS.
- Collaborated with backend teams consuming GraphQL and REST APIs.

UI Developer — CraftWeb Agency (Aug 2019 - Apr 2021)
- Built responsive web apps with JavaScript (ES6), React, and Figma handoffs.

EDUCATION
B.E. in Information Technology, University of Mumbai (2015 - 2019)

SKILLS
React, TypeScript, Next.js, JavaScript, Tailwind CSS, GraphQL, Figma, Git`,
  },
  {
    filename: 'Maya_Lin_Backend_Platform.txt',
    content: `Maya Lin
Backend Engineer
maya.lin@infratech.io | +1 (650) 412-9908 | Seattle, WA

EXPERIENCE
Backend Engineer — CoreScale Cloud (Feb 2020 - Present)
- Designed distributed services in Python, Go, and FastAPI.
- Automated CI/CD pipelines with Docker, Terraform, and AWS.
- Tuned PostgreSQL and Redis caching layers for sub-20ms latency.

EDUCATION
B.S. in Software Engineering, University of Washington (2016 - 2020)

SKILLS
Python, Go, FastAPI, PostgreSQL, Docker, AWS, Redis, Terraform, Linux`,
  },
  {
    filename: 'Kabir_Verma_Junior_Dev.txt',
    content: `Kabir Verma
Junior Developer
kabir.verma@campusmail.edu | +91 97650 11234 | Pune, India

EXPERIENCE
Software Engineering Intern — ByteCraft Solutions (Jan 2024 - Jun 2024)
- Assisted in building internal CRUD tools using Python and Flask.
- Wrote basic SQL queries and unit tests.

EDUCATION
B.Tech in Computer Engineering, Pune Institute of Computer Technology (2020 - 2024)

SKILLS
Python, Flask, SQL, HTML, CSS, Git`,
  },
];

export function createSampleResumeFiles() {
  return SAMPLE_RESUME_TEXTS.map(
    (item) => new File([item.content], item.filename, { type: 'text/plain' })
  );
}
