// ==========================================================================
// KODE NEXUS — CONTENT DATA
// Subjects -> Chapters -> Topics -> Questions
// ==========================================================================

let _uid = 1000;
const nid = () => 'q' + (_uid++).toString(36);
const mkQ = (q, options, correct, explanation, opts = {}) => ({
  id: nid(), q, options, correct, explanation,
  code: opts.code || null,
  difficulty: opts.difficulty || 'medium',
});

export const SUBJECTS = [
  {
    id: 'webdev', name: 'Web Development', icon: 'globe', accent: 'amber',
    tagline: 'HTML, CSS, JavaScript & React',
    description: 'From semantic markup to component architecture — build the skills that ship real interfaces.',
    chapters: [
      {
        id: 'html-css', name: 'HTML & CSS Foundations',
        topics: [
          {
            id: 'html-basics', name: 'HTML Basics', questions: [
              mkQ('Which tag is used to define an unordered list in HTML?', ['<ol>', '<ul>', '<list>', '<li>'], 1, '<ul> creates an unordered (bulleted) list; each item goes inside <li>.', { difficulty: 'easy' }),
              mkQ("What does the 'alt' attribute on an <img> tag provide?", ['Image alignment', 'A fallback text description', 'Image animation', 'Border styling'], 1, 'The alt attribute describes the image for screen readers and shows if the image fails to load.', { difficulty: 'easy' }),
              mkQ('Which element is the correct container for visible page content?', ['<head>', '<meta>', '<body>', '<html>'], 2, '<body> holds everything rendered on the page; <head> holds metadata.', { difficulty: 'easy' }),
              mkQ('Which HTML5 element is best for the main navigation menu?', ['<div>', '<nav>', '<section>', '<header>'], 1, '<nav> is the semantic landmark for primary navigation links, improving accessibility and SEO.', { difficulty: 'easy' }),
              mkQ('What is the purpose of the DOCTYPE declaration?', ['Links a stylesheet', 'Tells the browser which HTML version/mode to render in', 'Defines the page title', 'Imports a script'], 1, '<!DOCTYPE html> triggers standards mode so browsers render consistently.', { difficulty: 'medium' }),
              mkQ('Which attribute makes a form field mandatory without JavaScript?', ['mandatory', 'required', 'validate', 'must'], 1, 'The required attribute triggers native browser validation on submit.', { difficulty: 'easy' }),
              mkQ('What does semantic HTML primarily improve?', ['Only visual styling', 'Accessibility and machine-readability of structure', 'Server response time', 'Font rendering'], 1, 'Semantic tags like <article> and <aside> convey meaning to screen readers, search engines, and other tools.', { difficulty: 'medium' }),
            ],
          },
          {
            id: 'css-layout', name: 'CSS Layout & Flexbox', questions: [
              mkQ('In Flexbox, which property aligns items along the main axis?', ['align-items', 'justify-content', 'flex-wrap', 'align-self'], 1, 'justify-content controls alignment along the main axis; align-items handles the cross axis.', { difficulty: 'easy' }),
              mkQ("What does 'position: absolute' position an element relative to?", ['The viewport always', 'Its nearest positioned ancestor', 'The <body> always', 'Its sibling elements'], 1, 'An absolutely positioned element is placed relative to the nearest ancestor with a non-static position.', { difficulty: 'medium' }),
              mkQ('Which unit scales relative to the root font size?', ['px', 'em', 'rem', 'vh'], 2, 'rem is always relative to the root (<html>) font size, making it predictable across nested components.', { difficulty: 'easy' }),
              mkQ('What does flex-grow: 1 do to a flex item?', ['Shrinks it to content size', 'Lets it grow to absorb available free space', 'Fixes its width permanently', 'Removes it from flow'], 1, 'flex-grow defines the proportion of remaining space a flex item should consume.', { difficulty: 'medium' }),
              mkQ('Which CSS Grid property defines the number and size of columns?', ['grid-auto-flow', 'grid-template-columns', 'grid-gap', 'grid-area'], 1, 'grid-template-columns explicitly sets the column track sizes for the grid container.', { difficulty: 'medium' }),
              mkQ('What is the CSS box-sizing: border-box used for?', ['Adds a visible border always', 'Includes padding & border inside the declared width/height', 'Removes margins', 'Rounds corners'], 1, 'border-box makes width/height calculations include padding and border, avoiding overflow surprises.', { difficulty: 'medium' }),
              mkQ('Which media query targets screens narrower than 768px?', ['@media (min-width: 768px)', '@media (max-width: 768px)', '@media (width: 768px)', '@media screen and (height: 768px)'], 1, 'max-width applies styles when the viewport is at or below that width — the standard mobile-first breakpoint pattern.', { difficulty: 'easy' }),
            ],
          },
        ],
      },
      {
        id: 'js-essentials', name: 'JavaScript Essentials',
        topics: [
          {
            id: 'js-vars', name: 'Variables & Scope', questions: [
              mkQ('Which keyword declares a block-scoped variable that can be reassigned?', ['const', 'let', 'var', 'static'], 1, 'let is block-scoped and reassignable; const is block-scoped but not reassignable.', { difficulty: 'easy' }),
              mkQ('What is the output of typeof undefined?', ["'undefined'", "'null'", "'object'", "'NaN'"], 0, "typeof undefined always returns the string 'undefined'.", { difficulty: 'easy' }),
              mkQ('Which of these creates a constant reference (not reassignable)?', ['let x = 5', 'var x = 5', 'const x = 5', 'x = 5'], 2, 'const bindings cannot be reassigned, though object contents can still be mutated.', { difficulty: 'easy' }),
              mkQ('What will this log?', ['undefined', '5', 'ReferenceError', 'null'], 2, "let/const are hoisted into a 'temporal dead zone' — accessing x before its declaration throws a ReferenceError.", { difficulty: 'hard', code: 'console.log(x);\nlet x = 5;' }),
              mkQ('Which statement about var vs let scoping is correct?', ['var is block-scoped, let is function-scoped', 'Both are block-scoped identically', 'var is function-scoped, let is block-scoped', 'Neither has scope rules'], 2, 'var ignores block boundaries and is scoped to the nearest function (or global); let respects { } blocks.', { difficulty: 'medium' }),
            ],
          },
          {
            id: 'js-functions', name: 'Functions & Closures', questions: [
              mkQ('What is a closure in JavaScript?', ['A loop that never ends', 'A function bundled with its lexical scope', 'A CSS layout method', 'A type of array'], 1, 'A closure lets an inner function remember variables from its outer scope even after that scope has finished executing.', { difficulty: 'medium' }),
              mkQ('Which syntax defines an arrow function?', ['function() {}', '=> {}', '(x) => x * 2', 'def(x): x*2'], 2, "Arrow functions use the (params) => expression syntax and don't bind their own 'this'.", { difficulty: 'easy' }),
              mkQ('What will counter() return on the second call?', ['0, 0', '1, 1', '0, 1', 'undefined'], 2, 'Each call to makeCounter creates a new closure over its own count variable, but calling the same counter twice increments the shared count from 0 to 1.', { difficulty: 'hard', code: 'function makeCounter() {\n  let count = 0;\n  return () => count++;\n}\nconst counter = makeCounter();\ncounter(); counter();' }),
              mkQ("What does 'this' refer to inside a regular function called as obj.method()?", ['The global object always', 'obj, the object it was called on', 'undefined always', 'The function itself'], 1, "In a regular (non-arrow) method call, 'this' is bound to the object the method was invoked on.", { difficulty: 'medium' }),
            ],
          },
        ],
      },
      {
        id: 'react-basics', name: 'React Basics',
        topics: [
          {
            id: 'react-components', name: 'Components & Props', questions: [
              mkQ('How does a parent component pass data to a child?', ['Via state', 'Via props', 'Via refs', 'Via context only'], 1, 'Props are the standard mechanism for passing data down from parent to child components.', { difficulty: 'easy' }),
              mkQ('Which hook lets a component hold local state?', ['useEffect', 'useRef', 'useState', 'useMemo'], 2, 'useState returns a state value and a setter function, triggering re-render on updates.', { difficulty: 'easy' }),
              mkQ('When does useEffect with an empty dependency array [] run?', ['On every render', 'Only once, after the initial render', 'Never', 'Only when state changes'], 1, 'An empty dependency array means the effect has no reactive dependencies, so it fires once on mount.', { difficulty: 'medium' }),
              mkQ('Why does React ask for a unique "key" prop on list items?', ['To style them', 'To help React efficiently identify which items changed', 'To sort the array', 'It is optional and has no effect'], 1, 'Keys give React a stable identity per item so it can diff and re-render lists efficiently.', { difficulty: 'medium' }),
              mkQ('What is "lifting state up" in React?', ['Moving state to a parent so siblings can share it', 'Using useEffect to fetch data', 'Deleting unused state', 'A CSS animation technique'], 0, 'When two components need the same data, moving that state to their closest common parent lets both read and update it via props.', { difficulty: 'medium' }),
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'dsa', name: 'Data Structures & Algorithms', icon: 'git', accent: 'violet',
    tagline: 'Arrays, trees, graphs & complexity',
    description: 'Master the patterns behind efficient code — the core language of technical interviews.',
    chapters: [
      {
        id: 'arrays-strings', name: 'Arrays & Strings',
        topics: [
          {
            id: 'array-basics', name: 'Array Fundamentals', questions: [
              mkQ('What is the time complexity of accessing an element by index in an array?', ['O(n)', 'O(log n)', 'O(1)', 'O(n^2)'], 2, 'Arrays support constant-time random access because elements sit at contiguous memory offsets.', { difficulty: 'easy' }),
              mkQ('Which approach finds a target in a sorted array in O(log n)?', ['Linear search', 'Binary search', 'Bubble sort', 'Depth-first search'], 1, 'Binary search repeatedly halves the search space, giving logarithmic time on sorted data.', { difficulty: 'easy' }),
              mkQ("What does the 'two pointer' technique commonly optimize?", ['Sorting stability', 'Searching pairs/subarrays in linear time', 'Memory allocation', 'Recursion depth'], 1, 'Two pointers scan from both ends (or in tandem) to avoid nested loops, often reducing O(n^2) to O(n).', { difficulty: 'medium' }),
              mkQ('What is the worst-case time complexity of inserting at the start of an array?', ['O(1)', 'O(log n)', 'O(n)', 'O(n^2)'], 2, 'Inserting at index 0 requires shifting every existing element one position, which is O(n).', { difficulty: 'medium' }),
              mkQ('Which technique uses a hash map to solve "two sum" in O(n)?', ['Sort then binary search', 'Store seen values with their index while scanning once', 'Brute-force nested loop', 'Recursion with memo table'], 1, "A single pass storing each number's index in a hash map lets you check for its complement in O(1) per step.", { difficulty: 'medium' }),
            ],
          },
          {
            id: 'sorting', name: 'Sorting Algorithms', questions: [
              mkQ('What is the average-case time complexity of Quicksort?', ['O(n)', 'O(n log n)', 'O(n^2)', 'O(log n)'], 1, "Quicksort's average case is O(n log n); only its worst case (already-sorted pivot choices) degrades to O(n^2).", { difficulty: 'medium' }),
              mkQ('Which sorting algorithm is stable and guarantees O(n log n) in all cases?', ['Quicksort', 'Merge sort', 'Selection sort', 'Bubble sort'], 1, 'Merge sort always splits and merges in O(n log n), and preserves the relative order of equal elements.', { difficulty: 'medium' }),
              mkQ('What does "stable sort" mean?', ['It never crashes', 'Equal elements keep their original relative order', 'It sorts in constant space', 'It only works on numbers'], 1, 'Stability matters when sorting objects by one key while wanting ties to preserve a prior order.', { difficulty: 'medium' }),
            ],
          },
        ],
      },
      {
        id: 'trees-graphs', name: 'Trees & Graphs',
        topics: [
          {
            id: 'tree-traversal', name: 'Tree Traversal', questions: [
              mkQ('Which traversal visits nodes in the order: left, root, right?', ['Preorder', 'Inorder', 'Postorder', 'Level order'], 1, 'Inorder traversal (left, root, right) visits nodes of a binary search tree in sorted order.', { difficulty: 'easy' }),
              mkQ('Which data structure is used for BFS?', ['Stack', 'Queue', 'Heap', 'Trie'], 1, 'BFS explores level by level using a FIFO queue to track the next nodes to visit.', { difficulty: 'easy' }),
              mkQ('Which data structure naturally implements DFS without recursion?', ['Queue', 'Stack', 'Priority queue', 'Linked list'], 1, 'An explicit stack mimics the call stack recursion would use, visiting the deepest unvisited node first.', { difficulty: 'medium' }),
              mkQ('What is the height of a balanced binary tree with n nodes?', ['O(n)', 'O(log n)', 'O(n^2)', 'O(1)'], 1, 'A balanced tree keeps subtrees roughly equal in size, so height grows logarithmically with node count.', { difficulty: 'medium' }),
            ],
          },
          {
            id: 'graph-basics', name: 'Graph Fundamentals', questions: [
              mkQ('What does an adjacency list represent?', ['A sorted array of nodes', 'For each node, a list of its neighbors', 'The shortest path only', 'A binary heap'], 1, 'An adjacency list stores, per vertex, the set of vertices it connects to — memory-efficient for sparse graphs.', { difficulty: 'easy' }),
              mkQ("Which algorithm finds the shortest path in a weighted graph with non-negative edges?", ["Dijkstra's algorithm", 'Depth-first search', 'Bubble sort', 'Binary search'], 0, "Dijkstra's algorithm greedily expands the closest unvisited node, guaranteeing shortest paths when weights are non-negative.", { difficulty: 'medium' }),
            ],
          },
        ],
      },
      {
        id: 'dp', name: 'Dynamic Programming',
        topics: [
          {
            id: 'dp-intro', name: 'DP Foundations', questions: [
              mkQ('What core idea does dynamic programming rely on?', ['Random guessing', 'Overlapping subproblems & optimal substructure', 'Always using recursion without memoization', 'Sorting first'], 1, 'DP caches solutions to subproblems that repeat, avoiding redundant recomputation.', { difficulty: 'medium' }),
              mkQ('What is memoization?', ['Deleting unused variables', 'Caching results of expensive calls', 'A sorting algorithm', 'A graph coloring method'], 1, 'Memoization stores previously computed results so future calls with the same input return instantly.', { difficulty: 'easy' }),
              mkQ('What is the time complexity of naive recursive Fibonacci (no memo)?', ['O(n)', 'O(n log n)', 'O(2^n)', 'O(n^2)'], 2, 'Without caching, each call branches into two more calls, producing exponential redundant work.', { difficulty: 'hard' }),
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'python', name: 'Python Programming', icon: 'terminal', accent: 'success',
    tagline: 'Syntax, OOP & data basics',
    description: "Clean, readable, and everywhere — from scripting to ML pipelines.",
    chapters: [
      {
        id: 'py-fundamentals', name: 'Python Fundamentals',
        topics: [
          {
            id: 'py-syntax', name: 'Core Syntax', questions: [
              mkQ('Which symbol starts a comment in Python?', ['//', '#', '--', '/*'], 1, 'Python uses # for single-line comments.', { difficulty: 'easy' }),
              mkQ('What does len([1, 2, 3]) return?', ['2', '3', '1', 'Error'], 1, 'len() returns the number of items in the list, which is 3.', { difficulty: 'easy' }),
              mkQ('Which keyword defines a function in Python?', ['func', 'function', 'def', 'lambda only'], 2, 'The def keyword is used to define named functions in Python.', { difficulty: 'easy' }),
              mkQ('What does this list comprehension produce?', ['[1, 2, 3, 4, 5]', '[0, 2, 4, 6, 8]', '[1, 4, 9, 16, 25]', 'Error'], 1, 'range(5) yields 0-4, and doubling each gives [0, 2, 4, 6, 8].', { difficulty: 'medium', code: '[x * 2 for x in range(5)]' }),
              mkQ('What is the output of 3 // 2 in Python?', ['1.5', '1', '2', '1.0'], 1, '// is floor (integer) division, so 3 // 2 truncates to 1.', { difficulty: 'easy' }),
              mkQ('Which data type is immutable in Python?', ['list', 'dict', 'tuple', 'set'], 2, "Tuples cannot be modified after creation, unlike lists, dicts, and sets which are all mutable.", { difficulty: 'medium' }),
            ],
          },
          {
            id: 'py-collections', name: 'Lists, Dicts & Loops', questions: [
              mkQ('How do you add a key-value pair to a dictionary d?', ["d.add('key', 'val')", "d['key'] = 'val'", "d.push('key', 'val')", "d.append('key': 'val')"], 1, 'Dictionaries use bracket assignment to set or update a key.', { difficulty: 'easy' }),
              mkQ('What does the enumerate() function provide in a for loop?', ['Only values', 'Only indices', 'Both index and value pairs', 'A sorted copy'], 2, 'enumerate() yields (index, value) tuples, avoiding manual counter tracking.', { difficulty: 'medium' }),
              mkQ('What will this print?', ['[1, 2, 3]', '[1, 2, 3, 4]', 'Error', '[4]'], 1, 'append() mutates the list in place, adding 4 to the end.', { difficulty: 'easy', code: 'nums = [1, 2, 3]\nnums.append(4)\nprint(nums)' }),
            ],
          },
        ],
      },
      {
        id: 'py-oop', name: 'Object-Oriented Python',
        topics: [
          {
            id: 'py-classes', name: 'Classes & Objects', questions: [
              mkQ("Which method initializes a new object's attributes?", ['__str__', '__init__', '__main__', '__new__ only'], 1, '__init__ is the constructor called automatically when an instance is created.', { difficulty: 'easy' }),
              mkQ("What does 'self' refer to inside an instance method?", ['The class itself', 'The current instance', 'A global variable', 'Nothing, it is optional'], 1, 'self refers to the specific instance the method is being called on.', { difficulty: 'easy' }),
              mkQ('What is inheritance used for in OOP?', ['Deleting a class', 'Reusing and extending behavior from a parent class', 'Creating global variables', 'Compiling code faster'], 1, 'Inheritance lets a subclass reuse and override methods/attributes defined on a parent class.', { difficulty: 'medium' }),
              mkQ('Which special method controls how print(obj) displays an object?', ['__init__', '__str__', '__len__', '__self__'], 1, '__str__ returns the human-readable string representation used by print() and str().', { difficulty: 'medium' }),
            ],
          },
        ],
      },
    ],
  },
];

export const ALL_QUESTIONS = SUBJECTS.flatMap(s =>
  s.chapters.flatMap(c =>
    c.topics.flatMap(t =>
      t.questions.map(q => ({
        ...q,
        subject: s.name, subjectId: s.id, subjectAccent: s.accent,
        chapter: c.name, chapterId: c.id,
        topic: t.name, topicId: t.id,
      }))
    )
  )
);

export const qById = id => ALL_QUESTIONS.find(q => q.id === id);

const secsPerQ = 75; // ~75s per MCQ, a realistic exam pace
export const MOCK_TESTS = [
  { id: 'mt-web-1', name: 'Web Dev Sprint Test', subjectId: 'webdev', description: 'A focused sweep across HTML, CSS, JS and React fundamentals.', questionIds: ALL_QUESTIONS.filter(q => q.subjectId === 'webdev').map(q => q.id) },
  { id: 'mt-dsa-1', name: 'DSA Core Concepts Test', subjectId: 'dsa', description: 'Arrays, trees, graphs and DP — interview-style pacing.', questionIds: ALL_QUESTIONS.filter(q => q.subjectId === 'dsa').map(q => q.id) },
  { id: 'mt-py-1', name: 'Python Proficiency Test', subjectId: 'python', description: 'Syntax, collections and OOP in one timed round.', questionIds: ALL_QUESTIONS.filter(q => q.subjectId === 'python').map(q => q.id) },
  { id: 'mt-full-1', name: 'Nexus Full Mock #1', subjectId: null, description: 'The complete cross-subject simulation — all three tracks, one clock.', questionIds: ALL_QUESTIONS.filter((_, i) => i % 2 === 0).map(q => q.id) },
].map(t => ({ ...t, duration: Math.max(t.questionIds.length * secsPerQ, 300) }));

export const totalQuestionCount = ALL_QUESTIONS.length;
export const totalTopicCount = SUBJECTS.reduce((n, s) => n + s.chapters.reduce((m, c) => m + c.topics.length, 0), 0);
