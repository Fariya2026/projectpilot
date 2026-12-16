import { useMemo, useRef, useState } from 'react';
import {
  Activity, ArrowDownToLine, ArrowLeft, ArrowRight, BookOpen, Boxes, Braces,
  Check, ChevronDown, CircleHelp, Clipboard, CloudUpload, Code2, Download,
  FileArchive, FileCode2, FileText, Github, GraduationCap, Layers3, LayoutDashboard,
  Lightbulb, LoaderCircle, LockKeyhole, MessageSquare, Mic2, Pencil, Play, Plus,
  Presentation, RotateCcw, Send, Sparkles, Target, Upload, WandSparkles, X,
} from 'lucide-react';
import JSZip from 'jszip';
import PptxGenJS from 'pptxgenjs';
import { jsPDF } from 'jspdf';

const navigation = [
  { id: 'overview', name: 'Overview', icon: LayoutDashboard },
  { id: 'viva', name: 'Viva practice', icon: MessageSquare },
  { id: 'slides', name: 'Presentation', icon: Presentation },
  { id: 'report', name: 'Project report', icon: FileText },
  { id: 'resume', name: 'Resume bullets', icon: GraduationCap },
];

const demonstrations = [
  {
    name: 'E-Commerce Website', tag: 'REACT · NODE.JS', mark: 'EC', color: 'violet',
    files: [
      { path: 'package.json', text: '{"name":"shopwise-store","dependencies":{"react":"^19.0.0","express":"^5.0.0","mongoose":"^8.0.0"}}' },
      { path: 'src/pages/ProductList.jsx', text: 'export const ProductList = () => { const products = []; return products.map(product => <ProductCard key={product.id} />); };\nexport const searchProducts = (query) => query.trim().toLowerCase();' },
      { path: 'src/pages/Checkout.jsx', text: 'export function Checkout() {\n  const [cart, setCart] = useState([]);\n  const [address, setAddress] = useState("");\n  const submitOrder = () => fetch("/api/orders", { method: "POST" });\n  return <form onSubmit={submitOrder}><input value={address} /></form>;\n}' },
      { path: 'src/components/Cart.jsx', text: 'export const calculateTotal = (items) => items.reduce((sum, item) => sum + item.price * item.quantity, 0);\nexport function Cart() { return <section>Shopping cart</section>; }' },
      { path: 'server/routes/auth.js', text: 'export const login = async (email, password) => database.users.findOne({ email, password });\nexport const register = async (user) => database.users.create(user);' },
      { path: 'server/models/Product.js', text: 'const ProductSchema = new Schema({ name: String, price: Number, description: String, category: String });\nexport default mongoose.model("Product", ProductSchema);' },
      { path: 'server/routes/orders.js', text: 'export const createOrder = async (userId, cart) => database.orders.insertOne({ userId, cart, status: "pending" });\nexport const listOrders = async () => database.orders.find();' },
      { path: 'src/styles.css', text: 'body { font-family: sans-serif; }\n.product-grid { display: grid; grid-template-columns: repeat(3, 1fr); }\n.button { padding: 12px 20px; }' },
    ],
  },
  {
    name: 'Student Management System', tag: 'PYTHON · SQLITE', mark: 'ST', color: 'coral',
    files: [
      { path: 'main.py', text: 'from flask import Flask\nfrom database import db\napp = Flask(__name__)\n@app.route("/students")\ndef list_students():\n    return db.query("SELECT * FROM students")\n@app.route("/attendance", methods=["POST"])\ndef mark_attendance():\n    return db.execute("INSERT INTO attendance VALUES (?, ?)")' },
      { path: 'database.py', text: 'import sqlite3\nconnection = sqlite3.connect("students.db")\ndef get_student(student_id):\n    return connection.execute("SELECT * FROM students WHERE id = ?", (student_id,)).fetchone()\ndef add_student(name, grade):\n    connection.execute("INSERT INTO students (name, grade) VALUES (?, ?)", (name, grade))' },
      { path: 'models/student.py', text: 'class Student:\n    def __init__(self, name, grade, email):\n        self.name = name\n        self.grade = grade\n        self.email = email\n\ndef calculate_grade(scores):\n    return sum(scores) / len(scores)' },
      { path: 'templates/dashboard.html', text: '<h1>Student dashboard</h1><p>Attendance overview</p><form action="/students"><input name="search"></form>' },
      { path: 'static/styles.css', text: 'body { font-family: sans-serif; }\ntable { width: 100%; }\n.dashboard { display: grid; }' },
      { path: 'reports/attendance.py', text: 'def generate_attendance_report(records):\n    return [record for record in records if record.present]\ndef export_report(records, filename):\n    return write_csv(records, filename)' },
    ],
  },
  {
    name: 'Real-Time Chat App', tag: 'REACT · FIREBASE', mark: 'CH', color: 'mint',
    files: [
      { path: 'package.json', text: '{"name":"chatter-live","dependencies":{"react":"^19.0.0","firebase":"^11.0.0"}}' },
      { path: 'src/components/ChatRoom.jsx', text: 'export function ChatRoom({ roomId }) {\n  const [messages, setMessages] = useState([]);\n  const sendMessage = async (text) => database.collection("messages").add({ text, roomId, createdAt: Date.now() });\n  return <MessageList messages={messages} onSend={sendMessage} />;\n}' },
      { path: 'src/components/MessageList.jsx', text: 'export const formatTime = (timestamp) => new Date(timestamp).toLocaleTimeString();\nexport function MessageList({ messages }) { return messages.map(message => <p>{message.text}</p>); }' },
      { path: 'src/services/auth.js', text: 'export const signIn = (email, password) => auth.signInWithEmailAndPassword(email, password);\nexport const signOut = () => auth.signOut();\nexport const register = (email, password) => auth.createUserWithEmailAndPassword(email, password);' },
      { path: 'src/services/notifications.js', text: 'export const subscribe = (userId) => onSnapshot(collection(database, "notifications"), (snapshot) => snapshot.docs);' },
      { path: 'src/styles.css', text: 'body { font-family: sans-serif; }\n.message { border-radius: 12px; padding: 10px; }' },
    ],
  },
];

