import type { RoadmapData } from "../types/roadmap";

export const ROADMAP_DATA: RoadmapData = {
  "meta": {
    "title": "The Long Road",
    "owner": "Tobi",
    "startDate": "2026-11-16",
    "totalWeeks": 156
  },
  "phases": [
    {
      "id": 0,
      "title": "Phase 0: Build Your Learning Machine",
      "weeks": "Weeks 1-2",
      "calendar": "Mid Nov - end Nov 2026",
      "effort": "10-12 hrs/week",
      "needs": "Nothing. Start here.",
      "goal": "Before you study anything new, build the system that will carry you for four years: a working Linux environment, a Git habit, a note and review system, and an honest baseline of where you stand today.",
      "why": "Most people who feel lost do not lack resources, they lack a system. A roadmap tells you WHAT to learn. A system tells you WHEN, HOW, and how to know you actually learned it. Two weeks spent here saves months of drifting later.",
      "steps": [
        {
          "id": "0.1",
          "title": "Set up your development environment",
          "resource": "Ubuntu 24.04 LTS (dual boot is best; WSL2 on Windows is acceptable to start). VS Code. Git. gcc, make, gdb. Python 3.12 or newer with uv or venv.",
          "how": "Install everything yourself from the terminal. Do not use one-click installers that hide what they do. Write down each command you ran in a file called SETUP.md.",
          "solve": "Compile and run a Hello World in C with gcc. Run a Python script from the terminal. Create a GitHub repo called learning-journal and push to it from the command line.",
          "done": "You can do all three above from memory, without searching."
        },
        {
          "id": "0.2",
          "title": "Learn the command line properly",
          "resource": "'The Linux Command Line' by William Shotts (free at linuxcommand.org), Parts 1 and 2. Then the wargame OverTheWire: Bandit (overthewire.org), levels 0 to 12.",
          "how": "Read 10 pages, then immediately practice each command on real files. Make a cheat sheet in your own words. Bandit teaches by making you struggle, so give each level at least 20 minutes before looking at hints.",
          "solve": "Bandit levels 0-12. Write a short bash script that backs up a folder with a timestamped name.",
          "done": "You can navigate, search (grep, find), pipe, redirect, change permissions, and read man pages without a tutorial open."
        },
        {
          "id": "0.3",
          "title": "Learn Git properly",
          "resource": "Pro Git, chapters 1 to 3 (free at git-scm.com/book).",
          "how": "Type every command. After each chapter, create a throwaway repo and deliberately create a merge conflict, then fix it.",
          "solve": "Practice branch, merge, rebase, stash, revert, and reading git log --graph.",
          "done": "You can explain the difference between merge and rebase and recover from a mistake using reflog."
        },
        {
          "id": "0.4",
          "title": "Build your note and review system",
          "resource": "Obsidian (or plain markdown files inside your Git repo) for notes. Anki (free on desktop) for spaced repetition.",
          "how": "Use one folder per phase. Notes are written in your own words, never pasted. Anki cards must test understanding ('Why does a nested loop over n items take n squared steps?'), not trivia.",
          "solve": "Create your folder structure, your first 10 Anki cards, and a weekly-log.md file using the template at the end of this document.",
          "done": "You have a place for notes, a place for flashcards, and a place for weekly logs, and you have used all three at least once."
        },
        {
          "id": "0.5",
          "title": "Take your honest baseline",
          "resource": "NeetCode (neetcode.io) Easy problems; paper and pencil for tracing code by hand.",
          "how": "No AI, no hints, no solutions. Set a 25-minute timer per problem. Writing 'I could not solve this' is useful data, not failure.",
          "solve": "Attempt 6 Easy problems. Hand-trace 5 short programs. Answer 'what is the Big-O of this code?' for 10 snippets, including nested loops.",
          "done": "You have a written score. You will retake this exact test at the end of Phase 1 and compare."
        },
        {
          "id": "0.6",
          "title": "Write your North Star page",
          "resource": "One page in your notes. Nothing else.",
          "how": "Write: (1) Why you are doing this, in two sentences. (2) The mission in one line. (3) The Seven Rules from Part A, copied by hand. (4) What you will NOT do (create new roadmaps, switch resources mid-phase, let AI write your core exercises).",
          "solve": "Print it or set it as your phone lock screen.",
          "done": "You can recite your one-line mission."
        }
      ],
      "projects": [
        {
          "name": "Project 0: The Learning Journal repo",
          "build": "A public GitHub repo with folders phase-0 to phase-9, a README stating your mission, your SETUP.md, and your baseline scores.",
          "deliver": "First commit today. At least one commit every week for the next 150 weeks. This commit streak is your proof of consistency."
        }
      ],
      "checkpoint": [
        "Linux, Git, editor, compiler, and Python all work and you can fix them when they break.",
        "Bandit levels 0-12 completed.",
        "Baseline scores recorded in writing.",
        "Weekly schedule blocked on your calendar for the next 12 weeks."
      ],
      "pitfalls": [
        "Perfecting your note-taking app for a week instead of starting Phase 1.",
        "Skipping the baseline because it is uncomfortable. The baseline is what makes your progress visible later.",
        "Installing ten tools you do not need yet."
      ]
    },
    {
      "id": 1,
      "title": "Phase 1: Programming Mastery (C, Deep Python, Data Structures and Algorithms)",
      "weeks": "Weeks 3-20",
      "calendar": "Dec 2026 - Apr 2027",
      "effort": "12-15 hrs/week (plus 4-5 hrs/week of math from Week 9)",
      "needs": "Phase 0 complete. You already know basic Python and Java, so this phase does NOT restart from zero. It goes deeper.",
      "goal": "Be able to write correct, non-trivial programs from a blank file, with no AI, and to reason precisely about how much time and memory they use.",
      "why": "C shows you memory, pointers, and the machine, which is the foundation of operating systems, security, exploit development, and the internals of every AI framework (PyTorch is C++ underneath). Python is where AI research lives. Data structures and algorithms are how you think about cost. Together they close the 'I can ship it but I cannot explain it' gap.",
      "steps": [
        {
          "id": "1.1",
          "title": "C language, part 1: the basics (Weeks 3-4)",
          "resource": "'C Programming: A Modern Approach' (2nd edition) by K. N. King, chapters 1 to 10. Free companion: Beej's Guide to C Programming (beej.us/guide/bgc).",
          "how": "You already know loops and conditionals, so skim chapters 1-6 in two or three sittings. Slow down at chapters 7-10 (types, arrays, functions, program organization). For each chapter: (a) read and type every example by hand, (b) do all non-starred exercises at the chapter end, (c) the next day write a small program using that chapter's ideas without looking at the book.",
          "solve": "All exercises in chapters 7-10 plus the 'Programming Projects' at the end of chapters 5, 6, 8 and 9.",
          "done": "You can write a C program with functions across multiple files and a Makefile, and explain how an array is laid out in memory."
        },
        {
          "id": "1.2",
          "title": "C language, part 2: pointers and memory (Weeks 5-8)",
          "resource": "King chapters 11 to 17 (pointers, pointers and arrays, strings, preprocessor, multi-file programs, structs, advanced pointers). Supplement with Beej's Guide.",
          "how": "Pointers are the hardest and most important idea in this phase. Draw every pointer problem on paper: boxes for memory, arrows for pointers. Do not move to the next chapter until you can draw the memory picture for the previous one.",
          "solve": "All exercises in chapters 11-13 and 17. Implement from scratch: strlen, strcpy, strcmp, memcpy, atoi, a reversed string, a dynamic array that grows, a singly linked list with insert/delete/reverse.",
          "done": "You can explain the difference between the stack and the heap, between a pointer and an array, and what a dangling pointer and a memory leak are, with a drawing."
        },
        {
          "id": "1.3",
          "title": "Debugging and memory tools (Week 8)",
          "resource": "gdb (the 'Beej's Quick Guide to GDB' is free), Valgrind, and the compiler flags -Wall -Wextra -fsanitize=address,undefined.",
          "how": "Intentionally write buggy programs (buffer overflow, use after free, double free, leak) and watch the tools catch them. Learning what the tools say is half of debugging.",
          "solve": "Write 5 deliberately broken C programs and fix each using gdb and AddressSanitizer, never by guessing.",
          "done": "Every C program you write from now on compiles warning-free and runs clean under AddressSanitizer."
        },
        {
          "id": "1.4",
          "title": "Python at a deeper level (Weeks 9-12)",
          "resource": "'Fluent Python' (2nd edition) by Luciano Ramalho, Parts I and II (data model, sequences, dictionaries, functions as objects). Exercism Python track (exercism.org) for hands-on practice.",
          "how": "For each chapter, rewrite the author's examples from memory, then break them. Do 3 to 5 Exercism exercises per week and read other people's solutions only AFTER you submit yours.",
          "solve": "At least 40 Exercism exercises. Implement your own versions of: a class with __iter__ and __len__, a decorator, a context manager, and a generator pipeline.",
          "done": "You can explain what happens when Python executes a for loop, a list comprehension, and a function call, and why mutable default arguments are dangerous."
        },
        {
          "id": "1.5",
          "title": "Testing and professional habits (Week 12, then every week)",
          "resource": "pytest documentation, 'Python type hints' (docs.python.org), ruff and mypy.",
          "how": "From now on, every function you write gets at least one test before you consider it finished. Write the test first when you can.",
          "solve": "Add tests and type hints to everything in your repo so far.",
          "done": "pytest runs green, mypy and ruff report nothing, and this runs automatically on every push using a GitHub Actions workflow."
        },
        {
          "id": "1.6",
          "title": "Big-O and algorithm analysis (Weeks 9-10)",
          "resource": "Princeton 'Algorithms' by Sedgewick and Wayne, section 1.4 (algs4.cs.princeton.edu). MIT 6.006 notes on asymptotic analysis (ocw.mit.edu).",
          "how": "This step directly fixes the most common mistake in the baseline test: thinking a nested loop over n items is O(2n). It is O(n squared) because the inner loop runs n times for each of the n outer iterations. Prove it to yourself with an experiment, not just a rule.",
          "solve": "Hand-derive the complexity of 30 code snippets. Then write a 'doubling test' in Python: time a function on n, 2n, 4n, 8n and plot it with matplotlib. Confirm that a nested loop quadruples when n doubles.",
          "done": "You can state and justify the time and space complexity of any short function, and you retake the Phase 0 Big-O test with a perfect score."
        },
        {
          "id": "1.7",
          "title": "Data structures and algorithms by pattern (Weeks 9-20)",
          "resource": "NeetCode roadmap and the NeetCode 150 list (neetcode.io/roadmap). Use the Sedgewick and Wayne book for the theory behind each topic.",
          "how": "Follow the NeetCode order strictly: arrays and hashing, two pointers, stack, binary search, sliding window, linked list, trees, heap, backtracking, graphs, 1-D dynamic programming. For each problem: (1) 25 minutes alone with pencil and paper, (2) if stuck, read only the hint, (3) code it, (4) after solving, write the pattern name and the one insight in your notes, (5) re-solve it from a blank file 7 days later.",
          "solve": "Minimum 5 problems per week; goal is roughly 150 problems by Week 20. A problem only counts if you can re-solve it a week later without help.",
          "done": "You can recognize which pattern a new problem uses within 5 minutes, and you solve at least 60 percent of new Medium problems unaided."
        },
        {
          "id": "1.8",
          "title": "Build the core data structures yourself, in both languages (Weeks 14-20)",
          "resource": "Your own editor. Reference: Sedgewick and Wayne, CLRS ('Introduction to Algorithms') only as a lookup.",
          "how": "Implement each structure in C first (so you feel the memory), then in Python (so you feel the abstraction).",
          "solve": "Dynamic array, hash table with chaining, binary min-heap, binary search tree, graph with BFS/DFS, union-find, Dijkstra's algorithm with a heap, and a trie.",
          "done": "Each structure has tests, a complexity table in its README, and you could rebuild it from a blank file in under an hour."
        }
      ],
      "projects": [
        {
          "name": "Project 1A: libmini (mini C standard library)",
          "build": "A C library with string functions, a growable array, a hash table, a simple arena allocator, and a unit-test runner. Makefile build. No memory leaks under Valgrind.",
          "deliver": "Public repo, README explaining your design choices, test results, and a complexity table."
        },
        {
          "name": "Project 1B: Rebuild the heart of one of your own projects",
          "build": "Pick one project you shipped earlier with heavy AI help (for example the bid-lifecycle state machine in CU Bet). Close the AI. Re-implement its core logic yourself from a blank file, guided only by your own understanding. Then compare to the original and write down every place you did not understand the original.",
          "deliver": "A short design document: what each function does, why it exists, what would break if you removed it. This is the single most direct fix for the 'vibecoder' gap."
        },
        {
          "name": "Project 1C: Complexity lab",
          "build": "A Python program that benchmarks your data structures against Python built-ins across input sizes and generates graphs.",
          "deliver": "A chart showing measured growth versus predicted growth for each structure, with a one-page explanation."
        }
      ],
      "checkpoint": [
        "You can write a linked list, a hash table and a binary heap in C from a blank file in under an hour each.",
        "You retook the Phase 0 baseline and scored at least 90 percent, including all Big-O questions.",
        "At least 150 DSA problems solved, with at least 60 percent re-solved unaided after a week.",
        "Everything compiles clean under AddressSanitizer or passes pytest, mypy and ruff.",
        "You completed the blank-file test (Part A, Section 6) for four weeks in a row."
      ],
      "pitfalls": [
        "Reading the solution after five minutes. The struggle is where the learning happens.",
        "Collecting solved-problem counts without the 7-day re-solve. Without review you only learn to recognize solutions, not to produce them.",
        "Letting AI write your exercises 'just this once'. That is exactly how a vibecoder is made."
      ]
    },
    {
      "id": 2,
      "title": "Phase 2: Mathematics for AI (runs in parallel with Phases 1 and 3)",
      "weeks": "Weeks 9-44",
      "calendar": "Jan 2027 - Sep 2027",
      "effort": "4-6 hrs/week alongside your main phase",
      "needs": "Basic algebra. Python (you have it). Phase 1 loops and functions.",
      "goal": "Be able to derive backpropagation by hand and to read a machine learning paper's equations without fear.",
      "why": "This is the part that separates people who USE AI tools from people who BUILD AI systems. Every neural network is linear algebra for the forward pass, calculus for the backward pass, probability for the meaning of the loss, and optimization for the training loop.",
      "steps": [
        {
          "id": "2.1",
          "title": "Linear algebra: intuition first (Weeks 9-12)",
          "resource": "3Blue1Brown 'Essence of Linear Algebra' (YouTube, 16 short videos, at 3blue1brown.com).",
          "how": "Watch ONE video, then close it and explain the idea on paper with your own diagram. These videos are for intuition only; the real learning is in step 2.2.",
          "solve": "Write one paragraph per video in your notes explaining the concept without equations.",
          "done": "You can explain what a matrix does to space, what determinant, eigenvector and basis change mean, geometrically."
        },
        {
          "id": "2.2",
          "title": "Linear algebra: the real course (Weeks 12-20)",
          "resource": "Gilbert Strang, MIT 18.06 Linear Algebra (ocw.mit.edu): lectures, problem sets, and exams. Text: 'Introduction to Linear Algebra' by Strang, or free 'Mathematics for Machine Learning' (mml-book.com) chapters 2-4.",
          "how": "Do the problem sets on paper first. Then re-do the key computations in NumPy to verify. Take the OCW exams under timed conditions, without notes.",
          "solve": "All 18.06 problem sets. In NumPy (using only basic array operations, not np.linalg shortcuts) implement: matrix multiplication, Gaussian elimination, LU decomposition, Gram-Schmidt and QR, power iteration for the dominant eigenvector. Then use SVD for image compression and PCA on a dataset.",
          "done": "You can compute eigenvalues of a 3x3 matrix by hand and explain what SVD does and why PCA works."
        },
        {
          "id": "2.3",
          "title": "Multivariable calculus (Weeks 17-26)",
          "resource": "3Blue1Brown 'Essence of Calculus'. Khan Academy 'Multivariable calculus' (partial derivatives, gradient, chain rule, Jacobian). 'Mathematics for Machine Learning' chapter 5 (vector calculus).",
          "how": "The chain rule is the single most important concept for deep learning. Spend extra time on it. Practice until you can differentiate composed functions of several variables without hesitation.",
          "solve": "Compute gradients by hand for 20 functions, including sigmoid, tanh, softmax and a two-layer neural network loss. Verify each against a numerical gradient check (f(x+h) minus f(x-h), divided by 2h) in Python.",
          "done": "You can derive the gradient of the cross-entropy loss with softmax by hand."
        },
        {
          "id": "2.4",
          "title": "Probability (Weeks 25-32)",
          "resource": "Harvard Stat 110 by Joe Blitzstein (free lectures and problem sets; text: 'Introduction to Probability' by Blitzstein and Hwang). Hands-on companion: 'Think Stats' by Allen Downey (free at greenteapress.com).",
          "how": "For every concept, write a Python simulation that confirms the formula (law of large numbers, central limit theorem, Bayes rule, birthday problem). Seeing a simulation match theory builds real intuition.",
          "solve": "Stat 110 problem sets 1-6 on paper. Simulate at least 10 probability ideas in Python.",
          "done": "You can apply Bayes rule to a real problem (for example, a spam filter or a medical test) and explain conditional independence."
        },
        {
          "id": "2.5",
          "title": "Statistics and estimation (Weeks 31-38)",
          "resource": "'Think Stats' (continued), 'Mathematics for Machine Learning' chapter 6, and 'An Introduction to Statistical Learning with Python' (free at statlearning.com), chapters 1-3.",
          "how": "Focus on maximum likelihood estimation (MLE) and maximum a posteriori (MAP). Most loss functions in machine learning are MLE in disguise.",
          "solve": "Derive MLE for a Gaussian and for a Bernoulli. Show that minimizing squared error is MLE under Gaussian noise and that cross-entropy is MLE for classification.",
          "done": "You can explain why we use cross-entropy loss and not squared error for classification."
        },
        {
          "id": "2.6",
          "title": "Optimization and information theory (Weeks 37-44)",
          "resource": "'Mathematics for Machine Learning' chapter 7 (optimization). Boyd and Vandenberghe 'Convex Optimization' chapters 1-3 (free PDF at stanford.edu). David MacKay 'Information Theory, Inference, and Learning Algorithms' (free), the chapters on entropy.",
          "how": "Implement every optimizer yourself. Watching a loss curve change as you change the learning rate teaches more than any paragraph.",
          "solve": "Implement from scratch in NumPy: gradient descent, SGD with mini-batches, momentum, RMSProp, Adam. Train linear and logistic regression with each and compare convergence. Compute entropy, cross-entropy and KL divergence for example distributions.",
          "done": "You can explain why Adam usually works better than plain SGD, and what KL divergence measures."
        },
        {
          "id": "2.7",
          "title": "Discrete mathematics and proofs (low intensity, Weeks 9-20)",
          "resource": "'Mathematics for Computer Science' by Lehman, Leighton and Meyer (MIT, free PDF). This overlaps with your Discrete Structures course; use it as a second perspective.",
          "how": "One hour per week. Focus on proof by induction, graph theory, counting and modular arithmetic. Modular arithmetic is the doorway to cryptography in Phase 7.",
          "solve": "Write out 10 induction proofs. Work the number theory chapter, including the Euclidean algorithm and modular inverses.",
          "done": "You can write a clean proof by induction and compute a modular inverse by hand."
        }
      ],
      "projects": [
        {
          "name": "Project 2: Math-from-scratch",
          "build": "A repo called math-from-scratch containing NumPy-only implementations of: linear regression (closed form and gradient descent), logistic regression, PCA, k-means and a two-layer neural network with hand-derived backpropagation. No scikit-learn and no PyTorch inside the implementations.",
          "deliver": "For each algorithm: the code, the derivation written out in a Markdown or LaTeX file, and a plot comparing your result against scikit-learn to prove it is correct."
        }
      ],
      "checkpoint": [
        "You derived backpropagation for a two-layer network on paper and your NumPy implementation matches a numerical gradient check.",
        "You can explain SVD, eigenvectors, the chain rule, Bayes rule, MLE and KL divergence in plain language to a classmate.",
        "Math-from-scratch repo complete with derivations."
      ],
      "pitfalls": [
        "Watching math videos without doing problems. Understanding feels instant while watching and vanishes the next day.",
        "Skipping the paper derivations because code 'works'. Deep learning bugs are almost always math bugs in disguise.",
        "Trying to finish all math before touching ML. Math runs alongside everything else, it does not gate it."
      ]
    },
    {
      "id": 3,
      "title": "Phase 3: Computer Systems (How Computers Really Work)",
      "weeks": "Weeks 21-40",
      "calendar": "Apr 2027 - Aug 2027",
      "effort": "10-12 hrs/week (plus math)",
      "needs": "Phase 1 (especially C and pointers).",
      "goal": "Understand what happens below your code: the CPU, memory, operating system, network and database. Be able to build a shell, a web server, and a database engine from scratch.",
      "why": "You cannot defend a system you do not understand, you cannot build an operating system without this, and you cannot make AI fast without understanding memory and parallelism. This phase also contains your first real security skills, because every classic exploit is a systems concept.",
      "steps": [
        {
          "id": "3.1",
          "title": "How a computer is built (Weeks 21-24)",
          "resource": "Nand2Tetris Part I (nand2tetris.org, free): build a complete computer from NAND gates. Book: 'The Elements of Computing Systems' by Nisan and Schocken.",
          "how": "Do projects 1 to 6 (logic gates, ALU, memory, machine language, CPU, assembler). The hardware simulator is free. Each project is small and builds on the last.",
          "solve": "Projects 1-6 of Nand2Tetris.",
          "done": "You can explain how a CPU executes an instruction, from fetch to write back."
        },
        {
          "id": "3.2",
          "title": "Programmer's view of the machine (Weeks 25-34)",
          "resource": "'Computer Systems: A Programmer's Perspective' (CS:APP, 3rd edition) by Bryant and O'Hallaron. Self-study labs from CMU 15-213 at csapp.cs.cmu.edu.",
          "how": "Read chapters 1-3 (data representation, machine-level code, x86-64 assembly), 6 (memory hierarchy), 7 (linking), 8 (processes and signals), 9 (virtual memory), 10-12 (I/O, networking, concurrency). Do the practice problems inside each chapter immediately. Do the labs: they are the best self-study material in computer science.",
          "solve": "Data Lab, Bomb Lab (reverse engineering by reading assembly), Attack Lab (buffer overflow exploits, your first real security lab), Cache Lab, Shell Lab, Malloc Lab.",
          "done": "You can read x86-64 assembly for a small function, explain virtual memory and the page table, and complete Bomb Lab and Attack Lab."
        },
        {
          "id": "3.3",
          "title": "Operating systems (Weeks 31-38)",
          "resource": "'Operating Systems: Three Easy Pieces' (OSTEP, free at ostep.org). Projects at github.com/remzi-arpacidusseau/ostep-projects.",
          "how": "Read one chapter per sitting, then immediately do its homework simulators. OSTEP is structured as virtualization, concurrency, persistence. Take notes in a table: concept, problem it solves, how it works.",
          "solve": "All OSTEP homeworks for the CPU scheduling, memory virtualization and concurrency chapters. Then the 'initial-utilities', 'unix-shell' and 'concurrency-webserver' projects.",
          "done": "You can explain processes, threads, scheduling, paging, locks, deadlock and file systems and write correct multithreaded C with mutexes."
        },
        {
          "id": "3.4",
          "title": "Computer networking (Weeks 31-38, parallel)",
          "resource": "'Computer Networking: A Top-Down Approach' by Kurose and Ross, chapters 1-5 and 8 (security). 'Beej's Guide to Network Programming' (beej.us/guide/bgnet, free). Wireshark (free).",
          "how": "For every protocol, capture it in Wireshark and find the headers in the real packets. Reading about TCP is not the same as watching a three-way handshake in your own traffic.",
          "solve": "Write a TCP echo server and client in C. Capture and annotate a full HTTPS page load (DNS, TCP, TLS, HTTP). Do the Kurose and Ross Wireshark labs.",
          "done": "You can explain in detail what happens, layer by layer, when you type a URL and press Enter."
        },
        {
          "id": "3.5",
          "title": "Databases (Weeks 37-40)",
          "resource": "CMU 15-445 'Database Systems' lectures by Andy Pavlo (free on YouTube), lectures 1-10. Practice with PostgreSQL or SQLite.",
          "how": "Learn what an index, a B-tree, a write-ahead log, and a transaction actually are. Read the SQLite documentation on how it stores data.",
          "solve": "Design and normalize a schema, write 30 SQL queries including joins and window functions, and read an EXPLAIN plan.",
          "done": "You can explain how a B-tree index speeds up a query and what ACID means in practice."
        }
      ],
      "projects": [
        {
          "name": "Project 3A: A Unix shell in C",
          "build": "A shell supporting running programs, pipes, input/output redirection, background jobs and built-in commands (cd, exit).",
          "deliver": "Repo, tests, README. Use fork, execvp, pipe, dup2 and waitpid."
        },
        {
          "name": "Project 3B: HTTP web server in C",
          "build": "A multi-threaded or epoll-based HTTP/1.1 server that serves static files, with correct status codes and basic security checks such as path traversal protection.",
          "deliver": "Repo, load-test results (use wrk or ab), and a short document of the security mistakes you found and fixed."
        },
        {
          "name": "Project 3C: Key-value store",
          "build": "A persistent key-value database with an append-only log, an in-memory index, crash recovery and log compaction.",
          "deliver": "Repo, tests that kill the process mid-write and verify recovery, and a design document."
        }
      ],
      "checkpoint": [
        "You completed Bomb Lab and Attack Lab from CS:APP.",
        "You can explain virtual memory, the TCP handshake, and what a system call is, without notes.",
        "Your shell, web server and key-value store all work and are on GitHub with tests."
      ],
      "pitfalls": [
        "Reading CS:APP like a novel. It must be read with a terminal and a debugger open.",
        "Skipping the labs. The labs are the course; the book is the reference for the labs.",
        "Building on Windows only. Use Linux so tools like strace, gdb and perf are available."
      ]
    },
    {
      "id": 4,
      "title": "Phase 4: Classical Machine Learning",
      "weeks": "Weeks 33-52",
      "calendar": "Jun 2027 - Nov 2027",
      "effort": "10-12 hrs/week (plus math)",
      "needs": "Phase 1 (Python, NumPy), Phase 2 linear algebra and calculus underway, probability begun.",
      "goal": "Understand machine learning end to end: data, models, training, evaluation, and the discipline that stops you from fooling yourself.",
      "why": "Deep learning is a special case of the ideas here. Evaluation discipline (train/validation/test splits, data leakage, class imbalance) is the difference between a real result and a fake one, and it is critical in security, where a detector with a high false positive rate is useless.",
      "steps": [
        {
          "id": "4.1",
          "title": "First pass: intuition and tools (Weeks 33-38)",
          "resource": "Andrew Ng's 'Machine Learning Specialization' on Coursera (can be audited for free; check current terms). Kaggle Learn micro-courses: Python, Pandas, Data Cleaning, Intro to Machine Learning, Intermediate Machine Learning.",
          "how": "Do every programming assignment yourself. When the course gives you starter code, first read all of it, then close it and re-implement the key function from scratch.",
          "solve": "Specialization Course 1 and 2 assignments. Kaggle micro-courses with all exercises.",
          "done": "You can train, evaluate and tune a model in scikit-learn and explain what each step did."
        },
        {
          "id": "4.2",
          "title": "Second pass: theory (Weeks 39-46)",
          "resource": "Stanford CS229 lecture notes (cs229.stanford.edu, free; text-based, so good if videos do not suit you) and 'An Introduction to Statistical Learning with Python' (ISLP, free), chapters 2-6 and 8.",
          "how": "Read the CS229 notes on paper with a pencil. Re-derive every result they skip. These notes expect the math from Phase 2, so this is where that investment pays off.",
          "solve": "CS229 problem sets (available on the course site). Derive the normal equation, the logistic regression gradient, the SVM dual, and the EM algorithm for Gaussian mixtures.",
          "done": "You can explain bias versus variance, regularization, kernels, and why ensembles work."
        },
        {
          "id": "4.3",
          "title": "Hands-on practice (Weeks 38-50, parallel)",
          "resource": "'Hands-On Machine Learning with Scikit-Learn, Keras and TensorFlow' (3rd edition) by Aurelien Geron, Part I (chapters 1-9). Kaggle competitions and datasets.",
          "how": "Work every chapter's code in your own notebook. Then take a Kaggle dataset the book does not use and apply the same workflow.",
          "solve": "Three end-to-end Kaggle projects (for example Titanic, House Prices, and one of your choice). For each, write a one-page post-mortem: what you tried, what worked, what leaked, what you would do differently.",
          "done": "Three post-mortems published in your repo."
        },
        {
          "id": "4.4",
          "title": "Implement classical algorithms from scratch (Weeks 44-52)",
          "resource": "Your Math-from-scratch repo from Phase 2.",
          "how": "Implement, compare to scikit-learn on the same data, and make your outputs match.",
          "solve": "k-nearest neighbours, naive Bayes, decision tree, random forest (bagging), gradient boosting (simple version), k-means, and a basic SVM using gradient descent.",
          "done": "Your implementations reach accuracy within 1-2 percent of scikit-learn on benchmark datasets."
        }
      ],
      "projects": [
        {
          "name": "Project 4A: A forecasting project on data only you have",
          "build": "Use real data from your own life, for example the speed and outage logs your NetPulse dashboard collects. Build a model that predicts outages or slow periods and evaluate it honestly with time-based splits (no shuffling time series).",
          "deliver": "Notebook, written report, and a plain-language conclusion about what the model can and cannot predict."
        },
        {
          "name": "Project 4B: Network intrusion detection baseline",
          "build": "Train classical models (logistic regression, random forest, gradient boosting) on a public intrusion dataset such as NSL-KDD, UNSW-NB15 or CIC-IDS2017. Study class imbalance, data leakage, precision, recall, F1 and the false-positive rate.",
          "deliver": "A report including a confusion matrix, a precision-recall curve, and a paragraph on why accuracy alone is misleading for security data. This project is the seed of the capstone in Phase 9."
        }
      ],
      "checkpoint": [
        "You can explain bias-variance, cross-validation, regularization, data leakage, ROC versus precision-recall, and when each applies.",
        "At least five classical algorithms implemented from scratch and verified against scikit-learn.",
        "Two complete projects with honest evaluation."
      ],
      "pitfalls": [
        "Chasing leaderboard score instead of understanding. A Kaggle score you cannot explain teaches nothing.",
        "Evaluating on the training data, or letting test data influence any decision. This is the number one beginner error.",
        "Skipping this phase to jump straight to LLMs. The people who debug LLM training are the ones who learned these basics."
      ]
    },
    {
      "id": 5,
      "title": "Phase 5: Deep Learning From the Ground Up",
      "weeks": "Weeks 49-70",
      "calendar": "Oct 2027 - Mar 2028",
      "effort": "12-15 hrs/week",
      "needs": "Phase 2 (linear algebra, chain rule, probability), Phase 4 (classical ML).",
      "goal": "Build neural networks and an automatic differentiation engine from scratch, then train real models in PyTorch and debug them when training goes wrong.",
      "why": "Everything in modern AI, from image recognition to large language models, is a neural network trained by backpropagation. You will build the machinery yourself so that no framework is ever a black box.",
      "steps": [
        {
          "id": "5.1",
          "title": "Neural networks from first principles (Weeks 49-52)",
          "resource": "Michael Nielsen, 'Neural Networks and Deep Learning' (free online at neuralnetworksanddeeplearning.com), chapters 1-4.",
          "how": "Chapter 2 (backpropagation) is the key. Read it three times across a week. Derive each of the four backpropagation equations yourself, then implement the network using NumPy only.",
          "solve": "Train a handwritten-digit classifier on MNIST in pure NumPy. Reach about 97 percent accuracy.",
          "done": "You can explain backpropagation to someone else using a drawing of a computation graph."
        },
        {
          "id": "5.2",
          "title": "Andrej Karpathy: Neural Networks, Zero to Hero (Weeks 52-60)",
          "resource": "Karpathy's YouTube series 'Neural Networks: Zero to Hero' (karpathy.ai/zero-to-hero.html): micrograd, makemore (parts 1 to 5), 'Let's build GPT', 'Let's build the GPT Tokenizer'.",
          "how": "This is a code-along series, which suits learning by doing. Strict protocol: watch 10 minutes, pause, type the code yourself, run it. After each lecture, close the video, and rebuild the whole thing from a blank file. If you cannot, rewatch only the part you missed. Never paste.",
          "solve": "Rebuild micrograd, a bigram language model, an MLP language model, batch normalization by hand, manual backpropagation through the whole network, and a WaveNet-style model.",
          "done": "You rebuilt micrograd and makemore from blank files without watching the video."
        },
        {
          "id": "5.3",
          "title": "PyTorch fluency (Weeks 55-62, parallel)",
          "resource": "Official PyTorch tutorials (pytorch.org/tutorials) 'Learn the Basics'. 'Dive into Deep Learning' (d2l.ai, free, interactive book) chapters on MLPs, convolutional networks and optimization.",
          "how": "Re-implement each Karpathy exercise in idiomatic PyTorch (nn.Module, DataLoader, optimizer, loss). Then do the d2l exercises.",
          "solve": "Train an MLP, then a CNN, on CIFAR-10. Use data augmentation, learning rate schedules and weight decay.",
          "done": "You can write a training loop with validation, checkpointing and logging from memory."
        },
        {
          "id": "5.4",
          "title": "Computer vision course (Weeks 58-68)",
          "resource": "Stanford CS231n 'Convolutional Neural Networks for Visual Recognition' (cs231n.github.io, notes are free; assignments available).",
          "how": "Read the notes, then do the assignments: they have you implement layers in NumPy, which cements understanding before PyTorch takes it away.",
          "solve": "Assignment 1 (kNN, SVM, softmax, two-layer network), Assignment 2 (fully connected nets, batch normalization, dropout, convolutional nets). Assignment 3 selectively.",
          "done": "You can explain convolution, pooling, residual connections, batch normalization, and dropout, and implement each."
        },
        {
          "id": "5.5",
          "title": "Theory reference and training craft (Weeks 62-70)",
          "resource": "'Deep Learning' by Goodfellow, Bengio and Courville (free at deeplearningbook.org), Part II chapters 6-9, 11 and 12. Karpathy's blog post 'A Recipe for Training Neural Networks'.",
          "how": "Use the book as a reference after you have built things, not before. Follow the recipe post step by step on your next project.",
          "solve": "Practice the debugging checklist: overfit a single batch, check the initial loss equals log of the number of classes, check gradient flow, plot loss curves and activation statistics.",
          "done": "When a model fails to train, you have a systematic checklist rather than random guessing."
        }
      ],
      "projects": [
        {
          "name": "Project 5A: Your own autograd engine",
          "build": "Extend micrograd into a tensor-based automatic differentiation library supporting matrix multiply, broadcasting, common activations and a few optimizers. Write tests comparing every gradient to PyTorch.",
          "deliver": "Repo with tests and a README explaining the computation graph design."
        },
        {
          "name": "Project 5B: CIFAR-10 to 85 percent or better",
          "build": "A convolutional network trained from scratch on CIFAR-10. Document each improvement (augmentation, schedule, architecture) with its measured effect.",
          "deliver": "A results table showing what each change gave you. Ablations are what separate research from tinkering."
        },
        {
          "name": "Project 5C: Name generator with a local twist",
          "build": "Apply the makemore approach to a dataset of Nigerian names (Yoruba, Igbo, Hausa and others) that you collect yourself from public sources. Compare bigram, MLP and a small transformer.",
          "deliver": "Generated samples, loss comparison, and a note on dataset ethics (only use public, non-private data)."
        }
      ],
      "checkpoint": [
        "Your autograd engine matches PyTorch gradients to numerical precision.",
        "You can write attention, a training loop, and a learning-rate schedule from scratch.",
        "You can diagnose a model that is not learning using a systematic checklist."
      ],
      "pitfalls": [
        "Watching Karpathy videos passively. The course only works if you type and rebuild.",
        "Jumping to huge models. Small models you fully understand teach more than large models you copy.",
        "Ignoring GPU limits. Learn to work on free Kaggle or Colab GPUs (check the current weekly limits, they change) with small experiments."
      ]
    },
    {
      "id": 6,
      "title": "Phase 6: Transformers and Large Language Models",
      "weeks": "Weeks 66-96",
      "calendar": "Mar 2028 - Sep 2028",
      "effort": "12-15 hrs/week",
      "needs": "Phase 5 complete (autograd, PyTorch, training loops).",
      "goal": "Build, train, fine-tune, evaluate and deploy a transformer language model, and read frontier papers and reproduce their ideas at small scale.",
      "why": "This is the technology behind modern AI assistants. Building one yourself, even at small scale, teaches more than any amount of using one. This phase is the direct bridge to your goal of designing your own AI model.",
      "steps": [
        {
          "id": "6.1",
          "title": "The Transformer, line by line (Weeks 66-70)",
          "resource": "Vaswani et al., 'Attention Is All You Need' (2017) on arXiv. 'The Annotated Transformer' by Harvard NLP (nlp.seas.harvard.edu/annotated-transformer).",
          "how": "Read the paper in three passes (see Part A on reading papers). Then read the Annotated Transformer alongside the paper, matching each equation to a line of code.",
          "solve": "Implement scaled dot-product attention, multi-head attention, positional encoding, layer norm and a transformer block, with shape comments on every tensor.",
          "done": "You can draw the full transformer and annotate the shape of every tensor."
        },
        {
          "id": "6.2",
          "title": "Build a GPT yourself (Weeks 68-76)",
          "resource": "Karpathy's 'Let's build GPT' and 'Let's reproduce GPT-2 (124M)', and his nanoGPT repository. Sebastian Raschka, 'Build a Large Language Model (From Scratch)' (book and github.com/rasbt/LLMs-from-scratch).",
          "how": "Follow Raschka's book chapter by chapter in your own repo, then re-do a minimal GPT from a blank file without any reference. Use the book for tokenization, attention, pretraining, fine-tuning for classification and instruction fine-tuning.",
          "solve": "A byte-pair-encoding (BPE) tokenizer, a decoder-only transformer, a training loop with AdamW, cosine learning-rate schedule with warmup, gradient clipping, gradient accumulation and mixed precision.",
          "done": "You can train a small GPT on a text dataset on a free GPU and generate coherent text from it."
        },
        {
          "id": "6.3",
          "title": "NLP foundations (Weeks 70-80, parallel)",
          "resource": "Stanford CS224n 'Natural Language Processing with Deep Learning' (web.stanford.edu/class/cs224n, free lectures and assignments), selected lectures on word vectors, sequence models, transformers, pretraining, and post-training.",
          "how": "Do the assignments, which are the real content. They are well scaffolded and take you from word2vec to transformer implementations.",
          "solve": "CS224n Assignments 1 through 4 (or the current equivalents).",
          "done": "You can explain tokenization, embeddings, attention, pretraining objectives and why scaling works, in your own words."
        },
        {
          "id": "6.4",
          "title": "Stanford CS336: Language Modeling from Scratch (Weeks 76-96)",
          "resource": "CS336 (cs336.stanford.edu). Lectures are free on the Stanford Online YouTube channel (the Spring 2026 offering is public) and assignment code is on GitHub (github.com/stanford-cs336). It expects strong Python and PyTorch, which you now have.",
          "how": "This is the hardest and most valuable course in the roadmap. Watch each lecture, then do the assignment. The assignments are intentionally unscaffolded: you implement the tokenizer, the transformer, the optimizer and the training loop yourself. Allow yourself 2 to 3 weeks per assignment.",
          "solve": "Assignment 1 (BPE tokenizer, transformer, AdamW, training), Assignment 2 (profiling and a FlashAttention-style kernel; finish this in Phase 8), then the scaling, data and alignment assignments as time allows.",
          "done": "You completed Assignment 1 and passed its tests, and understood every line of your solution."
        },
        {
          "id": "6.5",
          "title": "Fine-tuning, alignment and applications (Weeks 84-96)",
          "resource": "Hugging Face LLM Course (huggingface.co/learn). Papers: LoRA, InstructGPT (RLHF), Direct Preference Optimization, and Constitutional AI. Libraries: transformers, peft, trl.",
          "how": "Read each paper using the three-pass method. Then run a small experiment that demonstrates the paper's central claim.",
          "solve": "Fine-tune a small open-weight model (1B to 3B parameters) using LoRA on a task of your choice. Evaluate against the base model on a held-out test set you built yourself.",
          "done": "You can explain why LoRA works, what RLHF and DPO optimize, and how to evaluate a language model honestly."
        },
        {
          "id": "6.6",
          "title": "Read the frontier (Weeks 66-96, one paper per week)",
          "resource": "arXiv. Core reading list, in order: GPT-2, GPT-3 (few-shot learners), Scaling Laws for Neural Language Models (Kaplan et al.), Training Compute-Optimal Large Language Models (Chinchilla), LLaMA, RoFormer (rotary embeddings), FlashAttention, Mixture-of-Experts (Switch Transformer), Chain-of-Thought prompting, ReAct (agents).",
          "how": "Use the three-pass method from Part A. After each paper, write a half-page summary: problem, key idea, evidence, limits, and one idea you could test.",
          "solve": "One summary per week in your notes. Every fourth week, reproduce one small figure or claim from a paper.",
          "done": "You have 25 or more paper summaries and can read a new paper without being intimidated."
        },
        {
          "id": "6.7",
          "title": "Applications: retrieval, tools and agents (Weeks 90-96)",
          "resource": "Hugging Face course sections on retrieval; papers: Retrieval-Augmented Generation (Lewis et al.) and ReAct.",
          "how": "Build the plumbing yourself first (embeddings, vector search with cosine similarity, a tool-calling loop) before using any framework.",
          "solve": "A retrieval-augmented question-answering system and a small tool-using agent with logging and a test set.",
          "done": "You can explain how retrieval, tool use and agent loops work and where they fail."
        }
      ],
      "projects": [
        {
          "name": "Project 6A: TinyGPT",
          "build": "Train a GPT with 10 to 50 million parameters from scratch on a dataset (such as TinyStories or text you curate), using your own tokenizer and your own training loop.",
          "deliver": "Loss curves, sample outputs at several training stages, and at least three ablations (for example model size, learning rate, context length) with a written analysis."
        },
        {
          "name": "Project 6B: Domain-specialized fine-tune",
          "build": "Fine-tune a small open model with LoRA on a task related to security, such as summarizing log entries or classifying phishing emails. Compare with the base model and with a classical baseline from Phase 4.",
          "deliver": "A rigorous evaluation with a held-out set, error analysis, and a paragraph on failure modes."
        },
        {
          "name": "Project 6C: Mini scaling-law experiment",
          "build": "Train five model sizes on the same data. Plot loss versus parameter count on a log-log chart and fit a power law.",
          "deliver": "A short research-style write-up with the plot, the fitted exponent, and discussion of limits."
        }
      ],
      "checkpoint": [
        "You can implement a BPE tokenizer, multi-head attention and a complete training loop from a blank file.",
        "CS336 Assignment 1 completed.",
        "TinyGPT trained, with ablations and written analysis.",
        "25 or more paper summaries."
      ],
      "pitfalls": [
        "Using a huge pretrained model and never understanding the inside. The purpose is understanding, not impressive demos.",
        "Chasing the newest paper every day. Read old foundations first; they explain the new things.",
        "Ignoring evaluation. A model you cannot measure is a model you do not understand."
      ]
    },
    {
      "id": 7,
      "title": "Phase 7: Cybersecurity Engineering (a long parallel track in three stages)",
      "weeks": "Weeks 25-120",
      "calendar": "Apr 2027 - Feb 2029",
      "effort": "4-6 hrs/week alongside your main phase",
      "needs": "Stage S1 starts once you have the Linux and C basics from Phase 1 and the networking chapters in Phase 3.",
      "goal": "Become someone who can attack systems in order to defend them, secure software and infrastructure, and secure AI systems themselves.",
      "why": "Your goal includes protecting national systems from being hacked. Defense requires understanding offense. This track runs in parallel because security skills grow by repeated practice over years, not by a single course.",
      "legal": "LEGAL AND ETHICAL RULE: Only test systems you own or have written permission to test. Use CTF platforms, intentionally vulnerable labs, and your own virtual machines. Unauthorized access is a crime in Nigeria under the Cybercrimes (Prohibition, Prevention, etc.) Act and in most countries. If you ever find a real vulnerability, report it responsibly to the owner and never exploit it.",
      "steps": [
        {
          "id": "S1.1",
          "title": "Stage S1, foundations: the attacker's view (Weeks 25-52)",
          "resource": "TryHackMe (tryhackme.com), starting with the Pre-Security and Jr Penetration Tester paths. OverTheWire (Bandit finished, then Natas and Leviathan). picoCTF (picoctf.org, free, beginner friendly).",
          "how": "Do 4 to 5 hours per week. For every room or challenge, write a write-up in your own words: what you tried, what failed, what worked, and why it worked. Write-ups turn doing into understanding.",
          "solve": "At least 50 TryHackMe rooms and 30 picoCTF challenges with written write-ups.",
          "done": "You can explain and demonstrate common attack classes in a lab: port scanning, password attacks, SQL injection, cross-site scripting, privilege escalation."
        },
        {
          "id": "S1.2",
          "title": "Stage S1, binary and web basics (Weeks 40-60)",
          "resource": "'Hacking: The Art of Exploitation' by Jon Erickson. PortSwigger Web Security Academy (portswigger.net/web-security, free, with hands-on labs).",
          "how": "Pair the book with your CS:APP Attack Lab knowledge. For web security, do each PortSwigger topic's labs in order: SQL injection, authentication, access control, cross-site scripting.",
          "solve": "All 'Apprentice' labs on PortSwigger and at least 15 'Practitioner' labs.",
          "done": "You can explain the OWASP Top 10 and demonstrate at least five of them in a lab."
        },
        {
          "id": "S2.1",
          "title": "Stage S2, cryptography (Weeks 53-72)",
          "resource": "'Serious Cryptography' by Jean-Philippe Aumasson. Dan Boneh's Cryptography I (Coursera or Stanford, can be audited). Cryptopals challenges (cryptopals.com), sets 1 to 4.",
          "how": "Your discrete math from Phase 2 (modular arithmetic) pays off here. Implement primitives from scratch only for learning, and never use home-made crypto in real systems.",
          "solve": "Cryptopals sets 1-4. Implement a toy RSA, and break a deliberately weak cipher.",
          "done": "You can explain symmetric versus asymmetric encryption, hashing, signatures, TLS, why ECB mode is broken, and why you never roll your own crypto."
        },
        {
          "id": "S2.2",
          "title": "Stage S2, reverse engineering and malware analysis (Weeks 66-90)",
          "resource": "pwn.college (free, from Arizona State University, structured belts), 'Practical Malware Analysis' by Sikorski and Honig, and Ghidra (free NSA tool).",
          "how": "Do malware analysis only in an isolated virtual machine with no network access to your real devices. Follow the book's lab exercises.",
          "solve": "pwn.college fundamentals through memory errors modules. Analyze at least five sample binaries from the book's labs with Ghidra.",
          "done": "You can read decompiled code, identify suspicious behavior, and write a short analysis report."
        },
        {
          "id": "S2.3",
          "title": "Stage S2, defense, detection and secure engineering (Weeks 60-90)",
          "resource": "'Security Engineering' by Ross Anderson (free chapters online). MITRE ATT&CK (attack.mitre.org). NIST Cybersecurity Framework 2.0 and NIST SP 800-61 (incident response). Wazuh or Security Onion (free) for a home SIEM lab. 'The Rust Programming Language' book (doc.rust-lang.org/book, free).",
          "how": "Build a small virtual lab: one attacker machine, one victim, one monitoring machine. Attack the victim, then write detection rules and see your own attack in the logs. Learn Rust because memory-safe languages are central to modern defense.",
          "solve": "Deploy a home SIEM, write five detection rules mapped to MITRE ATT&CK techniques, rewrite one C program from Phase 3 in Rust, and write an incident-response report for one simulated attack.",
          "done": "You can set up monitoring, detect a simulated attack, and write a professional incident report."
        },
        {
          "id": "S3.1",
          "title": "Stage S3, AI for defense (Weeks 91-105)",
          "resource": "Your Phase 4B intrusion-detection baseline, datasets (CIC-IDS2017, UNSW-NB15), and Phase 6 skills.",
          "how": "Apply machine learning to real security problems: anomaly detection on logs, phishing and malware classification, and LLM-assisted triage of alerts. Measure the cost of false positives realistically, because analysts drown in them.",
          "solve": "A log anomaly detector and an LLM-based alert summarizer, both evaluated with precision, recall and an analyst-time estimate.",
          "done": "You can show, with numbers, when an AI detector helps and when it hurts."
        },
        {
          "id": "S3.2",
          "title": "Stage S3, the security of AI itself (Weeks 100-120)",
          "resource": "OWASP Top 10 for LLM Applications (owasp.org). MITRE ATLAS (atlas.mitre.org). NIST AI Risk Management Framework. Papers: 'Explaining and Harnessing Adversarial Examples' (Goodfellow et al.), 'Towards Evaluating the Robustness of Neural Networks' (Carlini and Wagner), 'Extracting Training Data from Large Language Models' (Carlini et al.), 'Universal and Transferable Adversarial Attacks on Aligned Language Models' (Zou et al.).",
          "how": "For every attack paper, implement a small version against your own model. Then implement a defense and measure how well it works.",
          "solve": "Implement FGSM and PGD adversarial attacks on your CIFAR-10 model. Run prompt-injection tests against your own retrieval or agent system from Phase 6. Document defenses.",
          "done": "You can threat-model an AI system and explain adversarial examples, data poisoning, model extraction, and prompt injection."
        }
      ],
      "projects": [
        {
          "name": "Project S1: CTF portfolio",
          "build": "A public repository of write-ups for all your CTF challenges and rooms (no spoilers for active competitions).",
          "deliver": "50 or more write-ups, each in your own words. Hiring managers read write-ups."
        },
        {
          "name": "Project S2: Home SOC lab",
          "build": "A virtual lab with a SIEM, attacker and victim machines, custom detection rules mapped to MITRE ATT&CK, and an incident report.",
          "deliver": "An architecture diagram, rules in version control, and a report."
        },
        {
          "name": "Project S3: Red-team your own AI",
          "build": "Attack the retrieval or agent system you built in Phase 6 using prompt injection and data poisoning. Then patch it and re-test.",
          "deliver": "A threat model, an attack log, the fixes, and before-and-after results."
        }
      ],
      "checkpoint": [
        "50 or more CTF/lab write-ups.",
        "Cryptopals sets 1-4 complete.",
        "Home SOC lab detecting attacks you launched yourself.",
        "A written threat model for an AI system you built.",
        "You have never tested a system you did not have permission to test."
      ],
      "pitfalls": [
        "Collecting tools instead of understanding concepts. Tools change; concepts last.",
        "Skipping defense. Real national security work is mostly defense, detection, and response.",
        "Illegal practice. Never touch systems you do not own or have permission for."
      ]
    },
    {
      "id": 8,
      "title": "Phase 8: The Frontier (AI Systems, Scale and Research)",
      "weeks": "Weeks 91-130",
      "calendar": "Aug 2028 - Jun 2029",
      "effort": "12-15 hrs/week",
      "needs": "Phase 6 and the CS336 foundations. C from Phase 1 helps with GPU programming.",
      "goal": "Understand how frontier models are trained at scale, make models run fast on GPUs, and produce your first original research output.",
      "why": "Designing your own advanced AI model is as much an engineering and systems problem as a mathematical one. Frontier models are limited by memory, bandwidth and parallelism. This phase is also where you decide your own research direction instead of following someone else's roadmap.",
      "steps": [
        {
          "id": "8.1",
          "title": "GPU programming (Weeks 91-104)",
          "resource": "'Programming Massively Parallel Processors' by Kirk and Hwu. Triton tutorials (triton-lang.org). GPU MODE community lectures (YouTube). CS336 Assignment 2 (FlashAttention-style kernel in Triton).",
          "how": "Start by understanding GPU memory hierarchy, threads, blocks and memory coalescing. Write the simplest kernels first (vector add, matrix multiply) and measure against a baseline.",
          "solve": "A naive then tiled matrix multiply, a fused softmax kernel, and CS336 Assignment 2.",
          "done": "You can explain why attention is memory-bound and how FlashAttention reduces memory traffic."
        },
        {
          "id": "8.2",
          "title": "Training at scale (Weeks 98-112)",
          "resource": "'The Ultra-Scale Playbook: Training LLMs on GPU Clusters' (Hugging Face, free, huggingface.co/spaces/nanotron/ultrascale-playbook). 'How to Scale Your Model' (Google DeepMind, free, jax-ml.github.io/scaling-book). PyTorch FSDP documentation. Verify both links are still live, since web resources move.",
          "how": "Read for the concepts: data parallelism, tensor parallelism, pipeline parallelism, ZeRO and FSDP, mixed precision, activation checkpointing. You may not have a multi-GPU cluster, so simulate and reason with the memory arithmetic.",
          "solve": "Compute, on paper, the memory needed to train models of 1B, 7B and 70B parameters with Adam, in mixed precision, and how sharding changes it. Run a small distributed job if you can borrow compute (university cluster, cloud credits).",
          "done": "You can estimate memory and compute for training a given model and propose a parallelism strategy."
        },
        {
          "id": "8.3",
          "title": "Choose your research direction (Weeks 100-112)",
          "resource": "arXiv, NeurIPS, ICML and ICLR proceedings, and the ARENA free curriculum (for mechanistic interpretability and safety) if you are drawn to understanding what models do inside.",
          "how": "Your stated dream is a model that can learn and do almost anything. Nobody has solved that, so the way to contribute is to pick a sharp question inside it. Candidates that fit your goals: efficient small models for low-resource settings (African languages, low bandwidth, edge devices); AI for cyber defense; robust and secure machine learning; continual learning (models that keep learning without forgetting); agents that use tools reliably; interpretability. Read 20 papers in your top two choices and write down where the open problems are.",
          "solve": "A two-page research proposal: question, why it matters, what is known, your approach, how you would measure success.",
          "done": "You have a written proposal reviewed by at least one lecturer or researcher."
        },
        {
          "id": "8.4",
          "title": "AI safety and alignment foundations (Weeks 105-120, light reading)",
          "resource": "'Concrete Problems in AI Safety' (Amodei et al.), the InstructGPT and Constitutional AI papers, and the NIST AI Risk Management Framework.",
          "how": "A system that can 'do anything' must also be safe, controllable and secure. Read these to understand what can go wrong and what the field is doing about it.",
          "solve": "A one-page memo: three ways your own planned system could cause harm and how you would test for each.",
          "done": "Safety and security are part of how you design, not an afterthought."
        },
        {
          "id": "8.5",
          "title": "Operating system depth (optional, Weeks 105-130)",
          "resource": "'Writing an OS in Rust' (os.phil-opp.com, free blog series). 'Crafting Interpreters' by Robert Nystrom (craftinginterpreters.com, free). MIT xv6 and its book.",
          "how": "Do this when you want to attack your OS goal directly. A kernel is the culmination of Phases 1, 3 and 7.",
          "solve": "A bootable kernel that prints to the screen, handles interrupts, manages memory with paging, and runs a simple scheduler.",
          "done": "Your kernel boots in an emulator (QEMU) and runs two tasks."
        }
      ],
      "projects": [
        {
          "name": "Project 8A: Custom GPU kernel",
          "build": "A fused attention or softmax kernel in Triton or CUDA, benchmarked against PyTorch's implementation.",
          "deliver": "Code, benchmark chart, and a written explanation of where your time went."
        },
        {
          "name": "Project 8B: First original research output",
          "build": "Execute your research proposal at small scale: a faithful reproduction of a prior result plus at least one new ablation or idea.",
          "deliver": "A technical report in paper format, code, and results. Post it on arXiv or a public blog, and share on LinkedIn."
        },
        {
          "name": "Project 8C (optional): tinyOS",
          "build": "A small kernel in Rust or C with boot, interrupts, paging, a scheduler and a few system calls.",
          "deliver": "Repo and a demo recording running in QEMU."
        }
      ],
      "checkpoint": [
        "You can explain the memory and compute cost of training a transformer and the main parallelism strategies.",
        "One custom GPU kernel with benchmarks.",
        "A published research-style report with honest results, including negative ones."
      ],
      "pitfalls": [
        "Trying to compete with frontier labs on raw scale. You will not win on compute; win on clear questions, careful experiments and unusual perspectives.",
        "Never finishing a research project. Small and finished beats large and abandoned.",
        "Choosing a direction because it is fashionable instead of because you can sustain curiosity about it for years."
      ]
    },
    {
      "id": 9,
      "title": "Phase 9: Capstone - Project SENTINEL",
      "weeks": "Weeks 120-156",
      "calendar": "Feb 2029 - Nov 2029",
      "effort": "15 hrs/week",
      "needs": "Phases 1-8, especially 3, 6 and 7.",
      "goal": "Integrate everything into one serious system: an AI-assisted defense platform you designed, trained, secured and can defend in front of experts.",
      "why": "A portfolio of tutorials gets nobody hired. One serious, original, well-documented system that you can explain end to end does. It also unites your three ambitions: your own model, applied to defense, with secure systems engineering underneath.",
      "steps": [
        {
          "id": "9.1",
          "title": "Architecture and threat model (Weeks 120-124)",
          "resource": "Your own notes. The STRIDE threat modeling method (Microsoft, free documentation). 'Designing Data-Intensive Applications' by Martin Kleppmann for architecture thinking.",
          "how": "Write the design before the code. Draw the data flow. List every trust boundary and what could go wrong at each.",
          "solve": "A design document with architecture diagram, threat model, and an evaluation plan with success metrics defined BEFORE you build.",
          "done": "A reviewer can read your document and challenge your decisions."
        },
        {
          "id": "9.2",
          "title": "Build the components (Weeks 124-146)",
          "resource": "Everything you learned. The components below.",
          "how": "Build in small tested increments, with continuous integration, and keep a decision log of why you chose each design.",
          "solve": "SENTINEL-Sensor: ingest logs and network data (Zeek, Suricata or Wazuh) into a clean pipeline. SENTINEL-Brain: your own trained transformer or fine-tuned model for log understanding, combined with anomaly detection and retrieval over MITRE ATT&CK for explanations. SENTINEL-Shield: hardened deployment with least privilege, secrets management, audit logging, and rate limits on any AI endpoint.",
          "done": "All three components run together on realistic data."
        },
        {
          "id": "9.3",
          "title": "Evaluate and red-team (Weeks 146-152)",
          "resource": "Your Phase 7 attack skills and the evaluation methods from Phases 4 and 6.",
          "how": "Attack your own system the way an adversary would: evasion, poisoning, prompt injection. Measure detection rate, false positive rate, and analyst time saved.",
          "solve": "A full evaluation report with honest negative results, plus fixes for what you broke.",
          "done": "You can state exactly what SENTINEL does well, what it does badly, and why."
        },
        {
          "id": "9.4",
          "title": "Publish and present (Weeks 152-156)",
          "resource": "GitHub, a personal website, and a talk to a university group or local security community.",
          "how": "Explain it to three audiences: a non-technical person, a fellow engineer, and an expert reviewer.",
          "solve": "A public repo, architecture write-up, evaluation report, a 10-minute demo video, and one external review from a security professional or lecturer.",
          "done": "Someone outside your circle has reviewed it and you have addressed their feedback."
        }
      ],
      "projects": [
        {
          "name": "Project SENTINEL (the capstone)",
          "build": "An AI-assisted threat detection and triage platform with your own trained model at its core, a secure data pipeline, adversarial evaluation, and a threat model.",
          "deliver": "Repo, design document, threat model, evaluation report, demo video, and an external review. Optional extension: run it for 30 days on a real monitored network you own or are authorized to monitor."
        }
      ],
      "checkpoint": [
        "SENTINEL runs end to end and is documented well enough that a stranger could reproduce it.",
        "Evaluation includes honest failure analysis.",
        "An external reviewer has examined it."
      ],
      "pitfalls": [
        "Scope creep. Cut features, never testing.",
        "Hiding failures. Honest negative results make you more credible, not less.",
        "Building alone in secret. Show work early."
      ]
    },
    {
      "id": 10,
      "title": "Phase 10: Impact, Career and Lifelong Growth (Weeks 156 onward)",
      "weeks": "From Week 156 and beyond",
      "calendar": "Late 2029 onward (start the career side much earlier, see below)",
      "effort": "Ongoing",
      "needs": "A growing body of public work.",
      "goal": "Turn your skills into real-world impact: the right opportunities, the right community, the right graduate path, and a lifelong learning rhythm.",
      "why": "Skills alone do not change the world. Impact comes from being in the right place with the right credibility, in a community that trusts you.",
      "steps": [
        {
          "id": "10.1",
          "title": "Career moves that start while you are still a student",
          "resource": "Your university career office, LinkedIn, GitHub.",
          "how": "From Phase 3 onward: use every internship and industrial training period deliberately (spend extra time with the network, systems and security staff, and ask to see how incidents are handled). Contribute small fixes to open-source projects. Keep posting what you learn. Your public work is your CV.",
          "solve": "One public project update every month. One open-source contribution by the end of Phase 6.",
          "done": "People you have never met know your name for good work."
        },
        {
          "id": "10.2",
          "title": "Graduate study and research positions",
          "resource": "University admission pages, scholarship programs (for example Commonwealth, Chevening, DAAD, and university-specific funding; check current availability and eligibility each year). Research groups working in machine learning and security.",
          "how": "A strong GPA, strong projects, and two or three recommenders who know your work are the key inputs. Email professors with a specific, informed note about their papers, not a generic request. Apply 12 months before deadlines.",
          "solve": "A shortlist of 10 programs and 10 researchers, a draft statement of purpose, and recommenders identified one year ahead.",
          "done": "Applications submitted with time to spare."
        },
        {
          "id": "10.3",
          "title": "Communities that will accelerate you",
          "resource": "Deep Learning Indaba (African machine learning community), Masakhane (African language NLP), local developer and security meetups, CTF teams, and Nigerian CERT (ngCERT) public resources to understand how national cyber defense is organized.",
          "how": "Join one community and contribute, do not only consume. Find mentors by being useful first.",
          "solve": "Attend or volunteer at one event per quarter. Present once per year.",
          "done": "You belong to a community that makes you better."
        },
        {
          "id": "10.4",
          "title": "Responsible practice and the long game",
          "resource": "'The Alignment Problem' by Brian Christian and the NIST AI Risk Management Framework for ethics; your own North Star page.",
          "how": "Technology that is powerful in defense is powerful in offense too. Decide now, in writing, what work you will and will not do. Keep a rule: security knowledge is used with permission and to protect people.",
          "solve": "A one-page personal code of ethics and a yearly review of this roadmap.",
          "done": "Your skills serve people, and you can explain how."
        }
      ],
      "projects": [
        {
          "name": "Project 10: A public body of work",
          "build": "A personal website that links your repos, write-ups, research report, SENTINEL, and talks.",
          "deliver": "Live website and an updated LinkedIn profile."
        }
      ],
      "checkpoint": [
        "A clear next step (job, research position or graduate program) with a plan.",
        "A personal code of ethics written down.",
        "A habit of continuous learning that no longer depends on a roadmap."
      ],
      "pitfalls": [
        "Stopping learning after the first good job.",
        "Staying isolated. Nobody changes the world alone.",
        "Forgetting that integrity is the most valuable asset in security."
      ]
    }
  ]
};
