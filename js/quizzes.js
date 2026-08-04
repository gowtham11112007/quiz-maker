/**
 * PRE-LOADED QUIZZES DATABASE
 * Provides default high-quality quizzes across various domains.
 */

const DEFAULT_QUIZZES = [
  {
    id: "quiz-web-dev-01",
    title: "Frontend Web Development Mastery",
    description: "Test your knowledge of modern JavaScript (ES6+), CSS Grid/Flexbox, and HTML5 Web APIs.",
    category: "technology",
    difficulty: "medium",
    timeLimitPerQuestion: 20, // seconds
    icon: "⚡",
    isBuiltIn: true,
    questions: [
      {
        id: "q-web-1",
        text: "What will `console.log(typeof NaN)` output in JavaScript?",
        options: [
          "number",
          "nan",
          "undefined",
          "object"
        ],
        correctIndex: 0,
        explanation: "`NaN` stands for 'Not-a-Number', but technically in JavaScript IEEE-754 standard, it belongs to the primitive `number` type.",
        points: 10
      },
      {
        id: "q-web-2",
        text: "Which CSS layout feature allows items to adjust dynamically across both columns AND rows simultaneously?",
        options: [
          "Flexbox",
          "CSS Grid",
          "Float & Clear",
          "Absolute Positioning"
        ],
        correctIndex: 1,
        explanation: "CSS Grid is a 2-dimensional layout model (handling columns and rows), whereas Flexbox is primarily 1-dimensional (row OR column).",
        points: 10
      },
      {
        id: "q-web-3",
        text: "Which method is used to execute a callback function once a Promise resolves successfully?",
        options: [
          ".catch()",
          ".finally()",
          ".then()",
          ".resolve()"
        ],
        correctIndex: 2,
        explanation: "The `.then()` method receives the fulfillment value of the Promise and executes its callback.",
        points: 10
      },
      {
        id: "q-web-4",
        text: "What does the `defer` attribute do when loading a `<script>` tag in HTML?",
        options: [
          "Executes script immediately while blocking HTML parsing",
          "Downloads script in background and executes only after DOM parsing finishes",
          "Cancels script execution if browser is slow",
          "Converts script into WebAssembly automatically"
        ],
        correctIndex: 1,
        explanation: "`defer` fetches the script asynchronously without stopping HTML parsing, executing it in document order after parsing completes.",
        points: 10
      },
      {
        id: "q-web-5",
        text: "In JavaScript Event Delegation, which property identifies the exact element that triggered the event?",
        options: [
          "event.currentTarget",
          "event.target",
          "event.parentElement",
          "event.origin"
        ],
        correctIndex: 1,
        explanation: "`event.target` refers to the specific element on which the event occurred, while `event.currentTarget` refers to the element handling the event listener.",
        points: 10
      }
    ]
  },
  {
    id: "quiz-space-02",
    title: "Space & Astronomy Quest",
    description: "Journey into the cosmos! Explore solar systems, black holes, stellar evolution, and deep space exploration.",
    category: "science",
    difficulty: "easy",
    timeLimitPerQuestion: 15,
    icon: "🚀",
    isBuiltIn: true,
    questions: [
      {
        id: "q-space-1",
        text: "Which planet in our solar system has the highest surface temperature?",
        options: [
          "Mercury",
          "Venus",
          "Mars",
          "Jupiter"
        ],
        correctIndex: 1,
        explanation: "Venus is the hottest planet due to its dense atmosphere of carbon dioxide, causing an extreme runaway greenhouse effect (over 460°C).",
        points: 10
      },
      {
        id: "q-space-2",
        text: "What is the boundary around a black hole beyond which nothing, not even light, can escape called?",
        options: [
          "Singularity",
          "Accretion Disk",
          "Event Horizon",
          "Photon Sphere"
        ],
        correctIndex: 2,
        explanation: "The Event Horizon is the theoretical boundary around a black hole beyond which the gravitational pull makes escape impossible.",
        points: 10
      },
      {
        id: "q-space-3",
        text: "Approximately how long does it take for light from the Sun to reach Earth?",
        options: [
          "8 seconds",
          "8 minutes",
          "8 hours",
          "Instantaneous"
        ],
        correctIndex: 1,
        explanation: "Light travels at roughly 300,000 km/s. Over 150 million km from the Sun, it takes approximately 8 minutes and 20 seconds.",
        points: 10
      },
      {
        id: "q-space-4",
        text: "Which NASA flagship telescope was successfully launched into space in December 2021?",
        options: [
          "Hubble Space Telescope",
          "James Webb Space Telescope",
          "Kepler Space Telescope",
          "Spitzer Observatory"
        ],
        correctIndex: 1,
        explanation: "The James Webb Space Telescope (JWST) launched in late 2021 to observe infrared light from the early universe.",
        points: 10
      }
    ]
  },
  {
    id: "quiz-cs-03",
    title: "Computer Science & Data Structures",
    description: "Challenge your understanding of algorithm complexities, stack/queue paradigms, and binary trees.",
    category: "technology",
    difficulty: "hard",
    timeLimitPerQuestion: 25,
    icon: "🧠",
    isBuiltIn: true,
    questions: [
      {
        id: "q-cs-1",
        text: "What is the average-case time complexity of Binary Search on a sorted array of size N?",
        options: [
          "O(1)",
          "O(N)",
          "O(log N)",
          "O(N log N)"
        ],
        correctIndex: 2,
        explanation: "Binary Search repeatedly halves the search interval, yielding logarithmic time complexity O(log N).",
        points: 10
      },
      {
        id: "q-cs-2",
        text: "Which data structure operates on a First-In, First-Out (FIFO) principle?",
        options: [
          "Stack",
          "Queue",
          "Heap",
          "Binary Search Tree"
        ],
        correctIndex: 1,
        explanation: "A Queue operates on FIFO (First-In, First-Out), while a Stack operates on LIFO (Last-In, First-Out).",
        points: 10
      },
      {
        id: "q-cs-3",
        text: "What condition leads to a Stack Overflow exception in recursive algorithms?",
        options: [
          "Infinite loop in for-loop body",
          "Missing or unreachable base case causing unbounded recursion",
          "Array index out of bounds",
          "Running out of disk storage"
        ],
        correctIndex: 1,
        explanation: "Without a valid base case, recursive calls continue allocating call stack frames until memory limits are exceeded.",
        points: 10
      },
      {
        id: "q-cs-4",
        text: "What is the maximum number of nodes in a full Binary Tree of height H (where root is height 1)?",
        options: [
          "2^H - 1",
          "2 * H",
          "H^2",
          "2^(H + 1)"
        ],
        correctIndex: 0,
        explanation: "The total node count in a perfect binary tree of height H is geometric series sum: 1 + 2 + 4 + ... + 2^(H-1) = 2^H - 1.",
        points: 10
      }
    ]
  },
  {
    id: "quiz-pop-04",
    title: "Pop Culture & Cinema Quiz",
    description: "Fun trivia on iconic movies, superhero universes, legendary music, and television hits.",
    category: "entertainment",
    difficulty: "easy",
    timeLimitPerQuestion: 15,
    icon: "🎬",
    isBuiltIn: true,
    questions: [
      {
        id: "q-pop-1",
        text: "Which movie won the Academy Award for Best Picture at the 2024 Oscars?",
        options: [
          "Barbie",
          "Oppenheimer",
          "Poor Things",
          "Killers of the Flower Moon"
        ],
        correctIndex: 1,
        explanation: "Christopher Nolan's 'Oppenheimer' swept the 96th Academy Awards, winning 7 Oscars including Best Picture.",
        points: 10
      },
      {
        id: "q-pop-2",
        text: "In Marvel Comics and the MCU, what rare metal is Black Panther's suit made of?",
        options: [
          "Adamantium",
          "Vibranium",
          "Kryptonite",
          "Mithril"
        ],
        correctIndex: 1,
        explanation: "Vibranium is the legendary Wakandan alien metal capable of absorbing kinetic energy.",
        points: 10
      },
      {
        id: "q-pop-3",
        text: "What is the highest-grossing film of all time (unadjusted for inflation)?",
        options: [
          "Titanic",
          "Avengers: Endgame",
          "Avatar (2009)",
          "Star Wars: The Force Awakens"
        ],
        correctIndex: 2,
        explanation: "James Cameron's 'Avatar' holds the top spot with over $2.9 billion in worldwide box office revenue.",
        points: 10
      }
    ]
  }
];