const questionBank = {
  easy: [
    { q: 'What is the main purpose of {name}?', hint: 'Think about the problem it solves for its users.', answer: '{name} helps users handle its core workflow more easily by bringing the project’s main tools and features into one solution.' },
    { q: 'Which technologies did you use to build this project, and why?', hint: 'Mention your main language, framework, and database.', answer: 'I chose {stack} because they make it possible to build the interface, application logic, and data layer efficiently.' },
    { q: 'Who is the intended user of this project?', hint: 'Describe the person who experiences the problem you identified.', answer: 'The project is designed for people who need a straightforward and reliable way to complete its central task.' },
    { q: 'Which feature are you most proud of?', hint: 'Choose a feature that demonstrates the project’s value.', answer: 'I am proud of the core workflow because it brings the main functionality together and makes the experience easy to follow.' },
    { q: 'How do you start or run the application?', hint: 'Walk through the first step a new user or developer takes.', answer: 'First I install the project dependencies, set up any required environment values, and run the development or application entry point.' },
  ],
  medium: [
    { q: 'How does the architecture of {name} work?', hint: 'Follow a request from its interface through the application logic to the data.', answer: 'The interface collects user input and presents the result, the application logic validates and processes it, and the data layer stores or retrieves the information.' },
    { q: 'How does the application handle invalid input or errors?', hint: 'Mention validation, feedback, and what happens when something fails.', answer: 'The application should validate input at its boundaries, return a clear message when something is invalid, and handle failures without losing user context.' },
    { q: 'What would you improve if you had another week to work on it?', hint: 'Name one measurable improvement, not a vague redesign.', answer: 'I would strengthen test coverage and accessibility first, then use feedback and performance data to prioritize the next feature.' },
  ],
  hard: [
    { q: 'What technical trade-off did you make, and what would change at a larger scale?', hint: 'Consider performance, security, or how the data is organized.', answer: 'I prioritized a simple architecture to ship the core workflow. At larger scale I would measure the bottlenecks, add appropriate caching or indexing, and split services only where load justifies it.' },
    { q: 'How would you secure user data and verify the project is reliable?', hint: 'Think about authentication, protecting secrets, tests, and least privilege.', answer: 'I would use established authentication, validate permissions on the server, store secrets outside source control, and verify critical workflows with automated unit and integration tests.' },
  ],
};

const slideIcons = [Lightbulb, Target, CircleHelp, Boxes, Layers3, Sparkles, Play, ArrowRight];
const slideTopics = [
  ['Introduction', 'Set the scene: what this project is and who it serves.', 'Name the real-world context behind the work.'],
  ['Problem statement', 'Identify the user challenge this project addresses.', 'Explain why existing approaches fall short.'],
  ['Technologies used', 'Highlight the languages, frameworks, and tools in the codebase.', 'Connect each technology to its role.'],
  ['System design', 'Trace how the interface, logic, and data fit together.', 'Walk through one typical request.'],
  ['Key features', 'Showcase the core workflows identified in the project.', 'Focus on outcomes for the user.'],
  ['Demo and output', 'Present the main results or typical user journey.', 'Choose one flow to demonstrate live.'],
  ['Testing and learnings', 'Share how the project was tested and what you learned.', 'Mention one challenge you solved.'],
  ['Conclusion and next steps', 'Recap the impact and outline a practical next step.', 'End with a direction for future development.'],
];

const sourceExtensions = new Set([
  'js', 'jsx', 'ts', 'tsx', 'py', 'html', 'css', 'scss', 'java', 'kt', 'go', 'rs',
  'php', 'rb', 'c', 'cpp', 'h', 'cs', 'sql', 'vue', 'svelte', 'json', 'md', 'yaml', 'yml',
]);
const ignoredSegments = new Set(['node_modules', 'vendor', '.git', 'dist', 'build', 'coverage', '.next', '__pycache__']);

function sanitizeName(name) {
  return name.replace(/[^\w.-]+/g, ' ').replace(/\s+/g, ' ').trim() || 'My Project';
}

function projectFromFiles(files, fallbackName) {
  const cleaned = files.filter((file) => file.path && !file.path.split('/').some((part) => ignoredSegments.has(part)));
  const usable = cleaned.filter((file) => sourceExtensions.has(file.path.split('.').pop()?.toLowerCase()));
  const stackMap = {
    js: 'JavaScript', jsx: 'React', ts: 'TypeScript', tsx: 'React', py: 'Python', html: 'HTML',
    css: 'CSS', scss: 'SCSS', java: 'Java', kt: 'Kotlin', go: 'Go', rs: 'Rust', php: 'PHP',
    rb: 'Ruby', c: 'C', cpp: 'C++', h: 'C', cs: 'C#', sql: 'SQL', vue: 'Vue', svelte: 'Svelte',
  };
  const extensionCounts = new Map();
  const body = usable.map((file) => {
    const extension = file.path.split('.').pop()?.toLowerCase();
    if (extension && stackMap[extension]) extensionCounts.set(stackMap[extension], (extensionCounts.get(stackMap[extension]) || 0) + 1);
    return file.text || '';
  }).join('\n');
  const stack = [...extensionCounts.entries()].sort((a, b) => b[1] - a[1]).map(([technology]) => technology).filter((technology, index, list) => !(technology === 'JavaScript' && list.includes('React')));
  const features = [];
  const featurePatterns = [
    [/auth|login|sign.?in|register|password/i, 'User authentication and account management'],
    [/checkout|cart|product|payment|order/i, 'Product browsing and order processing'],
    [/chat|message|socket|conversation/i, 'Real-time messaging and conversation flow'],
    [/student|attendance|grade|course|enroll/i, 'Student records, attendance, and academic tracking'],
    [/search|filter|query/i, 'Search and filtered results'],
    [/upload|file|image/i, 'File and media handling'],
    [/database|mongoose|sqlite|postgres|mysql|firebase|prisma/i, 'Persistent data storage and retrieval'],
    [/report|export|download|csv/i, 'Reports and exportable project data'],
    [/admin|dashboard|analytics/i, 'An overview dashboard and administrative tools'],
    [/api|route|controller|endpoint/i, 'Structured application routes and data flow'],
  ];
  for (const [pattern, feature] of featurePatterns) if (pattern.test(body) || pattern.test(usable.map((file) => file.path).join(' '))) features.push(feature);
  if (!features.length) features.push('A structured application with organized source files', 'Reusable components and clearly separated project modules');
  const firstFile = usable.find((file) => /package\.json$/.test(file.path));
  let detectedName = fallbackName;
  if (firstFile) {
    try { detectedName = JSON.parse(firstFile.text).name || fallbackName; } catch { /* malformed manifests are ignored */ }
  }
  const displayName = sanitizeName(detectedName.split('/').pop().replace(/[-_]/g, ' '));
  const lines = usable.reduce((total, file) => total + (file.text ? file.text.split(/\r?\n/).length : 0), 0);
  const techLabel = stack.length ? stack.slice(0, 4).join(', ') : 'project files';
  return {
    name: displayName,
    stack: stack.slice(0, 7),
    totalFiles: cleaned.length,
    totalLines: lines,
    features: [...features.slice(0, 5), ...featurePatterns.map(([, feature]) => feature).filter((feature) => !features.includes(feature))].slice(0, 5),
    summary: [
      `${displayName} is built with ${techLabel}.`,
      `The codebase contains ${usable.length} source files and approximately ${lines.toLocaleString()} lines of code.`,
      features[0] ? `Its project structure suggests ${features[0].toLowerCase()}.` : 'The codebase uses clearly organized project modules.',
      'Use this overview as a starting point for your presentation and project report.',
    ],
  };
}

