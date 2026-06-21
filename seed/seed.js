const initSqlJs = require('sql.js');
const bcrypt    = require('bcryptjs');
const fs        = require('fs');
const path      = require('path');

const DB_PATH = path.join(__dirname, '..', 'db', 'quiz.db');

async function seed() {
  const SQL = await initSqlJs();
  if (!fs.existsSync(DB_PATH)) {
    console.error('DB not found. Run `node index.js` first to initialise schema, then run seed.');
    process.exit(1);
  }
  const db   = new SQL.Database(fs.readFileSync(DB_PATH));
  const save = () => fs.writeFileSync(DB_PATH, Buffer.from(db.export()));
  const run  = (sql, p=[]) => { db.run(sql, p); save(); };
  const q    = (sql, p=[]) => {
    const s = db.prepare(sql); s.bind(p);
    const rows = []; while (s.step()) rows.push(s.getAsObject()); s.free(); return rows;
  };

  console.log('Seeding database...');

  const adminHash   = await bcrypt.hash('admin123', 10);
  const studentHash = await bcrypt.hash('student123', 10);
  run(`INSERT OR IGNORE INTO users (name,email,password,role) VALUES (?,?,?,?)`, ['Admin','admin@knexus.com',adminHash,'admin']);
  run(`INSERT OR IGNORE INTO users (name,email,password,role) VALUES (?,?,?,?)`, ['Gaurav','gaurav@knexus.com',studentHash,'student']);

  run(`INSERT OR IGNORE INTO exams (id,name,description) VALUES (1,'JEE Main','Joint Entrance Examination - Main')`);
  run(`INSERT OR IGNORE INTO exams (id,name,description) VALUES (2,'NEET','National Eligibility cum Entrance Test')`);
  run(`INSERT OR IGNORE INTO exams (id,name,description) VALUES (3,'GATE CS','Graduate Aptitude Test - Computer Science')`);

  run(`INSERT OR IGNORE INTO chapters (id,exam_id,name,order_no) VALUES (1,1,'Physics - Mechanics',1)`);
  run(`INSERT OR IGNORE INTO chapters (id,exam_id,name,order_no) VALUES (2,1,'Chemistry - Organic',2)`);
  run(`INSERT OR IGNORE INTO chapters (id,exam_id,name,order_no) VALUES (3,1,'Mathematics - Calculus',3)`);

  run(`INSERT OR IGNORE INTO topics (id,chapter_id,name) VALUES (1,1,'Laws of Motion')`);
  run(`INSERT OR IGNORE INTO topics (id,chapter_id,name) VALUES (2,1,'Work and Energy')`);
  run(`INSERT OR IGNORE INTO topics (id,chapter_id,name) VALUES (3,3,'Differentiation')`);
  run(`INSERT OR IGNORE INTO topics (id,chapter_id,name) VALUES (4,3,'Integration')`);

  const questions = [
    { exam_id:1, chapter_id:1, topic_id:1, difficulty:'easy',
      text:"A body of mass 5 kg is moving with velocity 10 m/s. What is the momentum?",
      option_a:'5 kg·m/s', option_b:'50 kg·m/s', option_c:'2 kg·m/s', option_d:'500 kg·m/s',
      answer:'b', explanation:'Momentum = mass × velocity = 5 × 10 = 50 kg·m/s' },
    { exam_id:1, chapter_id:1, topic_id:1, difficulty:'easy',
      text:"Newton's first law of motion is also known as:",
      option_a:'Law of Acceleration', option_b:'Law of Action-Reaction', option_c:'Law of Inertia', option_d:'Law of Conservation',
      answer:'c', explanation:"Newton's first law states a body at rest stays at rest — the property is inertia." },
    { exam_id:1, chapter_id:1, topic_id:2, difficulty:'easy',
      text:"A force of 10 N displaces a body by 5 m in the direction of force. Work done is:",
      option_a:'2 J', option_b:'50 J', option_c:'15 J', option_d:'500 J',
      answer:'b', explanation:'Work = Force × displacement = 10 × 5 = 50 J' },
    { exam_id:1, chapter_id:1, topic_id:2, difficulty:'medium',
      text:"The work done by a conservative force over a closed path is:",
      option_a:'Positive', option_b:'Negative', option_c:'Zero', option_d:'Depends on path',
      answer:'c', explanation:'Conservative forces (gravity, spring) do zero net work over any closed loop.' },
    { exam_id:1, chapter_id:3, topic_id:3, difficulty:'easy',
      text:"What is the derivative of sin(x)?",
      option_a:'-cos(x)', option_b:'cos(x)', option_c:'tan(x)', option_d:'-sin(x)',
      answer:'b', explanation:'d/dx [sin(x)] = cos(x)' },
    { exam_id:1, chapter_id:3, topic_id:3, difficulty:'medium',
      text:"If f(x) = x³ + 2x² - 5x + 1, then f'(x) = ?",
      option_a:'3x² + 4x - 5', option_b:'3x² + 2x - 5', option_c:'x² + 4x - 5', option_d:'3x³ + 4x - 5',
      answer:'a', explanation:'Power rule: 3x² + 2(2x) - 5 = 3x² + 4x - 5' },
    { exam_id:1, chapter_id:3, topic_id:4, difficulty:'easy',
      text:"∫ x² dx = ?",
      option_a:'x³ + C', option_b:'2x + C', option_c:'x³/3 + C', option_d:'3x³ + C',
      answer:'c', explanation:'Power rule: ∫ xⁿ dx = xⁿ⁺¹/(n+1) + C → x³/3 + C' },
    { exam_id:3, chapter_id:null, topic_id:null, difficulty:'medium',
      text:"Which sorting algorithm has the best worst-case time complexity?",
      option_a:'Quick Sort', option_b:'Bubble Sort', option_c:'Merge Sort', option_d:'Insertion Sort',
      answer:'c', explanation:'Merge Sort guarantees O(n log n) in all cases.' },
    { exam_id:3, chapter_id:null, topic_id:null, difficulty:'easy',
      text:"What is the time complexity of binary search on a sorted array of n elements?",
      option_a:'O(n)', option_b:'O(n²)', option_c:'O(log n)', option_d:'O(n log n)',
      answer:'c', explanation:'Binary search halves the search space each step: O(log n)' },
    { exam_id:3, chapter_id:null, topic_id:null, difficulty:'easy',
      text:"Which data structure uses LIFO order?",
      option_a:'Queue', option_b:'Stack', option_c:'Heap', option_d:'Tree',
      answer:'b', explanation:'A Stack follows LIFO — last element pushed is first to be popped.' },
  ];

  for (const qq of questions) {
    run(
      `INSERT OR IGNORE INTO questions (exam_id,chapter_id,topic_id,text,difficulty,option_a,option_b,option_c,option_d,answer,explanation)
       VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
      [qq.exam_id, qq.chapter_id||null, qq.topic_id||null, qq.text, qq.difficulty,
       qq.option_a, qq.option_b, qq.option_c, qq.option_d, qq.answer, qq.explanation]
    );
  }

  console.log('Seed complete!');
  console.log('  Admin   → admin@knexus.com  / admin123');
  console.log('  Student → gaurav@knexus.com / student123');
  db.close();
}

seed().catch(console.error);
