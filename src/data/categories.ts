export interface Subject {
  name: string;
  defaultTopics: string[];
}

export interface Category {
  id: string;
  name: string;
  description: string;
  iconName: string; // Used to resolve to a Lucide icon
  subjects: Subject[];
}

export const CATEGORIES: Category[] = [
  {
    id: "engineering",
    name: "Engineering",
    description: "Core and applied engineering fields including CS, AI, and major physical disciplines.",
    iconName: "Cpu",
    subjects: [
      {
        name: "Computer Science",
        defaultTopics: ["Data Structures", "Algorithms", "Operating Systems", "Computer Networks", "DBMS", "System Design", "Object-Oriented Programming"]
      },
      {
        name: "Artificial Intelligence",
        defaultTopics: ["Search Algorithms", "Knowledge Representation", "NLP", "Neural Networks", "Expert Systems", "Computer Vision", "Robotics"]
      },
      {
        name: "Machine Learning",
        defaultTopics: ["Supervised Learning", "Unsupervised Learning", "Deep Learning", "Regression & Classification", "Reinforcement Learning", "Model Evaluation", "Gradient Descent"]
      },
      {
        name: "Data Science",
        defaultTopics: ["Data Wrangling", "Exploratory Data Analysis", "Statistical Inference", "Pandas & NumPy", "Data Visualization", "Feature Engineering"]
      },
      {
        name: "Electronics & Communication Engineering",
        defaultTopics: ["Digital Electronics", "Microprocessors", "Signal Processing", "VLSI Design", "Analog Communication", "Control Systems", "Electromagnetic Theory"]
      },
      {
        name: "Electrical Engineering",
        defaultTopics: ["Network Analysis", "Electrical Machines", "Power Systems", "Power Electronics", "Signals & Systems", "Electromagnetic Fields"]
      },
      {
        name: "Mechanical Engineering",
        defaultTopics: ["Thermodynamics", "Fluid Mechanics", "Strength of Materials", "Theory of Machines", "Machine Design", "Manufacturing Processes", "Heat Transfer"]
      },
      {
        name: "Civil Engineering",
        defaultTopics: ["Structural Analysis", "Geotechnical Engineering", "Fluid Mechanics", "Surveying", "Concrete Technology", "Transportation Engineering", "Hydraulics"]
      }
    ]
  },
  {
    id: "programming",
    name: "Programming & Stack",
    description: "Languages, frontend & backend frameworks, databases, and version control.",
    iconName: "Code",
    subjects: [
      { name: "C", defaultTopics: ["Pointers", "Memory Allocation", "Structures & Unions", "File I/O", "Preprocessors", "Strings", "Functions"] },
      { name: "C++", defaultTopics: ["OOPs Concepts", "Templates & STL", "Virtual Functions", "Pointers & References", "Polymorphism", "Exception Handling"] },
      { name: "Python", defaultTopics: ["List Comprehensions", "Decorators & Generators", "OOPs in Python", "Multithreading", "Data Analysis libraries", "File Operations"] },
      { name: "Java", defaultTopics: ["JVM Architecture", "Multithreading", "Collections Framework", "Garbage Collection", "OOPs", "Exception Handling", "Streams API"] },
      { name: "JavaScript", defaultTopics: ["Closures", "Promises & Async/Await", "Prototypes", "Event Loop", "ES6+ Features", "DOM Manipulation", "Context & 'this'"] },
      { name: "TypeScript", defaultTopics: ["Interfaces & Types", "Generics", "Type Inference & Unions", "Utility Types", "Decorators", "Namespaces"] },
      { name: "React", defaultTopics: ["Hooks", "Virtual DOM", "State Management", "Component Lifecycle", "Performance Optimization", "Context API", "React Router"] },
      { name: "Next.js", defaultTopics: ["App Router", "Server Actions", "Static Site Generation", "Incremental Static Regeneration", "Middleware", "API Routes", "SEO & Metadata"] },
      { name: "Node.js", defaultTopics: ["Event Loop", "Express.js", "Asynchronous I/O", "Streams & Buffers", "File System module", "Authentication & JWT"] },
      { name: "SQL", defaultTopics: ["Joins", "Subqueries", "Indexes", "Normalization", "Triggers & Stored Procedures", "ACID Properties", "Group By & Aggregate Functions"] },
      { name: "MongoDB", defaultTopics: ["Aggregation Pipeline", "Indexing", "CRUD Operations", "Data Modeling", "Mongoose", "Sharding & Replication"] },
      { name: "Firebase", defaultTopics: ["Firestore", "Authentication", "Cloud Functions", "Realtime Database", "Security Rules", "Hosting"] },
      { name: "Git", defaultTopics: ["Branching & Merging", "Rebase", "Merge Conflict Resolution", "Cherry-pick", "Stash", "Git Workflow", "Reset & Revert"] }
    ]
  },
  {
    id: "placement",
    name: "Placement Preparation",
    description: "Aptitude, reasoning, and interview formats tailored for landing a job.",
    iconName: "Briefcase",
    subjects: [
      { name: "Quantitative Aptitude", defaultTopics: ["Time and Work", "Profit and Loss", "Simple & Compound Interest", "Permutations & Combinations", "Probability", "Ratio & Proportion", "Number Systems"] },
      { name: "Logical Reasoning", defaultTopics: ["Syllogisms", "Blood Relations", "Coding-Decoding", "Seating Arrangement", "Data Sufficiency", "Clocks & Calendars", "Analogy"] },
      { name: "Verbal Ability", defaultTopics: ["Reading Comprehension", "Sentence Correction", "Synonyms & Antonyms", "Idioms & Phrases", "Active & Passive Voice", "Spotting Errors"] },
      { name: "Aptitude", defaultTopics: ["Logical Puzzles", "Data Interpretation", "Speed, Distance & Time", "Averages", "Mensuration", "Series Completion"] },
      { name: "Technical Interviews", defaultTopics: ["System Design", "Coding Problems", "Computer Science Fundamentals", "Resume Projects Q&A", "Debugging Scenarios"] },
      { name: "HR Interviews", defaultTopics: ["Tell Me About Yourself", "Strengths & Weaknesses", "Why Should We Hire You", "Handling Conflict", "Career Goals", "Salary Discussion"] }
    ]
  },
  {
    id: "company",
    name: "Company Specific",
    description: "Prepare specifically for interview patterns of major tech companies and service giants.",
    iconName: "Building",
    subjects: [
      { name: "Google", defaultTopics: ["Googliness (Behavioral)", "Heavy DS/Algo Problems", "Dynamic Programming", "Scale & Infrastructure Design"] },
      { name: "Microsoft", defaultTopics: ["System Coding", "Trees & Graphs", "Memory Management", "Microsoft Values & Culture"] },
      { name: "Amazon", defaultTopics: ["Leadership Principles", "System Design", "OOD & Concurrency", "Scalable Database Design"] },
      { name: "Meta", defaultTopics: ["Product Architecture", "Speed & Coding Performance", "Graph Algorithms", "Meta Culture Fit"] },
      { name: "Apple", defaultTopics: ["Hardware-Software Integration", "C/C++ Optimization", "User Experience Focus", "Technical Depth"] },
      { name: "Adobe", defaultTopics: ["Object Oriented Design", "C++ Coding", "Algorithms", "System Engineering"] },
      { name: "Oracle", defaultTopics: ["Database Architectures", "Java Backend Qs", "Cloud Infrastructure Concepts"] },
      { name: "Intel", defaultTopics: ["Computer Architecture", "Microprocessors", "C Programming", "Embedded Systems"] },
      { name: "NVIDIA", defaultTopics: ["GPU Computing", "CUDA C/C++", "Graphics Pipeline", "Machine Learning Systems"] },
      { name: "Qualcomm", defaultTopics: ["Embedded Systems", "Operating Systems", "Telecommunication Standards", "Digital Design"] },
      { name: "Samsung", defaultTopics: ["Advanced Algorithms (Samsung Exam)", "C++ Programming", "Android Internals"] },
      { name: "TCS", defaultTopics: ["NQT Aptitude", "C/Java Programming Basics", "SDLC & Software Engineering", "HR & Technical Mix"] },
      { name: "Infosys", defaultTopics: ["InfyTQ Programming", "SQL Queries", "Logical & Verbal Aptitude", "OOP Concepts"] },
      { name: "Wipro", defaultTopics: ["Elite NTH Aptitude", "Coding Basics", "Wipro Technical Interview Guidelines"] },
      { name: "Accenture", defaultTopics: ["Cognitive Assessment", "Technical & Coding Qs", "Communication Assessment", "HR Round"] },
      { name: "Capgemini", defaultTopics: ["Pseudo Code Test", "Game-Based Aptitude", "English Communication", "Technical & HR Interview"] }
    ]
  },
  {
    id: "exams",
    name: "Competitive Exams",
    description: "Preparation for civil, banking, defense, and management admission tests.",
    iconName: "Award",
    subjects: [
      { name: "UPSC", defaultTopics: ["Indian Polity", "Modern Indian History", "Geography of India", "Indian Economy", "Environment & Ecology", "Science & Technology", "Current Affairs"] },
      { name: "SSC", defaultTopics: ["Quantitative Aptitude", "General Intelligence & Reasoning", "General Awareness", "English Comprehension", "General Science"] },
      { name: "Banking", defaultTopics: ["Data Interpretation", "Quantitative Aptitude", "Reasoning Ability", "English Language", "General/Financial Awareness", "Computer Aptitude"] },
      { name: "Railways", defaultTopics: ["RRB General Science", "RRB Mathematics", "General Intelligence & Reasoning", "RRB General Awareness"] },
      { name: "GATE", defaultTopics: ["Engineering Mathematics", "General Aptitude", "Technical Syllabus (CS/EE/EC/ME/CE)"] },
      { name: "CAT", defaultTopics: ["Quantitative Aptitude (QA)", "Data Interpretation & Logical Reasoning (DILR)", "Verbal Ability & Reading Comprehension (VARC)"] },
      { name: "NDA", defaultTopics: ["NDA Mathematics", "NDA General Ability Test (GAT)", "NDA English", "Physics/Chemistry/General Science"] },
      { name: "CDS", defaultTopics: ["English Paper", "General Knowledge", "Elementary Mathematics"] }
    ]
  },
  {
    id: "gk",
    name: "General Knowledge",
    description: "Enhance your general understanding of history, geography, sports, and polity.",
    iconName: "Globe",
    subjects: [
      { name: "History", defaultTopics: ["Ancient History", "Medieval History", "Modern World History", "Indian Freedom Struggle"] },
      { name: "Geography", defaultTopics: ["Physical Geography", "World Geography", "Indian Geography", "Climatology & Oceanography"] },
      { name: "Science", defaultTopics: ["Physics Concepts", "Chemistry in Everyday Life", "Biology & Human Anatomy", "Inventions & Discoveries"] },
      { name: "Sports", defaultTopics: ["Olympics History", "Major World Cups", "Sports Terminologies", "Famous Athletes & Records"] },
      { name: "Current Affairs", defaultTopics: ["International Summits", "National Policies", "Awards & Honors", "Recent Science & Tech Events"] },
      { name: "Economics", defaultTopics: ["Macroeconomics", "Microeconomics", "Indian Economy & Budgets", "Banking & inflation"] },
      { name: "Polity", defaultTopics: ["Indian Constitution", "Parliamentary System", "Judiciary", "Fundamental Rights & Duties", "Panchayati Raj"] },
      { name: "Space", defaultTopics: ["Solar System", "ISRO & NASA Missions", "Black Holes & Stars", "Space Exploration Milestones"] },
      { name: "Technology", defaultTopics: ["History of Computers", "Cybersecurity", "Internet Technologies", "Blockchain & Web3", "Emerging Tech Trends"] }
    ]
  }
];