function getQuestions(name, stack) {
  const technologies = stack.slice(0, 3).join(', ') || 'your chosen programming languages and tools';
  return Object.entries(questionBank).flatMap(([difficulty, questions]) => questions.map((item) => ({
    ...item,
    difficulty,
    q: item.q.replaceAll('{name}', name),
    answer: item.answer.replaceAll('{name}', name).replaceAll('{stack}', technologies),
  })));
}

function IconButton({ label, children, onClick, className = '' }) {
  return <button type="button" title={label} aria-label={label} onClick={onClick} className={`icon-button ${className}`}>{children}</button>;
}

function App() {
  const [project, setProject] = useState(null);
  const [page, setPage] = useState('overview');
  const [sourceMode, setSourceMode] = useState('github');
  const [input, setInput] = useState('');
  const [codeInput, setCodeInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [busyText, setBusyText] = useState('');
  const [dragging, setDragging] = useState(false);
  const [notice, setNotice] = useState('');
  const fileInput = useRef(null);
  const folderInput = useRef(null);
  const timer = useRef(null);

  const notify = (message) => {
    setNotice(message);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setNotice(''), 2600);
  };

  const loadFiles = async (files, name) => {
    if (!files.length) return;
    setBusy(true);
    setBusyText('Reading your project files…');
    try {
      const entries = [];
      for (const file of files) {
        if (file.name.toLowerCase().endsWith('.zip')) {
          const archive = await JSZip.loadAsync(file);
          const paths = Object.keys(archive.files).filter((path) => !archive.files[path].dir && !path.split('/').some((part) => ignoredSegments.has(part)) && sourceExtensions.has(path.split('.').pop()?.toLowerCase())).slice(0, 200);
          for (const path of paths) entries.push({ path, text: await archive.files[path].async('string') });
        } else if (sourceExtensions.has(file.name.split('.').pop()?.toLowerCase())) {
          entries.push({ path: file.webkitRelativePath || file.name, text: await file.text() });
        }
      }
      if (!entries.length) throw new Error('No readable source files found. Try a project folder or ZIP containing code files.');
      setProject(projectFromFiles(entries, name || files[0].webkitRelativePath?.split('/')[0] || files[0].name.replace(/\.zip$/i, '')));
      setPage('overview');
      setInput('');
      notify(`Project ready. Analyzed ${entries.length} files.`);
    } catch (error) {
      notify(error.message || 'Could not read those files. Try a source folder or ZIP.');
    } finally {
      setBusy(false);
      setBusyText('');
    }
  };

  const loadGitHub = async () => {
    const match = input.trim().match(/(?:https?:\/\/)?(?:www\.)?github\.com\/([^/]+)\/([^/#?]+)(?:\.git)?(?:[/?#].*)?$/i);
    if (!match) return notify('Enter a public GitHub repository URL to get started.');
    const [, owner, repo] = match;
    setBusy(true);
    setBusyText('Fetching public repository…');
    try {
      const headers = { Accept: 'application/vnd.github+json' };
      const response = await fetch(`https://api.github.com/repos/${owner}/${repo}`, { headers });
      if (!response.ok) throw new Error(response.status === 403 ? 'GitHub rate limit reached. Try uploading a ZIP instead.' : 'Repository not found or not publicly accessible.');
      const details = await response.json();
      const treeResponse = await fetch(`https://api.github.com/repos/${owner}/${repo}/git/trees/${encodeURIComponent(details.default_branch)}?recursive=1`, { headers });
      if (!treeResponse.ok) throw new Error('Could not read the repository files. A ZIP upload works as an alternative.');
      const tree = await treeResponse.json();
      const files = (tree.tree || []).filter((item) => item.type === 'blob' && item.size < 120000 && sourceExtensions.has(item.path.split('.').pop()?.toLowerCase()) && !item.path.split('/').some((part) => ignoredSegments.has(part))).slice(0, 35);
      const entries = await Promise.all(files.map(async (file) => {
        const result = await fetch(`https://raw.githubusercontent.com/${owner}/${repo}/${encodeURIComponent(details.default_branch)}/${file.path.split('/').map(encodeURIComponent).join('/')}`);
        return { path: file.path, text: result.ok ? await result.text() : '' };
      }));
      if (!entries.some((entry) => entry.text)) throw new Error('No readable source files found in this public repository.');
      setProject(projectFromFiles(entries, details.name));
      setPage('overview');
      notify(`Public repository analyzed: ${entries.length} files.`);
    } catch (error) {
      notify(error.message || 'Unable to analyze that repository.');
    } finally {
      setBusy(false);
      setBusyText('');
    }
  };

  const analyzeCode = () => {
    if (!codeInput.trim()) return notify('Paste some project code first.');
    setProject(projectFromFiles([{ path: 'pasted-project.js', text: codeInput }], 'My Pasted Project'));
    setPage('overview');
    notify('Your pasted code has been analyzed.');
  };

  const loadDemo = (demo) => {
    setProject(projectFromFiles(demo.files, demo.name));
    setPage('overview');
    notify(`${demo.name} demo loaded.`);
  };

  const questions = useMemo(() => project ? getQuestions(project.name, project.stack) : [], [project]);

  const renderPage = () => {
    if (!project) return <Welcome onLoadDemo={loadDemo} sourceMode={sourceMode} setSourceMode={setSourceMode} input={input} setInput={setInput} codeInput={codeInput} setCodeInput={setCodeInput} busy={busy} busyText={busyText} dragging={dragging} setDragging={setDragging} fileInput={fileInput} folderInput={folderInput} loadFiles={loadFiles} loadGitHub={loadGitHub} analyzeCode={analyzeCode} />;
    if (page === 'viva') return <VivaPage project={project} questions={questions} notify={notify} />;
    if (page === 'slides') return <SlidesPage project={project} notify={notify} />;
    if (page === 'report') return <ReportPage project={project} notify={notify} />;
    if (page === 'resume') return <ResumePage project={project} notify={notify} />;
    return <Overview project={project} questions={questions} onNavigate={setPage} onNew={() => { setProject(null); setPage('overview'); }} />;
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <button type="button" className="brand" onClick={() => setPage('overview')} aria-label="ProjectPilot home">
          <span className="brand-mark"><NavigationMark /></span>
          <span>project<span className="brand-light">pilot</span></span>
        </button>
        <div className="sidebar-label">WORKSPACE</div>
        <nav className="primary-nav" aria-label="Main navigation">
          {navigation.map(({ id, name, icon: Icon }) => (
            <button type="button" key={id} onClick={() => project ? setPage(id) : notify('Choose a project to unlock your workspace.')} className={`nav-item ${page === id && project ? 'active' : ''}`}>
              <Icon size={17} strokeWidth={1.8} /><span>{name}</span>
              {id === 'viva' && project && <span className="nav-count">10</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-rule" />
        <div className="sidebar-label">YOUR PROJECT</div>
        {project ? (
          <button type="button" className="current-project" onClick={() => setPage('overview')}>
            <span className="project-mini-icon"><Code2 size={16} /></span>
            <span className="project-mini-copy"><strong>{project.name}</strong><span>Ready to present</span></span>
            <span className="project-ready-dot" />
          </button>
        ) : <div className="empty-project">Your next big thing starts here.</div>}
        <div className="sidebar-bottom">
          <div className="privacy-note"><LockKeyhole size={15} /><span>Your work stays on your device.</span></div>
          <div className="user-profile"><div className="user-avatar">P</div><div className="user-meta"><strong>Personal workspace</strong><span>Free plan</span></div><ChevronDown size={16} className="profile-chevron" /></div>
        </div>
      </aside>

      <div className="workspace">
        <header className="topbar">
          <div className="breadcrumb"><span>Workspace</span><span className="crumb-separator">/</span><strong>{project ? project.name : 'Your projects'}</strong></div>
          <div className="topbar-actions"><span className="secure-label"><span className="online-dot" />All progress saved locally</span><button type="button" className="topbar-help" onClick={() => notify('Upload a project folder, ZIP, GitHub link, or paste your code.')}><CircleHelp size={17} /> Help</button></div>
        </header>
        <main className="main-content" key={`${project?.name || 'welcome'}-${page}`}>
          {project && <div className="page-heading"><div><div className="eyebrow">YOUR PERSONAL PROJECT STUDIO</div><h1>{navigation.find((item) => item.id === page)?.name || 'Overview'}</h1></div>{page === 'overview' && <button className="secondary-button new-project-button" onClick={() => { setProject(null); setPage('overview'); }}><Plus size={16} /> New project</button>}</div>}
          {renderPage()}
          <footer className="footer-note"><span>Made for projects worth talking about.</span><span>PROJECTPILOT <span className="footer-dot">✳</span> 2026</span></footer>
        </main>
      </div>
      {notice && <div role="status" className="toast"><span className="toast-mark"><Check size={15} /></span>{notice}<button type="button" title="Dismiss notification" onClick={() => setNotice('')}><X size={15} /></button></div>}
    </div>
  );
}

function NavigationMark() {
  return <svg viewBox="0 0 34 34" fill="none" aria-hidden="true"><path d="M17 3.8 30.1 26.4a2.2 2.2 0 0 1-1.9 3.3H5.8a2.2 2.2 0 0 1-1.9-3.3L17 3.8Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" /><path d="m17 3.8 1.8 13.1-9.4 6.7m9.4-6.7 8.3 7.6" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" /></svg>;
}

function Welcome({ onLoadDemo, sourceMode, setSourceMode, input, setInput, codeInput, setCodeInput, busy, busyText, dragging, setDragging, fileInput, folderInput, loadFiles, loadGitHub, analyzeCode }) {
  const acceptDrop = (event) => {
    event.preventDefault();
    setDragging(false);
    const files = Array.from(event.dataTransfer.files || []);
    if (files.length) loadFiles(files);
  };

  return (
    <div className="welcome-view">
      <section className="hero-panel">
        <div className="hero-copy">
          <div className="hero-overline"><span className="hero-spark"><Sparkles size={13} /></span> ALL BY YOU. READY FOR THE ROOM.</div>
          <h1>Your project.<br />A <span>presentation</span><br />worth remembering.</h1>
          <p>Viva practice, polished slides, and a proper report. Everything your project needs, built by you in one place.</p>
          <div className="hero-avatars"><span><FileText size={14} /></span><span><Presentation size={14} /></span><span><Mic2 size={14} /></span><span className="hero-note">One project. Fully prepared.</span></div>
        </div>
        <div className="hero-art" aria-label="A project overview, slide deck, and viva questions ready to present">
          <div className="orbit orbit-one" /><div className="orbit orbit-two" />
          <div className="art-scribble"><span className="art-scribble-line" /><span>YOUR WORK,</span><strong>READY TO GO.</strong></div>
          <div className="art-project-card">
            <div className="art-card-heading"><span className="art-app-icon"><Braces size={15} /></span><span className="art-window-dots"><i /><i /><i /></span></div>
            <div className="art-code-block"><i>01</i><b /><span /></div><div className="art-code-block"><i>02</i><span /><b /></div><div className="art-code-block"><i>03</i><b /><b /></div>
            <div className="art-card-footer"><span><span className="online-dot" /> project analyzed</span><span>100%</span></div>
          </div>
          <div className="art-float-slide"><span><Presentation size={16} /></span><strong>Presentation</strong><i>08 slides</i><div className="slide-stack"><b /><b /><b /><b /></div></div>
          <div className="art-float-viva"><span><MessageSquare size={15} /></span><div><strong>Viva practice</strong><i>10 questions ready</i></div><span className="art-viva-check"><Check size={12} /></span></div>
          <div className="art-star star-one">✳</div><div className="art-star star-two">✳</div>
        </div>
        <div className="hero-footnote"><span>01 — YOUR PROJECT, UNDERSTOOD</span><span>INDEPENDENT BY DESIGN <span>·</span> BUILT AROUND YOU</span></div>
      </section>

      <section className="upload-section">
        <div className="section-title-row"><div><div className="eyebrow"><span className="section-step">01</span> START WITH WHAT YOU'VE BUILT</div><h2>Bring your project in.</h2></div><span className="upload-privacy"><LockKeyhole size={14} /> Your code stays yours</span></div>
        <div className="upload-card">
          <div className="source-tabs" role="tablist" aria-label="Choose a project source">
            <button type="button" role="tab" aria-selected={sourceMode === 'github'} onClick={() => setSourceMode('github')} className={sourceMode === 'github' ? 'selected' : ''}><Github size={15} /> GitHub</button>
            <button type="button" role="tab" aria-selected={sourceMode === 'code'} onClick={() => setSourceMode('code')} className={sourceMode === 'code' ? 'selected' : ''}><Code2 size={15} /> Paste code</button>
            <button type="button" role="tab" aria-selected={sourceMode === 'files'} onClick={() => setSourceMode('files')} className={sourceMode === 'files' ? 'selected' : ''}><Upload size={15} /> Project files</button>
          </div>
          {sourceMode === 'github' ? <div className="source-panel"><label htmlFor="github-url" className="input-label">PUBLIC REPOSITORY</label><div className="github-input-wrap"><Github size={18} /><input id="github-url" value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={(event) => event.key === 'Enter' && loadGitHub()} placeholder="https://github.com/you/your-project" /><button type="button" className="connect-button" onClick={loadGitHub} disabled={busy}>{busy ? <LoaderCircle className="spinning" size={16} /> : <>Analyze <ArrowRight size={15} /></>}</button></div><p className="source-hint">Public repositories only. Your project is analyzed directly in your browser.</p></div> : null}
          {sourceMode === 'code' ? <div className="source-panel"><label htmlFor="code-paste" className="input-label">PASTE A PIECE OF YOUR PROJECT</label><textarea id="code-paste" className="code-textarea" value={codeInput} onChange={(event) => setCodeInput(event.target.value)} placeholder={'// Drop in a file, function, or a few lines\nfunction myProject() {\n  // your code goes here\n}'} /><div className="source-panel-actions"><span className="source-hint">Paste any language. No setup, no sign-up.</span><button type="button" className="connect-button" onClick={analyzeCode}>Analyze code <ArrowRight size={15} /></button></div></div> : null}
          {sourceMode === 'files' ? <div className="source-panel"><div className={`drop-zone ${dragging ? 'dragging' : ''}`} onDragOver={(event) => { event.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={acceptDrop}><div className="drop-icon"><CloudUpload size={22} /></div><strong>{busy ? busyText : 'Drop your project folder or ZIP here'}</strong><span>ZIP, Python, JavaScript, and other source files</span><div className="file-pickers"><button type="button" className="file-pick" onClick={() => fileInput.current?.click()}><FileArchive size={15} /> Choose a ZIP</button><button type="button" className="file-pick file-pick-muted" onClick={() => folderInput.current?.click()}><FileCode2 size={15} /> Choose a folder</button></div></div><input ref={fileInput} hidden type="file" accept=".zip,.js,.jsx,.ts,.tsx,.py,.html,.css,.java,.go,.rs,.php,.sql,.md" onChange={(event) => loadFiles(Array.from(event.target.files || []))} /><input ref={folderInput} hidden type="file" multiple webkitdirectory="" directory="" onChange={(event) => loadFiles(Array.from(event.target.files || []))} /><p className="source-hint file-hint"><LockKeyhole size={12} /> Source files are read locally and never uploaded.</p></div> : null}
        </div>
      </section>

      <section className="demo-section"><div className="demo-head"><div><div className="eyebrow"><span className="section-step">02</span> JUST EXPLORING?</div><h2>Take a project for a spin.</h2></div><span>NO SETUP NEEDED <ArrowRight size={13} /></span></div><div className="demo-grid">{demonstrations.map((demo) => <button type="button" key={demo.name} onClick={() => onLoadDemo(demo)} className="demo-card"><span className={`demo-mark ${demo.color}`}>{demo.mark}<span className="demo-arrow"><ArrowRight size={14} /></span></span><span className="demo-name">{demo.name}</span><span className="demo-tag">{demo.tag}</span></button>)}</div></section>
      <div className="welcome-bottom"><div className="trust-divider" /><span><span className="online-dot" /> PRIVATE BY DEFAULT</span><span>ONE PERSON IS ALL IT TAKES.</span></div>
    </div>
  );
}

function Overview({ project, questions, onNavigate, onNew }) {
  const iconMap = [FileText, Presentation, Mic2, Target, BookOpen];
  const shortcuts = [
    { id: 'viva', title: 'Get viva-ready', desc: 'Practice with 10 questions from your project.', icon: MessageSquare, tag: '10 QUESTIONS', color: 'violet' },
    { id: 'slides', title: 'Build your slides', desc: 'Turn your work into an 8-slide deck.', icon: Presentation, tag: '8 SLIDES', color: 'coral' },
    { id: 'report', title: 'Write your report', desc: 'Start with your code, finish with a report.', icon: FileText, tag: '10 PAGES', color: 'mint' },
    { id: 'resume', title: 'Talk about your work', desc: 'Describe this project on your resume.', icon: GraduationCap, tag: '3 BULLETS', color: 'yellow' },
  ];
  return <div className="overview-view">
    <section className="project-banner"><div className="banner-copy"><div className="banner-chip"><span className="online-dot" /> PROJECT ANALYZED</div><h2>{project.name}</h2><p>{project.summary[0]} Here's the overview of your codebase and everything you've got ready to build on.</p><div className="banner-tech">{(project.stack.length ? project.stack : ['Source code']).slice(0, 5).map((technology) => <span key={technology}>{technology}</span>)}</div></div><div className="banner-art"><div className="banner-orbit"/><div className="banner-icon-plate"><Braces size={30} /></div><div className="banner-floating-banner banner-floating-one"><span className="banner-float-icon violet"><Activity size={14} /></span><span><strong>Analyzed</strong><i>{project.totalFiles} project files</i></span></div><div className="banner-floating-banner banner-floating-two"><span className="banner-float-icon mint"><Check size={14} /></span><span><strong>Good to go</strong><i>Your tools are waiting</i></span></div><span className="banner-art-star">✳</span></div><div className="banner-project-tag"><Code2 size={13} /> YOUR PROJECT STUDIO <span>·</span> ALL YOURS</div></section>
    <div className="stats-row"><Stat icon={FileCode2} value={project.totalFiles.toLocaleString()} label="PROJECT FILES" sub="Source files found" tone="violet" /><Stat icon={Braces} value={project.totalLines.toLocaleString()} label="LINES OF CODE" sub="Across the codebase" tone="coral" /><Stat icon={Boxes} value={project.stack.length.toString()} label="TECHNOLOGIES" sub="Languages detected" tone="mint" /><Stat icon={Target} value={questions.length.toString()} label="VIVA QUESTIONS" sub="5 easy · 3 medium · 2 hard" tone="yellow" /></div>
    <div className="overview-grid"><section className="analysis-panel"><div className="panel-heading"><div><div className="eyebrow"><span className="section-step">01</span> THE QUICK READ</div><h3>Your project, understood.</h3></div><span className="analyst-pill"><Sparkles size={12} /> PROJECT ANALYSIS</span></div><p className="analysis-summary">{project.summary.join(' ')}</p><div className="feature-divider"/><span className="input-label">FEATURES DETECTED</span><div className="feature-list">{project.features.map((feature, index) => <div className="feature-line" key={feature}><span className="feature-index">0{index + 1}</span><span>{feature}</span><Check size={14} /></div>)}</div></section>
      <section className="launch-panel"><div className="eyebrow"><span className="section-step">02</span> MAKE IT COUNT</div><h3>One project.<br />Four ways to show up.</h3><div className="launch-steps"><span><span className="launch-step-number">01</span> Know what to say</span><span><span className="launch-step-number">02</span> Show what you built</span><span><span className="launch-step-number">03</span> Feel ready to present</span></div><button type="button" className="launch-cta" onClick={() => onNavigate('viva')}>Let's get you ready <ArrowRight size={16} /></button></section></div>
    <section className="shortcuts-section"><div className="shortcut-heading"><div><div className="eyebrow"><span className="section-step">03</span> YOUR TOOLKIT</div><h3>Make something of it.</h3></div><button type="button" className="text-action" onClick={onNew}>Start another project <ArrowRight size={14} /></button></div><div className="shortcut-grid">{shortcuts.map(({ id, title, desc, icon: Icon, tag, color }) => <button type="button" className="shortcut-card" key={id} onClick={() => onNavigate(id)}><div className={`shortcut-icon ${color}`}><Icon size={18} /></div><span className="shortcut-tag">{tag}</span><strong>{title}</strong><span className="shortcut-desc">{desc}</span><span className="shortcut-arrow"><ArrowRight size={15} /></span></button>)}</div></section>
    <div className="overview-bottom"><span><span className="online-dot" /> YOUR WORK STAYS LOCAL</span><span>KNOW THE WORK. OWN THE ROOM.</span></div>
  </div>;
}

function Stat({ icon: Icon, value, label, sub, tone }) {
  return <div className="stat-item"><span className={`stat-icon ${tone}`}><Icon size={17} /></span><span className="stat-label">{label}</span><strong className="stat-value">{value}</strong><span className="stat-sub">{sub}</span></div>;
}

function VivaPage({ project, questions, notify }) {
  const [visibleHints, setVisibleHints] = useState({});
  const [visibleAnswers, setVisibleAnswers] = useState({});
  const [mockOpen, setMockOpen] = useState(false);
  const [mockIndex, setMockIndex] = useState(0);
  const [mockAnswer, setMockAnswer] = useState('');
  const [mockFeedback, setMockFeedback] = useState(null);
  const topFive = [questions[0], questions[5], questions[6], questions[8], questions[9]];
  const assessAnswer = () => {
    if (!mockAnswer.trim()) return notify('Write a few words before asking for feedback.');
    const words = mockAnswer.trim().split(/\s+/).length;
    const score = Math.max(2, Math.min(10, Math.round(3 + words / 8 + (mockAnswer.includes('.') ? 1 : 0))));
    const tip = words < 15 ? 'Add one more point about the users, the technical choices, or a concrete example.' : 'Nice structure. Tie that explanation back to what you built and why it matters.';
    setMockFeedback({ score, tip });
  };
  return <div className="tool-view viva-view">
    <section className="tool-intro viva-intro"><div><div className="eyebrow"><span className="section-step">PRACTICE 01</span> WALK IN PREPARED</div><h2>Know your work.<br /><span>Own the room.</span></h2><p>Questions built around {project.name}. Take a breath, think it through, and practice in your own time.</p><div className="difficulty-pills"><span><i className="difficulty-dot easy" />5 EASY</span><span><i className="difficulty-dot medium" />3 MEDIUM</span><span><i className="difficulty-dot hard" />2 HARD</span></div></div><div className="viva-stamp"><span><Mic2 size={24} /></span><strong>VIVA<br />PRACTICE</strong><i>YOU'VE GOT THIS</i></div></section>
    <div className="viva-layout"><div className="question-column"><div className="tool-section-head"><div><div className="eyebrow">THE QUESTION BANK</div><h3>10 questions to know cold.</h3></div><span className="question-total">{questions.length} TOTAL</span></div>
      {questions.map((question, index) => <article className="question-card" key={question.q}><div className="question-meta"><span className={`question-number ${question.difficulty}`}>Q{String(index + 1).padStart(2, '0')}</span><span className={`difficulty-label ${question.difficulty}`}>{question.difficulty}</span></div><h4>{question.q}</h4><div className="question-actions"><button type="button" className={`quiet-action ${visibleHints[index] ? 'active' : ''}`} onClick={() => setVisibleHints({ ...visibleHints, [index]: !visibleHints[index] })}><Lightbulb size={14} />{visibleHints[index] ? 'Hide hint' : 'Get a hint'}</button><button type="button" className={`quiet-action ${visibleAnswers[index] ? 'active' : ''}`} onClick={() => setVisibleAnswers({ ...visibleAnswers, [index]: !visibleAnswers[index] })}><BookOpen size={14} />{visibleAnswers[index] ? 'Hide model answer' : 'See model answer'}</button></div>{visibleHints[index] && <p className="reveal-note"><Lightbulb size={14} />{question.hint}</p>}{visibleAnswers[index] && <p className="reveal-note answer-note"><BookOpen size={14} />{question.answer}</p>}</article>)}
    </div><aside className="viva-aside"><div className="top-questions-panel"><div className="top-questions-heading"><span><Sparkles size={15} /></span><div><div className="eyebrow">START HERE</div><h3>Five worth knowing.</h3></div></div><p>The questions to feel confident answering first.</p><ol>{topFive.map((question, index) => <li key={question.q}><span>0{index + 1}</span>{question.q}</li>)}</ol><button type="button" className="top-questions-cta" onClick={() => document.querySelector('.question-card')?.scrollIntoView({ behavior: 'smooth', block: 'center' })}>Practice these first <ArrowDownToLine size={14} /></button></div>
      <div className="mock-card"><span className="mock-icon"><MessageSquare size={18} /></span><span className="eyebrow">A LITTLE MORE REAL</span><h3>Try a mock viva.</h3><p>One question at a time, your own answers, thoughtful feedback.</p><button type="button" className="mock-start" onClick={() => { setMockOpen(!mockOpen); setMockFeedback(null); }}>{mockOpen ? <><X size={15} /> Close practice</> : <><Play size={14} /> Start practice <ArrowRight size={14} /></>}</button>
        {mockOpen && <div className="mock-chat"><div className="mock-progress">QUESTION {String(mockIndex + 1).padStart(2, '0')} OF {String(questions.length).padStart(2, '0')}</div><div className="mock-question">{questions[mockIndex].q}</div><textarea aria-label="Type your viva answer" className="mock-answer-input" rows="4" value={mockAnswer} onChange={(event) => setMockAnswer(event.target.value)} placeholder="Take your time. There's no rush…" onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey && !mockFeedback) { event.preventDefault(); assessAnswer(); } }} />{mockFeedback ? <div className="mock-feedback"><div className="score-badge"><strong>{mockFeedback.score}</strong><span>/10</span></div><div><strong>{mockFeedback.score >= 7 ? 'Good answer.' : 'A good place to build from.'}</strong><p>{mockFeedback.tip}</p></div></div> : <button type="button" className="mock-submit" onClick={assessAnswer}>Get feedback <Send size={14} /></button>}{mockFeedback && <button type="button" className="mock-next" onClick={() => { setMockIndex((mockIndex + 1) % questions.length); setMockAnswer(''); setMockFeedback(null); }}>Next question <ArrowRight size={14} /></button>}</div>}</div>
    </aside></div>
  </div>;
}

function buildSlides(project) {
  const tech = project.stack.slice(0, 4);
  return [
    { title: project.name, bullets: [`A practical project built with ${tech.slice(0, 2).join(' and ') || 'modern technologies'}`, `${project.totalFiles} source files · approximately ${project.totalLines.toLocaleString()} lines of code`, 'Project presentation'] },
    { title: 'Introduction', bullets: [`${project.name} is designed to address a real-world user need.`, project.summary[0], `Built with ${tech.join(', ') || 'a focused application stack'}.`] },
    { title: 'Problem statement', bullets: [`Understanding the challenge users face today.`, `${project.features[0] || 'A more straightforward core workflow'} can make the experience more effective.`, 'This project brings a clear, practical solution to that problem.'] },
    { title: 'Technologies used', bullets: tech.length ? tech.map((item) => `${item} — detected in the project source.`).slice(0, 4) : ['Project source files identified.', 'The codebase uses a focused, maintainable structure.', 'Technology roles can be tailored in the slide editor.'] },
    { title: 'System design', bullets: ['User input enters through the application interface.', 'Application logic validates and processes each action.', 'Structured project modules keep responsibilities organized.', 'Results are delivered back to the user.'] },
    { title: 'Key features', bullets: project.features.slice(0, 4).map((feature) => `${feature}.`) },
    { title: 'Demo and output', bullets: ['Introduce the main user journey.', 'Demonstrate the project’s most important workflow.', `Show results from ${project.name}.`, 'Connect the output to the original problem.'] },
    { title: 'Conclusion and next steps', bullets: [`${project.name} turns a clear project goal into a working solution.`, 'Test with real users and refine based on feedback.', 'Expand reliability, accessibility, and feature coverage.'] },
  ];
}

function SlidesPage({ project, notify }) {
  const [slides, setSlides] = useState(() => buildSlides(project));
  const [editing, setEditing] = useState(null);
  const downloadPptx = async () => {
    const deck = new PptxGenJS();
    deck.layout = 'LAYOUT_WIDE';
    deck.author = 'ProjectPilot';
    deck.subject = `Project presentation for ${project.name}`;
    deck.title = project.name;
    deck.theme = { headFontFace: 'Aptos Display', bodyFontFace: 'Aptos', lang: 'en-US' };
    slides.forEach((slideData, index) => {
      const slide = deck.addSlide();
      slide.background = { color: 'F7F5F2' };
      slide.addText('PROJECTPILOT     /     PROJECT PRESENTATION', { x: 0.65, y: 0.38, w: 8, h: 0.22, fontSize: 9, color: '817989', charSpacing: 0.8, margin: 0 });
      slide.addShape(deck.ShapeType.line, { x: 0.65, y: 0.8, w: 12, h: 0, line: { color: 'E3DEE7', width: 1 } });
      slide.addText(slideData.title, { x: 0.8, y: 1.25, w: 11, h: 1.4, fontFace: 'Aptos Display', fontSize: index === 0 ? 34 : 29, bold: true, color: '252132', margin: 0.04, breakLine: false });
      slide.addText(slideData.bullets.map((text) => ({ text, options: { bullet: { indent: 18 }, hanging: 4, breakLine: true, paraSpaceAfterPt: 15 } })), { x: 1, y: 3, w: 10.6, h: 3.15, fontSize: 18, color: '494453', breakLine: false, valign: 'top', margin: 0.12, bullet: { indent: 18 } });
      slide.addText(`${String(index + 1).padStart(2, '0')}     /     08`, { x: 10.9, y: 6.95, w: 1.5, h: 0.25, fontSize: 9, color: '817989', align: 'right', margin: 0 });
    });
    await deck.writeFile({ fileName: `${project.name.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}-presentation.pptx` });
    notify('Your presentation is ready to download.');
  };
  const updateText = (index, key, value) => setSlides((items) => items.map((item, i) => i === index ? { ...item, [key]: key === 'bullets' ? value.split('\n').filter(Boolean) : value } : item));
  return <div className="tool-view">
    <section className="tool-intro slides-intro"><div><div className="eyebrow"><span className="section-step">MAKE 01</span> YOUR PROJECT, ON SCREEN</div><h2>Eight slides.<br /><span>All your story.</span></h2><p>A starting deck built around {project.name}. Make the words your own, then take them wherever you need to go.</p></div><div className="deck-illustration"><div className="deck-page deck-page-back"><i /><i /><i /></div><div className="deck-page deck-page-mid"><span className="deck-label">SLIDE 04 / 08</span><strong>{project.name}</strong><i /><i /></div><div className="deck-page deck-page-front"><span className="deck-label">YOUR PROJECT<br />01 — 08</span><Presentation size={22} /><i /></div><span className="deck-star">✳</span></div></section>
    <div className="tool-action-bar"><div className="tool-action-label"><span className="online-dot" /> PREVIEW YOUR DECK <span>·</span> 08 SLIDES</div><button type="button" className="primary-button" onClick={downloadPptx}><Download size={15} /> Download .pptx</button></div>
    <div className="slides-grid">{slides.map((slide, index) => { const Icon = slideIcons[index]; return <article className="slide-card" key={index}><div className="slide-card-art"><div className={`slide-art-swatch slide-swatch-${index + 1}`} /><span className="slide-number">{String(index + 1).padStart(2, '0')} / 08</span><span className="slide-icon"><Icon size={20} /></span><div className="slide-art-lines"><i /><i /><i /></div><span className="slide-watermark">PROJECTPILOT</span></div><div className="slide-content"><div className="slide-edit-row"><span className="input-label">SLIDE {String(index + 1).padStart(2, '0')}</span><IconButton label={editing === index ? 'Finish editing slide' : 'Edit slide text'} onClick={() => setEditing(editing === index ? null : index)}><Pencil size={14} /></IconButton></div>{editing === index ? <div className="slide-editor"><input aria-label="Slide title" className="edit-title-input" value={slide.title} onChange={(event) => updateText(index, 'title', event.target.value)} /><textarea aria-label="Slide bullet points, one per line" rows="4" className="edit-bullets-input" value={slide.bullets.join('\n')} onChange={(event) => updateText(index, 'bullets', event.target.value)} /><button className="text-action" type="button" onClick={() => setEditing(null)}><Check size={13} /> Done</button></div> : <><h3>{slide.title}</h3><ul>{slide.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul></>}</div></article>; })}</div>
    <p className="generator-footnote"><span><Sparkles size={13} /> Every slide is editable before you export.</span><span>POWERED BY YOUR PROJECT FILES</span></p>
  </div>;
}

function ReportPage({ project, notify }) {
  const sections = [
    { label: '01 / ABSTRACT', title: 'Abstract', body: `${project.name} is a software project built using ${project.stack.slice(0, 4).join(', ') || 'a focused application stack'}. ${project.summary[2]} This report outlines the project context, design, implementation, testing approach, and opportunities for further development.` },
    { label: '02 / CONTEXT', title: 'Introduction', body: `This project explores how software can make an everyday process clearer and more efficient. The codebase includes ${project.totalFiles} project files and approximately ${project.totalLines.toLocaleString()} lines of code. Its primary goal is to deliver a focused, usable experience while keeping the underlying codebase approachable for future development.` },
    { label: '03 / ARCHITECTURE', title: 'System design', body: 'The application can be understood in three connected layers: an interface for user input and feedback, an application layer for core rules and validation, and a data layer for storing or retrieving the information the workflow depends on. Separation between these concerns helps the project remain easier to understand, test, and extend.' },
    { label: '04 / IMPLEMENTATION', title: 'Code explanation', body: `The project is primarily implemented with ${project.stack.slice(0, 5).join(', ') || 'the detected source files'}. Its source is organized into functional modules that support ${project.features.slice(0, 3).map((feature) => feature.toLowerCase()).join(', ')}. Key implementation choices emphasize understandable file organization and clear responsibility boundaries.` },
    { label: '05 / VERIFICATION', title: 'Testing', body: 'Testing should cover the core user journey as well as important edge cases. Verify valid and invalid input, expected output, persistence where applicable, and error states. A combination of unit tests for individual functions and integration tests for complete workflows can help make future changes safer.' },
    { label: '06 / WRAP-UP', title: 'Conclusion', body: `${project.name} provides a foundation for solving its target problem with a deliberately selected technology stack. Future work could prioritize accessibility, automated test coverage, measurable performance improvements, and changes guided by the feedback of real users.` },
  ];
  const downloadPdf = () => {
    const document = new jsPDF({ unit: 'mm', format: 'a4' });
    const margin = 20;
    document.setProperties({ title: `${project.name} — Project Report`, author: 'ProjectPilot', subject: 'Project documentation' });
    sections.forEach((section, index) => {
      if (index > 0) document.addPage();
      document.setTextColor(112, 88, 140);
      document.setFontSize(9);
      document.text(`PROJECTPILOT    /    ${section.label}`, margin, 24);
      document.setDrawColor(225, 219, 230);
      document.line(margin, 30, 190, 30);
      document.setTextColor(38, 34, 48);
      document.setFont('helvetica', 'bold');
      document.setFontSize(26);
      document.text(section.title, margin, 51);
      document.setTextColor(77, 72, 83);
      document.setFont('helvetica', 'normal');
      document.setFontSize(12);
      document.text(document.splitTextToSize(section.body, 168), margin, 68, { lineHeightFactor: 1.8 });
      document.setTextColor(133, 127, 139);
      document.setFontSize(8);
      document.text(`${project.name}  ·  ${String(index + 1).padStart(2, '0')} / 06`, 190, 281, { align: 'right' });
    });
    document.save(`${project.name.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}-project-report.pdf`);
    notify('Your project report is ready to download.');
  };
  return <div className="tool-view">
    <section className="tool-intro report-intro"><div><div className="eyebrow"><span className="section-step">MAKE 02</span> FROM CODE TO CHAPTERS</div><h2>The thinking behind<br /><span>what you built.</span></h2><p>A considered report based on {project.name}. Six clear chapters, with room for you to take it further.</p></div><div className="report-illustration"><div className="report-page"><span>YOUR PROJECT REPORT</span><strong>{project.name}</strong><i /><i /><i /><div className="report-page-number">06 / SECTIONS</div></div><span className="report-badge"><FileText size={15} /> A4 DOCUMENT</span><span className="report-star">✳</span></div></section>
    <div className="tool-action-bar"><div className="tool-action-label"><span className="online-dot" /> REPORT OUTLINE <span>·</span> SIX CHAPTERS</div><button type="button" className="primary-button" onClick={downloadPdf}><Download size={15} /> Download .pdf</button></div>
    <div className="report-page-list">{sections.map((section, index) => <article className="report-section-row" key={section.title}><div className="report-section-index">{String(index + 1).padStart(2, '0')}</div><div className="report-section-copy"><span className="input-label">{section.label.split('/')[1].trim()}</span><h3>{section.title}</h3><p>{section.body}</p></div><span className="report-word-count">{section.body.split(/\s+/).length} WORDS</span></article>)}</div>
    <div className="report-note"><span><Lightbulb size={14} /> Built on your actual project structure. Add your own testing results and screenshots before submission.</span><span>PDF READY</span></div>
  </div>;
}

function ResumePage({ project, notify }) {
  const stack = project.stack.slice(0, 3).join(', ') || 'your project technology stack';
  const bullets = [
    `Built ${project.name}, a complete software project using ${stack}, with ${project.totalFiles} organized source files.`,
    `Designed and implemented ${project.features[0]?.toLowerCase() || 'core application functionality'}, delivering a clear, task-focused user experience.`,
    `Applied ${project.stack.includes('Python') ? 'Python' : project.stack.includes('JavaScript') ? 'JavaScript' : 'modern development'} practices to structure, test, and document a maintainable application codebase.`,
  ];
  const copyBullet = async (bullet, index) => {
    try { await navigator.clipboard.writeText(bullet); notify(`Bullet ${index + 1} copied.`); }
    catch { notify('Clipboard access is unavailable in this browser context.'); }
  };
  const copyAll = async () => {
    try { await navigator.clipboard.writeText(bullets.map((bullet) => `• ${bullet}`).join('\n')); notify('All three bullets copied.'); }
    catch { notify('Clipboard access is unavailable in this browser context.'); }
  };
  return <div className="tool-view">
    <section className="tool-intro resume-intro"><div><div className="eyebrow"><span className="section-step">MAKE 03</span> GIVE IT THE WORDS IT DESERVES</div><h2>Good work.<br /><span>Better words.</span></h2><p>Three professional, editable starting points for talking about {project.name} on your CV or LinkedIn.</p></div><div className="resume-illustration"><div className="resume-paper"><span>EXPERIENCE</span><div className="resume-job-head"><i /><b /><i /></div><div className="resume-rule"/><div className="resume-line wide"/><div className="resume-line"/><div className="resume-line mid"/><div className="resume-gap"/><div className="resume-line wide"/><div className="resume-line"/><span className="resume-check"><Check size={15} /></span></div><span className="resume-caption"><Sparkles size={13} /> YOUR PROJECT, ON PAPER</span></div></section>
    <div className="resume-list-heading"><div><div className="eyebrow">THREE STARTING POINTS</div><h3>Copy, then make them yours.</h3></div><button type="button" className="secondary-button" onClick={copyAll}><Clipboard size={15} /> Copy all</button></div>
    <div className="resume-bullets">{bullets.map((bullet, index) => <article className="resume-bullet-card" key={index}><div className="resume-bullet-index">0{index + 1}</div><div className="resume-bullet-content"><span className="input-label">PROJECT IMPACT</span><p>{bullet}</p></div><button type="button" className="resume-copy-button" onClick={() => copyBullet(bullet, index)}><Clipboard size={14} /> Copy</button></article>)}</div>
    <div className="resume-hint"><span><Lightbulb size={15} /></span><div><strong>The best bullet is the honest one.</strong><p>Add real metrics, your specific contribution, and details you can explain in an interview.</p></div></div>
  </div>;
}

export default App;