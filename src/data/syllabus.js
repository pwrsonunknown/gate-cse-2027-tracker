export const GATE_CSE_SYLLABUS = [
  {
    id: "em",
    name: "Engineering Mathematics",
    short: "Engg. Maths",
    icon: "Calculator",
    weightage: "7-8 Marks",
    color: "from-blue-500 to-indigo-600",
    topics: [
      { 
        id: "em_la_mat", 
        name: "Matrices, Determinants & System of Linear Equations", 
        weight: "High", 
        pyqCount: 45,
        subtopics: [
          "Matrix Types, Transpose, Conjugate & Trace",
          "Determinants & Properties",
          "Matrix Inversion & Adjoint",
          "Row Echelon & Reduced Row Echelon Form",
          "Rank of a Matrix (Row Rank & Column Rank)",
          "System of Linear Equations (Ax = B, Ax = 0)",
          "Consistency Conditions (Unique, Infinite, No Solution)"
        ]
      },
      { 
        id: "em_la_eigen", 
        name: "Eigenvalues, Eigenvectors & Cayley-Hamilton Theorem", 
        weight: "High", 
        pyqCount: 50,
        subtopics: [
          "Characteristic Equation & Eigenvalues",
          "Eigenvectors & Geometric vs Algebraic Multiplicity",
          "Properties of Eigenvalues (Symmetric, Skew-Symmetric, Orthogonal)",
          "Cayley-Hamilton Theorem & Inverse Calculation",
          "Diagonalization & Powers of Matrices"
        ]
      },
      { 
        id: "em_la_lu", 
        name: "LU Decomposition & Vector Spaces", 
        weight: "Medium", 
        pyqCount: 22,
        subtopics: [
          "Vector Spaces, Subspaces & Linear Span",
          "Linear Independence & Dependence of Vectors",
          "Basis & Dimension of Vector Spaces",
          "LU Decomposition (Doolittle & Crout Methods)"
        ]
      },
      { 
        id: "em_calc_lim", 
        name: "Limits, Continuity & Differentiability", 
        weight: "High", 
        pyqCount: 35,
        subtopics: [
          "Limits of Functions & Indeterminate Forms",
          "L'Hôpital's Rule & Standard Expansions",
          "Continuity & Types of Discontinuities",
          "Differentiability & Derivatives of Standard Functions"
        ]
      },
      { 
        id: "em_calc_maxmin", 
        name: "Maxima, Minima & Mean Value Theorems", 
        weight: "High", 
        pyqCount: 40,
        subtopics: [
          "Rolle's Theorem & Lagrange's Mean Value Theorem",
          "Cauchy's Mean Value Theorem & Taylor Series",
          "Local & Global Maxima / Minima (Single Variable)",
          "Partial Derivatives & Multivariable Maxima/Minima"
        ]
      },
      { 
        id: "em_calc_int", 
        name: "Definite & Indefinite Integrals", 
        weight: "Medium", 
        pyqCount: 25,
        subtopics: [
          "Fundamental Theorem of Calculus",
          "Definite Integrals & Properties",
          "Integration by Parts & Substitution",
          "Area Under Curves & Double Integrals"
        ]
      },
      { 
        id: "em_prob_basics", 
        name: "Conditional Probability & Bayes Theorem", 
        weight: "High", 
        pyqCount: 55,
        subtopics: [
          "Sample Space, Events & Axioms of Probability",
          "Conditional Probability & Multiplication Theorem",
          "Independent Events & Pairwise vs Mutual Independence",
          "Law of Total Probability",
          "Bayes' Theorem & Posterior Probabilities"
        ]
      },
      { 
        id: "em_prob_dist", 
        name: "Random Variables & Probability Distributions", 
        weight: "High", 
        pyqCount: 48,
        subtopics: [
          "Discrete vs Continuous Random Variables (PMF, PDF, CDF)",
          "Expectation, Variance & Moments",
          "Binomial Distribution (Mean, Variance, Applications)",
          "Poisson Distribution & Exponential Limit",
          "Uniform Distribution (Discrete & Continuous)",
          "Normal / Gaussian Distribution & Standard Normal Table"
        ]
      },
      { 
        id: "em_prob_stats", 
        name: "Mean, Median, Mode & Standard Deviation", 
        weight: "Medium", 
        pyqCount: 20,
        subtopics: [
          "Measures of Central Tendency (Mean, Median, Mode)",
          "Measures of Dispersion (Variance, Standard Deviation)",
          "Covariance & Correlation Coefficient",
          "Conditional Expectation & Chebyshev's Inequality"
        ]
      }
    ]
  },
  {
    id: "dm",
    name: "Discrete Mathematics",
    short: "Discrete Maths",
    icon: "Binary",
    weightage: "8-10 Marks",
    color: "from-cyan-500 to-blue-600",
    topics: [
      { 
        id: "dm_prop_logic", 
        name: "Propositional Logic & First-Order Predicate Logic", 
        weight: "High", 
        pyqCount: 52,
        subtopics: [
          "Propositions & Logical Connectives (AND, OR, NOT, Implication, Biconditional)",
          "Truth Tables, Tautology, Contradiction & Contingency",
          "Logical Equivalences & De Morgan's Laws",
          "Normal Forms: Conjunctive Normal Form (CNF) & DNF",
          "First-Order Predicate Logic, Universal & Existential Quantifiers",
          "Negation & Distribution of Quantifiers",
          "Rules of Inference, Validity of Arguments & Resolution Refutation"
        ]
      },
      { 
        id: "dm_sets_rel", 
        name: "Sets, Relations, Equivalence Relations & Partial Orders", 
        weight: "High", 
        pyqCount: 44,
        subtopics: [
          "Set Operations, Power Sets & Cartesian Products",
          "Relations: Reflexive, Symmetric, Transitive & Anti-Symmetric",
          "Equivalence Relations & Equivalence Classes / Partitions",
          "Partial Order Relations (POSET) & Hasse Diagrams",
          "Maximal, Minimal, Greatest & Least Elements in POSETs",
          "Functions: Injective (1-1), Surjective (Onto), Bijective & Inverse"
        ]
      },
      { 
        id: "dm_lattices", 
        name: "Lattices & Boolean Algebras", 
        weight: "Medium", 
        pyqCount: 26,
        subtopics: [
          "Lattices as POSETs (GLB / Meet & LUB / Join)",
          "Properties of Lattices (Idempotent, Commutative, Associative, Absorption)",
          "Bounded, Complemented & Distributive Lattices",
          "Boolean Algebras & Isomorphism of Lattices"
        ]
      },
      { 
        id: "dm_groups", 
        name: "Groups, Monoids & Semi-groups", 
        weight: "Medium", 
        pyqCount: 28,
        subtopics: [
          "Algebraic Structures: Semi-groups & Monoids",
          "Groups, Abelian Groups & Properties of Inverses",
          "Order of a Group & Order of an Element",
          "Subgroups & Lagrange's Theorem (Order of Subgroup divides Group)",
          "Cyclic Groups & Generators"
        ]
      },
      { 
        id: "dm_comb", 
        name: "Combinatorics, Counting & Pigeonhole Principle", 
        weight: "High", 
        pyqCount: 46,
        subtopics: [
          "Sum Rule, Product Rule & Principle of Inclusion-Exclusion",
          "Permutations & Combinations (With & Without Repetition)",
          "Circular Permutations & Derangements",
          "Pigeonhole Principle & Generalized Pigeonhole Principle",
          "Stars and Bars (Distributing Identical Objects into Distinct Bins)"
        ]
      },
      { 
        id: "dm_recurrence", 
        name: "Recurrence Relations & Generating Functions", 
        weight: "High", 
        pyqCount: 38,
        subtopics: [
          "Linear Homogeneous Recurrence Relations with Constant Coefficients",
          "Characteristic Roots (Real, Distinct, Repeated, Complex)",
          "Non-Homogeneous Recurrence Relations & Particular Solutions",
          "Generating Functions & Power Series Expansions",
          "Solving Recurrences using Generating Functions"
        ]
      },
      { 
        id: "dm_graph_basics", 
        name: "Graph Connectivity, Traversals & Trees", 
        weight: "High", 
        pyqCount: 48,
        subtopics: [
          "Graph Types: Simple, Multi, Directed, Undirected, Bipartite, Complete",
          "Handshaking Lemma & Degree Sequences (Havel-Hakimi)",
          "Graph Isomorphism & Subgraphs",
          "Connected Components, Cut Vertices & Cut Edges (Bridges)",
          "Trees & Properties (n-1 edges, Unique paths, Spanning Trees)",
          "Counting Number of Spanning Trees (Cayley's Formula & Matrix Tree)"
        ]
      },
      { 
        id: "dm_graph_spec", 
        name: "Planarity, Graph Coloring, Hamiltonian & Eulerian Graphs", 
        weight: "High", 
        pyqCount: 42,
        subtopics: [
          "Eulerian Graphs (Euler Path & Euler Circuit Criteria)",
          "Hamiltonian Graphs (Dirac's & Ore's Theorems)",
          "Planar Graphs, Euler's Formula (V - E + R = 2) & Kuratowski's Theorem",
          "Graph Coloring, Chromatic Number & Four Color Theorem",
          "Matchings & Hall's Marriage Theorem"
        ]
      }
    ]
  },
  {
    id: "dl",
    name: "Digital Logic",
    short: "Digital Logic",
    icon: "Cpu",
    weightage: "5-6 Marks",
    color: "from-amber-500 to-orange-600",
    topics: [
      { 
        id: "dl_bool_kmap", 
        name: "Boolean Algebra, Logic Gates & K-Maps Minimization", 
        weight: "High", 
        pyqCount: 48,
        subtopics: [
          "Boolean Postulates & Theorems (Duality, Consensus, De Morgan)",
          "Canonical Forms: SOP (Minterms) & POS (Maxterms)",
          "Logic Gates & Universal Gates (NAND, NOR Implementation)",
          "Karnaugh Maps (2, 3, 4, 5 variables) & Implicants",
          "Prime Implicants & Essential Prime Implicants",
          "Don't Care Conditions in K-Maps"
        ]
      },
      { 
        id: "dl_comb_cir", 
        name: "Combinational Circuits (MUX, Decoders, Adders)", 
        weight: "High", 
        pyqCount: 52,
        subtopics: [
          "Half Adder, Full Adder & Ripple Carry Adder",
          "Carry Lookahead Adder (Delay & Gate Count)",
          "Half Subtractor, Full Subtractor & Adder-Subtractor",
          "Multiplexers (2:1, 4:1, 8:1) & Implementing Functions using MUX",
          "Decoders (2:4, 3:8) & Encoders (Priority Encoders)",
          "Code Converters (Binary to Gray & Gray to Binary), Comparators"
        ]
      },
      { 
        id: "dl_seq_ff", 
        name: "Latches, Flip-Flops & Timing Hazards", 
        weight: "High", 
        pyqCount: 38,
        subtopics: [
          "SR Latch & Gated SR Latch (NAND vs NOR)",
          "Flip-Flops: SR, JK, D, T Flip-Flops & Truth Tables",
          "Characteristic Equations & Excitation Tables",
          "Race Around Condition in JK Flip-Flop & Master-Slave JK",
          "Flip-Flop Conversions (e.g. JK to D, SR to T)",
          "Setup Time, Hold Time & Propagation Delay Hazards"
        ]
      },
      { 
        id: "dl_seq_counters", 
        name: "Counters & Shift Registers", 
        weight: "High", 
        pyqCount: 44,
        subtopics: [
          "Asynchronous / Ripple Counters & Modulo-N Analysis",
          "Synchronous Counters Design (State Diagram, Transition Table)",
          "Ring Counter & Johnson Counter (States, Modulus & Decoding)",
          "Shift Registers: SISO, SIPO, PISO, PIPO & Universal Shift Register",
          "Sequence Generators & Detectors (Mealy vs Moore Machines)"
        ]
      },
      { 
        id: "dl_num_rep", 
        name: "Number Representations & Floating Point (IEEE 754)", 
        weight: "High", 
        pyqCount: 46,
        subtopics: [
          "Number Systems (Binary, Octal, Decimal, Hexadecimal) & Radix Conversion",
          "Sign-Magnitude, 1's Complement & 2's Complement Representations",
          "2's Complement Arithmetic & Overflow Detection",
          "IEEE 754 Single Precision (32-bit) Floating Point Format",
          "IEEE 754 Double Precision (64-bit) & Denormalized Numbers"
        ]
      }
    ]
  },
  {
    id: "coa",
    name: "Computer Organization and Architecture",
    short: "COA",
    icon: "Layers",
    weightage: "8-10 Marks",
    color: "from-purple-500 to-indigo-700",
    topics: [
      { 
        id: "coa_instr_addr", 
        name: "Machine Instructions & Addressing Modes", 
        weight: "High", 
        pyqCount: 46,
        subtopics: [
          "Instruction Formats (0-address, 1-address, 2-address, 3-address)",
          "Addressing Modes: Immediate, Direct, Indirect, Register, Reg Indirect",
          "Displacement Modes: Relative, Base-Register, Indexed & Auto-Inc/Dec",
          "Instruction Cycle: Fetch, Decode, Execute, Memory, Write-back",
          "RISC vs CISC Architecture Differences"
        ]
      },
      { 
        id: "coa_alu_data", 
        name: "ALU, Data Path & Control Unit Design", 
        weight: "Medium", 
        pyqCount: 32,
        subtopics: [
          "Single-Bus vs Multiple-Bus CPU Organization",
          "Data Path & Register Transfer Language (RTL)",
          "Hardwired Control Unit Design",
          "Microprogrammed Control Unit (Horizontal vs Vertical Microcode)",
          "Booth's Multiplication Algorithm & Restoring/Non-Restoring Division"
        ]
      },
      { 
        id: "coa_pipeline", 
        name: "Instruction Pipelining & Pipeline Hazards", 
        weight: "High", 
        pyqCount: 56,
        subtopics: [
          "Linear Pipelining: Stages, Clock Cycle Time & Throughput",
          "Speedup, Efficiency & Pipeline Stalls Calculation",
          "Structural Hazards & Resource Conflicts",
          "Data Hazards (RAW, WAR, WAW) & Operand Forwarding",
          "Control Hazards (Branches), Branch Prediction & Delay Slots"
        ]
      },
      { 
        id: "coa_cache", 
        name: "Memory Hierarchy & Cache Memory", 
        weight: "High", 
        pyqCount: 62,
        subtopics: [
          "Memory Hierarchy (Speed, Cost, Size Tradeoffs)",
          "Direct Mapping: Tag, Line, Word Offset Formulas",
          "Fully Associative Mapping: Tag & Word Offset",
          "K-Way Set Associative Mapping: Tag, Set, Word Offset",
          "Cache Write Policies (Write-Through vs Write-Back, Write-Allocate)",
          "Cache Replacement Algorithms (LRU, FIFO, Random)",
          "Average Memory Access Time (AMAT) Calculation (L1, L2, Main Memory)"
        ]
      },
      { 
        id: "coa_vm", 
        name: "Virtual Memory, Page Tables & TLB", 
        weight: "High", 
        pyqCount: 44,
        subtopics: [
          "Paging Hardware & Address Translation (Virtual to Physical)",
          "Page Table Structure & Size Calculation",
          "Multi-Level Paging (2-level, 3-level) & Overhead",
          "Translation Lookaside Buffer (TLB) Hit/Miss Ratio",
          "Effective Memory Access Time (EMAT) with TLB & Page Faults",
          "Inverted Page Tables & Segmentation"
        ]
      },
      { 
        id: "coa_io", 
        name: "I/O Interface, Interrupts & DMA", 
        weight: "Medium", 
        pyqCount: 30,
        subtopics: [
          "Programmed I/O vs Interrupt-Driven I/O",
          "Interrupt Vector Table & Priority Interrupts (Daisy Chaining)",
          "Direct Memory Access (DMA): Controller Architecture",
          "DMA Transfer Modes: Burst Mode, Cycle Stealing & Transparent"
        ]
      }
    ]
  },
  {
    id: "ds",
    name: "Programming and Data Structures",
    short: "Prog & DS",
    icon: "Code2",
    weightage: "8-10 Marks",
    color: "from-emerald-500 to-teal-700",
    topics: [
      { 
        id: "ds_c_lang", 
        name: "C Programming: Types, Operators & Control Flow", 
        weight: "High", 
        pyqCount: 40,
        subtopics: [
          "Data Types, Sizes & Type Qualifiers (const, volatile)",
          "Operators Precedence & Associativity Rules",
          "Bitwise Operators (&, |, ^, ~, <<, >>)",
          "Control Structures: if-else, switch-case, for, while, do-while",
          "Variable Scope, Lifetime & Storage Classes (auto, register, static, extern)"
        ]
      },
      { 
        id: "ds_c_ptrs", 
        name: "Pointers, Dynamic Allocation & Structures", 
        weight: "High", 
        pyqCount: 48,
        subtopics: [
          "Pointer Arithmetic & Dereferencing",
          "Pointers to Arrays & Array of Pointers",
          "Function Pointers & Callbacks",
          "Dynamic Memory: malloc, calloc, realloc, free & Memory Leaks",
          "Structures, Unions & Structure Padding / Alignment"
        ]
      },
      { 
        id: "ds_c_recursion", 
        name: "Recursion & Call Stack Tracing", 
        weight: "High", 
        pyqCount: 42,
        subtopics: [
          "Direct vs Indirect Recursion",
          "Tail Recursion & Optimization",
          "Tracing Recursive Functions & Activation Trees",
          "Stack Overflow & Base Case Verification"
        ]
      },
      { 
        id: "ds_stacks_queues", 
        name: "Stacks, Queues & Expression Evaluation", 
        weight: "High", 
        pyqCount: 45,
        subtopics: [
          "Stack Operations (Push, Pop, Peek) using Arrays & Linked Lists",
          "Infix to Postfix & Prefix Conversion",
          "Evaluation of Postfix Expressions using Stack",
          "Queue Operations (Enqueue, Dequeue) & Circular Queue",
          "Double Ended Queue (Deque) & Priority Queue Implementation"
        ]
      },
      { 
        id: "ds_linked_list", 
        name: "Linked Lists (Singly, Doubly, Circular)", 
        weight: "Medium", 
        pyqCount: 32,
        subtopics: [
          "Singly Linked List: Insertion, Deletion, Reversal",
          "Detecting & Removing Loops in Linked List (Floyd's Cycle)",
          "Doubly Linked List & Circular Linked List Operations",
          "Polynomial Representation using Linked Lists"
        ]
      },
      { 
        id: "ds_trees", 
        name: "Binary Trees & Tree Traversals", 
        weight: "High", 
        pyqCount: 50,
        subtopics: [
          "Binary Tree Properties (Height, Nodes, Leaves, Full, Complete, Perfect)",
          "Inorder, Preorder, Postorder Traversals (Recursive & Iterative)",
          "Reconstructing Unique Binary Tree from Inorder + (Pre/Post)",
          "Level Order Traversal & Spiral / Zig-Zag Traversal",
          "Lowest Common Ancestor (LCA) in Binary Trees"
        ]
      },
      { 
        id: "ds_bst_avl", 
        name: "Binary Search Trees (BST) & AVL Trees", 
        weight: "High", 
        pyqCount: 46,
        subtopics: [
          "BST Properties, Search, Insertion & Deletion Cases",
          "Inorder Successor & Predecessor in BST",
          "AVL Trees: Balance Factor & Self-Balancing",
          "AVL Rotations: LL, RR, LR, RL Rotations",
          "Minimum & Maximum Nodes in AVL Tree of Height h"
        ]
      },
      { 
        id: "ds_heaps", 
        name: "Binary Heaps & Priority Queues", 
        weight: "High", 
        pyqCount: 36,
        subtopics: [
          "Min-Heap & Max-Heap Properties (Array Representation)",
          "Heapify Procedure & Building Heap in O(n) Time",
          "Heap Insert & Extract-Min/Extract-Max Operations",
          "Heap Sort Algorithm & Complexity Analysis"
        ]
      },
      { 
        id: "ds_hashing", 
        name: "Hash Tables & Collision Resolution", 
        weight: "High", 
        pyqCount: 38,
        subtopics: [
          "Direct Addressing & Hash Functions (Division, Multiplication)",
          "Load Factor & Expected Time Complexity",
          "Collision Resolution: Separate Chaining (Open Hashing)",
          "Open Addressing: Linear Probing, Quadratic Probing & Double Hashing",
          "Primary & Secondary Clustering in Probing"
        ]
      }
    ]
  },
  {
    id: "algo",
    name: "Algorithms",
    short: "Algorithms",
    icon: "Workflow",
    weightage: "7-9 Marks",
    color: "from-teal-500 to-cyan-700",
    topics: [
      { 
        id: "algo_asymp", 
        name: "Asymptotic Notation & Master Theorem", 
        weight: "High", 
        pyqCount: 48,
        subtopics: [
          "Big-O, Big-Omega, Big-Theta, Little-o, Little-omega Definitions",
          "Comparing Growth Rates of Functions",
          "Substitution Method & Recursion Tree Method",
          "Master Theorem (All Cases & Extended Master Theorem)",
          "Akra-Bazzi Method for General Recurrences"
        ]
      },
      { 
        id: "algo_search_sort", 
        name: "Searching, Sorting & Lower Bounds", 
        weight: "High", 
        pyqCount: 44,
        subtopics: [
          "Linear Search & Binary Search (Exact, Lower Bound, Upper Bound)",
          "Bubble Sort, Selection Sort & Insertion Sort Analysis",
          "Merge Sort & Inversion Count Problem",
          "Quick Sort (Partitioning, Best/Worst Case, Randomized)",
          "Comparison-Based Sorting Lower Bound (Omega(n log n))",
          "Non-Comparison Sorting: Counting Sort, Radix Sort, Bucket Sort"
        ]
      },
      { 
        id: "algo_divide_conq", 
        name: "Divide and Conquer Paradigms", 
        weight: "Medium", 
        pyqCount: 28,
        subtopics: [
          "Divide and Conquer Framework",
          "Strassen's Matrix Multiplication",
          "Finding Maximum & Minimum with Minimum Comparisons",
          "Median Finding & K-th Smallest Element in O(n)"
        ]
      },
      { 
        id: "algo_greedy", 
        name: "Greedy Algorithms", 
        weight: "High", 
        pyqCount: 36,
        subtopics: [
          "Greedy Choice Property & Optimal Substructure",
          "Activity Selection Problem / Interval Scheduling",
          "Fractional Knapsack Problem",
          "Huffman Coding & Optimal Prefix Codes",
          "Job Sequencing with Deadlines"
        ]
      },
      { 
        id: "algo_dp", 
        name: "Dynamic Programming", 
        weight: "High", 
        pyqCount: 54,
        subtopics: [
          "Overlapping Subproblems & Memoization vs Tabulation",
          "0/1 Knapsack Problem",
          "Longest Common Subsequence (LCS)",
          "Matrix Chain Multiplication (MCM)",
          "Longest Increasing Subsequence (LIS)",
          "Subset Sum & Coin Change Problems",
          "Optimal Binary Search Trees (OBST)"
        ]
      },
      { 
        id: "algo_graph_traversal", 
        name: "Graph Traversals (BFS, DFS) & Applications", 
        weight: "High", 
        pyqCount: 42,
        subtopics: [
          "Breadth-First Search (BFS) & Shortest Path in Unweighted Graph",
          "Depth-First Search (DFS) & Edge Classification (Tree, Back, Forward, Cross)",
          "Cycle Detection in Directed & Undirected Graphs",
          "Topological Sorting (Kahn's Algorithm & DFS Post-Order)",
          "Strongly Connected Components (Kosaraju's & Tarjan's Algorithms)",
          "Bipartite Graph Checking"
        ]
      },
      { 
        id: "algo_graph_mst_sp", 
        name: "Minimum Spanning Trees & Shortest Paths", 
        weight: "High", 
        pyqCount: 50,
        subtopics: [
          "Kruskal's Algorithm & Disjoint Set Union (DSU with Path Compression)",
          "Prim's Algorithm using Binary Heap / Priority Queue",
          "Dijkstra's Single Source Shortest Path Algorithm (Non-negative weights)",
          "Bellman-Ford Algorithm & Detecting Negative Weight Cycles",
          "Floyd-Warshall All-Pairs Shortest Path Algorithm"
        ]
      }
    ]
  },
  {
    id: "toc",
    name: "Theory of Computation",
    short: "TOC",
    icon: "Sparkles",
    weightage: "8-9 Marks",
    color: "from-violet-500 to-fuchsia-700",
    topics: [
      { 
        id: "toc_dfa_nfa", 
        name: "DFA, NFA & State Minimization", 
        weight: "High", 
        pyqCount: 55,
        subtopics: [
          "Deterministic Finite Automata (DFA) Definition & Transition Tables",
          "Designing DFAs for String Patterns & Modulo Counters",
          "Non-Deterministic Finite Automata (NFA) & Epsilon-NFA",
          "Subset Construction Algorithm (NFA to DFA Conversion)",
          "DFA Minimization: Table Filling Method (Myhill-Nerode Theorem)"
        ]
      },
      { 
        id: "toc_reg_lang", 
        name: "Regular Expressions, Grammars & Closure", 
        weight: "High", 
        pyqCount: 50,
        subtopics: [
          "Regular Expressions & Equivalence with Finite Automata",
          "Arden's Theorem for State Elimination",
          "Regular Grammars (Left-Linear & Right-Linear)",
          "Closure Properties of Regular Languages (Union, Intersection, Complement, Kleene, Reverse, Homomorphism)",
          "Decidable Decision Properties for Regular Languages"
        ]
      },
      { 
        id: "toc_pumping", 
        name: "Pumping Lemma & Non-Regularity Proofs", 
        weight: "High", 
        pyqCount: 34,
        subtopics: [
          "Pumping Lemma Statement & Adversarial Game Setup",
          "Proving Languages Non-Regular using Pumping Lemma",
          "Using Closure Properties to Disprove Regularity",
          "Common Regular vs Non-Regular Trap Languages"
        ]
      },
      { 
        id: "toc_cfg_pda", 
        name: "Context-Free Grammars & Pushdown Automata", 
        weight: "High", 
        pyqCount: 48,
        subtopics: [
          "CFG Definition, Derivations (Leftmost & Rightmost) & Parse Trees",
          "Ambiguity in Grammars & Inherent Ambiguity",
          "Simplification of CFGs (Epsilon, Unit, Useless Productions)",
          "Chomsky Normal Form (CNF) & Greibach Normal Form (GNF)",
          "Pushdown Automata (PDA): Acceptance by Empty Stack vs Final State",
          "Deterministic Pushdown Automata (DPDA) vs NPDA"
        ]
      },
      { 
        id: "toc_cfl_props", 
        name: "CFLs, DCFLs & Closure Properties", 
        weight: "High", 
        pyqCount: 42,
        subtopics: [
          "Context-Free Languages (CFL) vs Deterministic CFL (DCFL)",
          "Closure Properties of CFLs (Union, Concatenation, Kleene)",
          "Non-Closure of CFLs under Intersection & Complement",
          "Intersection of CFL with Regular Language",
          "Pumping Lemma for CFLs"
        ]
      },
      { 
        id: "toc_tm_chomsky", 
        name: "Turing Machines & Chomsky Hierarchy", 
        weight: "High", 
        pyqCount: 38,
        subtopics: [
          "Turing Machine Definition, Tape, Head Movement & Transitions",
          "Recursive (REC) vs Recursively Enumerable (RE) Languages",
          "Chomsky Hierarchy: Type 0, Type 1 (CSG), Type 2 (CFG), Type 3 (Regular)",
          "Multi-Tape, Non-Deterministic & Enumerator Turing Machines"
        ]
      },
      { 
        id: "toc_decidability", 
        name: "Decidability, Halting Problem & Rice's Theorem", 
        weight: "High", 
        pyqCount: 52,
        subtopics: [
          "Decidable, Semi-Decidable & Undecidable Problems",
          "The Halting Problem of Turing Machines & Diagonalization",
          "Reductions (Mapping Reduction) to Prove Undecidability",
          "Rice's Theorem Part 1 & Part 2 (Non-Trivial Semantic Properties)",
          "Post Correspondence Problem (PCP) & Modified PCP",
          "Decision Properties Matrix across All Language Families"
        ]
      }
    ]
  },
  {
    id: "cd",
    name: "Compiler Design",
    short: "Compiler",
    icon: "FileCode",
    weightage: "4-5 Marks",
    color: "from-pink-500 to-rose-700",
    topics: [
      { 
        id: "cd_lexical", 
        name: "Lexical Analysis & Tokenization", 
        weight: "Medium", 
        pyqCount: 26,
        subtopics: [
          "Phases of a Compiler & Front-End vs Back-End",
          "Tokens, Patterns, Lexemes & Regular Definitions",
          "Input Buffering & Lookahead Pairs",
          "Handling Comments, Whitespaces & Lexical Errors",
          "Lex / Flex Generator Overview"
        ]
      },
      { 
        id: "cd_top_down", 
        name: "Top-Down Parsing & LL(1) Grammars", 
        weight: "High", 
        pyqCount: 42,
        subtopics: [
          "Top-Down Parsing & Left Recursion Elimination",
          "Left Factoring of Grammars",
          "Computation of FIRST and FOLLOW Sets",
          "Constructing LL(1) Parsing Table",
          "LL(1) Conflicts & Necessary / Sufficient Conditions for LL(1)"
        ]
      },
      { 
        id: "cd_bottom_up", 
        name: "Bottom-Up Parsing (LR, SLR, CLR, LALR)", 
        weight: "High", 
        pyqCount: 50,
        subtopics: [
          "Shift-Reduce Parsing & Handle Pruning",
          "LR(0) Items & Canonical Collection",
          "SLR(1) Parsing Table Construction & Shift-Reduce / Reduce-Reduce Conflicts",
          "LR(1) / CLR(1) Items (Item with Lookahead)",
          "LALR(1) Parsing Table by Merging Core States",
          "Parser Hierarchy: LR(0) < SLR(1) < LALR(1) < CLR(1)"
        ]
      },
      { 
        id: "cd_sdt", 
        name: "Syntax Directed Translation (SDT)", 
        weight: "High", 
        pyqCount: 44,
        subtopics: [
          "Syntax Directed Definitions (SDD) & Parse Tree Annotations",
          "Synthesized Attributes vs Inherited Attributes",
          "S-Attributed Definitions & Bottom-Up Evaluation",
          "L-Attributed Definitions & Depth-First Evaluation Order",
          "Translation Schemes (SDT with Embedded Semantic Actions)"
        ]
      },
      { 
        id: "cd_icg", 
        name: "Intermediate Code Generation", 
        weight: "Medium", 
        pyqCount: 30,
        subtopics: [
          "Intermediate Representations: Abstract Syntax Trees, DAGs",
          "Three-Address Code (TAC) Representations",
          "Quadruples, Triples & Indirect Triples",
          "Translating Boolean Expressions & Control Flow (Short-Circuit Code)"
        ]
      },
      { 
        id: "cd_runtime", 
        name: "Runtime Environments & Storage Allocation", 
        weight: "Medium", 
        pyqCount: 24,
        subtopics: [
          "Activation Records / Stack Frames Layout",
          "Static, Stack & Heap Allocation Strategies",
          "Access Links & Display for Non-Local Variables",
          "Parameter Passing Mechanisms (Call by Value, Reference, Name, Copy-Restore)"
        ]
      },
      { 
        id: "cd_optimization", 
        name: "Code Optimization & Basic Blocks", 
        weight: "High", 
        pyqCount: 40,
        subtopics: [
          "Basic Blocks Identification & Control Flow Graphs (CFG)",
          "Local Optimizations (Common Subexpression Elimination, Copy Propagation)",
          "Dead Code Elimination & Constant Folding",
          "Loop Optimizations (Loop Invariant Code Motion, Strength Reduction, Unrolling)",
          "Data Flow Analysis (Reaching Definitions & Live Variables)"
        ]
      }
    ]
  },
  {
    id: "os",
    name: "Operating Systems",
    short: "OS",
    icon: "HardDrive",
    weightage: "8-10 Marks",
    color: "from-sky-500 to-blue-700",
    topics: [
      { 
        id: "os_sys_calls", 
        name: "System Calls, Fork & Process Lifecycle", 
        weight: "High", 
        pyqCount: 38,
        subtopics: [
          "User Mode vs Kernel Mode & Dual-Mode Operation",
          "System Calls Mechanism & Interrupt Vector",
          "Process Concept, Process States & State Transition Diagram",
          "Process Control Block (PCB) & Context Switching Overhead",
          "fork(), exec(), wait(), exit() System Calls & Process Trees"
        ]
      },
      { 
        id: "os_threads", 
        name: "Threads & Multi-Threading Models", 
        weight: "Medium", 
        pyqCount: 22,
        subtopics: [
          "Process vs Thread Comparison & Shared vs Private Resources",
          "User-Level Threads vs Kernel-Level Threads",
          "Multi-Threading Models: Many-to-One, One-to-One, Many-to-Many"
        ]
      },
      { 
        id: "os_cpu_sched", 
        name: "CPU Scheduling Algorithms", 
        weight: "High", 
        pyqCount: 54,
        subtopics: [
          "Preemptive vs Non-Preemptive Scheduling",
          "First-Come First-Served (FCFS) & Convoy Effect",
          "Shortest Job First (SJF) & Shortest Remaining Time First (SRTF)",
          "Round Robin (RR) Scheduling & Time Quantum Tradeoffs",
          "Priority Scheduling (Preemptive & Non-Preemptive) & Starvation / Aging",
          "Multi-Level Queue & Multi-Level Feedback Queue Scheduling",
          "Gantt Charts, Average Waiting Time & Turnaround Time Calculations"
        ]
      },
      { 
        id: "os_sync", 
        name: "Process Synchronization & Semaphores", 
        weight: "High", 
        pyqCount: 52,
        subtopics: [
          "Race Conditions & The Critical Section Problem",
          "Criteria for Valid Solution (Mutual Exclusion, Progress, Bounded Waiting)",
          "Software Solutions: Lock Variable, Strict Alternation (Turn Variable)",
          "Peterson's Solution for Two Processes",
          "Hardware Solutions: TestAndSet & Swap Instructions",
          "Counting & Binary Semaphores (Wait/P and Signal/V Primitives)",
          "Classical IPC Problems: Producer-Consumer, Readers-Writers, Dining Philosophers"
        ]
      },
      { 
        id: "os_deadlocks", 
        name: "Deadlocks: Prevention, Avoidance & Recovery", 
        weight: "High", 
        pyqCount: 46,
        subtopics: [
          "Four Necessary Conditions for Deadlock (Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait)",
          "Resource Allocation Graphs (RAG) & Cycle Detection",
          "Deadlock Prevention Techniques (Breaking the 4 Conditions)",
          "Deadlock Avoidance: Banker's Algorithm (Safety & Resource Request)",
          "Deadlock Detection & Recovery (Process Termination, Resource Preemption)"
        ]
      },
      { 
        id: "os_mem_paging", 
        name: "Memory Management & Paging", 
        weight: "High", 
        pyqCount: 58,
        subtopics: [
          "Contiguous Allocation: Fixed vs Dynamic Partitioning & Fragmentation",
          "Allocation Strategies: First Fit, Best Fit, Worst Fit",
          "Paging: Logical to Physical Address Translation, Page Size Calculation",
          "Page Table Structure, Base Register (PTBR) & Page Table Size",
          "Multi-Level Paging Architecture & Memory Overhead",
          "Inverted Page Tables & Hashed Page Tables",
          "Segmentation: Segment Table, Offset, Limit Checks"
        ]
      },
      { 
        id: "os_page_repl", 
        name: "Virtual Memory & Page Replacement", 
        weight: "High", 
        pyqCount: 50,
        subtopics: [
          "Demand Paging & Page Fault Handling Sequence",
          "FIFO Page Replacement & Belady's Anomaly",
          "Optimal Page Replacement (MIN / OPT Algorithm)",
          "Least Recently Used (LRU) Page Replacement",
          "Thrashing & Working Set Model"
        ]
      },
      { 
        id: "os_file_disk", 
        name: "File Systems & Disk Scheduling", 
        weight: "High", 
        pyqCount: 40,
        subtopics: [
          "File Allocation Methods: Contiguous, Linked & Indexed Allocation",
          "UNIX Inode Structure & Maximum File Size Calculations",
          "Disk Geometry: Tracks, Sectors, Cylinders, Rotational Latency, Seek Time",
          "Disk Scheduling: FCFS, SSTF, SCAN (Elevator), C-SCAN, LOOK, C-LOOK"
        ]
      }
    ]
  },
  {
    id: "dbms",
    name: "Databases (DBMS)",
    short: "DBMS",
    icon: "Database",
    weightage: "7-8 Marks",
    color: "from-orange-500 to-red-600",
    topics: [
      { 
        id: "db_er_model", 
        name: "ER Diagrams & Relational Mapping", 
        weight: "Medium", 
        pyqCount: 30,
        subtopics: [
          "Entity Types, Entity Sets & Attributes (Simple, Composite, Multi-valued, Derived)",
          "Relationship Sets, Degree & Cardinality Ratios (1:1, 1:N, M:N)",
          "Participation Constraints (Total vs Partial)",
          "Weak Entity Sets & Identifying Relationships",
          "ER-to-Relational Mapping Rules (Minimizing Tables)"
        ]
      },
      { 
        id: "db_rel_algebra", 
        name: "Relational Algebra & Tuple Calculus", 
        weight: "High", 
        pyqCount: 48,
        subtopics: [
          "Fundamental Operations: Select (sigma), Project (pi), Union, Set Difference, Cartesian Product, Rename (rho)",
          "Derived Operations: Set Intersection, Natural Join, Theta Join, Equi Join",
          "Division Operation (r / s) for 'For All' Queries",
          "Tuple Relational Calculus (TRC) & Domain Relational Calculus (DRC)",
          "Safe Expressions in Calculus"
        ]
      },
      { 
        id: "db_sql", 
        name: "SQL Queries, Aggregations & Joins", 
        weight: "High", 
        pyqCount: 52,
        subtopics: [
          "DDL, DML, DCL & TCL Commands",
          "WHERE vs HAVING Clause & GROUP BY Semantics",
          "Aggregate Functions (COUNT, SUM, AVG, MIN, MAX) with NULL handling",
          "Joins: INNER, LEFT OUTER, RIGHT OUTER, FULL OUTER & CROSS JOIN",
          "Nested Subqueries (IN, NOT IN, EXISTS, NOT EXISTS, ALL, ANY)",
          "Correlated Subqueries & Views"
        ]
      },
      { 
        id: "db_fd_norm", 
        name: "Functional Dependencies & Keys", 
        weight: "High", 
        pyqCount: 55,
        subtopics: [
          "Functional Dependency Definition & Armstrong's Axioms",
          "Attribute Closure Computation & Finding Candidate Keys / Super Keys",
          "Equivalence of FD Sets & Canonical / Minimal Cover Algorithm",
          "Prime Attributes vs Non-Prime Attributes"
        ]
      },
      { 
        id: "db_normal_forms", 
        name: "Normal Forms (1NF to BCNF) & Decompositions", 
        weight: "High", 
        pyqCount: 58,
        subtopics: [
          "First Normal Form (1NF) & Atomic Values",
          "Second Normal Form (2NF) & Partial Dependency Removal",
          "Third Normal Form (3NF) & Transitive Dependency Definition",
          "Boyce-Codd Normal Form (BCNF)",
          "Lossless / Non-Additive Join Decomposition Check",
          "Dependency Preserving Decomposition Check"
        ]
      },
      { 
        id: "db_transactions", 
        name: "Transactions, ACID & Serializability", 
        weight: "High", 
        pyqCount: 50,
        subtopics: [
          "Transaction States & State Diagram",
          "ACID Properties (Atomicity, Consistency, Isolation, Durability)",
          "Schedules: Serial vs Concurrent Schedules",
          "Conflict Serializability & Precedence / Serialization Graph",
          "View Serializability & Blind Writes",
          "Recoverable, Cascadeless & Strict Schedules"
        ]
      },
      { 
        id: "db_concurrency", 
        name: "Concurrency Control Protocols", 
        weight: "High", 
        pyqCount: 42,
        subtopics: [
          "Lock-Based Protocols: Shared (S) & Exclusive (X) Locks",
          "Two-Phase Locking (2PL): Growing & Shrinking Phases",
          "Strict 2PL & Rigorous 2PL (Preventing Cascading Aborts)",
          "Timestamp Ordering Protocol (Thomas Write Rule)",
          "Deadlock Handling in DBMS: Wait-Die vs Wound-Wait Schemes"
        ]
      },
      { 
        id: "db_indexing", 
        name: "File Organization, B-Trees & B+ Trees", 
        weight: "High", 
        pyqCount: 46,
        subtopics: [
          "Primary, Secondary, Clustered & Unclustered Indexes",
          "Sparse vs Dense Indexes & Multi-level Indexes",
          "B-Tree Structure: Order, Keys per Node, Search, Insert, Delete",
          "B+ Tree Architecture: Internal Nodes vs Leaf Nodes",
          "Calculating Maximum Order, Node Capacities & Heights of B/B+ Trees"
        ]
      }
    ]
  },
  {
    id: "cn",
    name: "Computer Networks",
    short: "Networks",
    icon: "Network",
    weightage: "8-9 Marks",
    color: "from-green-500 to-emerald-700",
    topics: [
      { 
        id: "cn_layers", 
        name: "Layering Concepts & Protocol Architectures", 
        weight: "Medium", 
        pyqCount: 25,
        subtopics: [
          "OSI 7-Layer Reference Model & Responsibilities",
          "TCP/IP 4-Layer Protocol Stack",
          "Encapsulation, Decapsulation & PDU Formats",
          "Transmission Delay, Propagation Delay, Queuing & Processing Delays"
        ]
      },
      { 
        id: "cn_framing_err", 
        name: "Data Link Layer: Framing & Error Control", 
        weight: "High", 
        pyqCount: 42,
        subtopics: [
          "Framing Methods: Character Count, Byte Stuffing, Bit Stuffing",
          "Parity Check (Single & Two-Dimensional)",
          "Checksum Calculation (Internet Checksum)",
          "Cyclic Redundancy Check (CRC) Generator Polynomial & Division",
          "Hamming Code & Error Detection / Correction Distance"
        ]
      },
      { 
        id: "cn_mac_sliding", 
        name: "Flow Control & Sliding Window Protocols", 
        weight: "High", 
        pyqCount: 52,
        subtopics: [
          "Stop-and-Wait ARQ & Efficiency Formula (eta = 1 / (1 + 2a))",
          "Go-Back-N ARQ: Sender/Receiver Window Sizes & Sequence Numbers",
          "Selective Repeat ARQ: Window Sizes & Sequence Number Bit Requirement",
          "Piggybacking & Maximum Throughput Calculations"
        ]
      },
      { 
        id: "cn_mac_access", 
        name: "Medium Access Control (MAC)", 
        weight: "High", 
        pyqCount: 46,
        subtopics: [
          "Pure ALOHA vs Slotted ALOHA (Vulnerable Time & Maximum Throughput)",
          "CSMA Schemes: 1-Persistent, Non-Persistent, p-Persistent",
          "CSMA/CD: Collision Detection, Minimum Frame Size Formula (L >= 2 * Tp * B)",
          "Binary Exponential Backoff Algorithm",
          "Standard Ethernet (10 Mbps), Fast Ethernet, Gigabit Ethernet"
        ]
      },
      { 
        id: "cn_net_ip_cidr", 
        name: "IPv4 Addressing, Subnetting & CIDR", 
        weight: "High", 
        pyqCount: 60,
        subtopics: [
          "Classful Addressing (Classes A, B, C, D, E & Ranges)",
          "Subnetting: Subnet Mask, Subnet ID, Directed Broadcast Address",
          "Classless Inter-Domain Routing (CIDR) & Slash Notation",
          "Longest Prefix Matching in Routing Tables",
          "IPv4 Header Format & Fields (TTL, IHL, Total Length, Protocol)",
          "Fragmentation: Identification, Flags (DF, MF), Fragment Offset",
          "Network Address Translation (NAT) & Private IP Ranges"
        ]
      },
      { 
        id: "cn_routing", 
        name: "Routing Algorithms", 
        weight: "High", 
        pyqCount: 40,
        subtopics: [
          "Intra-Domain vs Inter-Domain Routing (IGP vs EGP)",
          "Distance Vector Routing (Bellman-Ford) & Count-to-Infinity Problem",
          "Solutions to Count-to-Infinity: Split Horizon & Poison Reverse",
          "Link State Routing (Dijkstra) & OSPF Protocol",
          "Path Vector Routing & BGP Protocol Overview"
        ]
      },
      { 
        id: "cn_transport", 
        name: "Transport Layer (TCP & UDP)", 
        weight: "High", 
        pyqCount: 54,
        subtopics: [
          "User Datagram Protocol (UDP) Header & Unreliable Delivery",
          "TCP Header Format (Flags: SYN, ACK, FIN, RST, PSH, URG)",
          "TCP 3-Way Handshake Connection Establishment & Teardown",
          "TCP Flow Control: Advertised Window & Silly Window Syndrome",
          "TCP Congestion Control: Slow Start, Congestion Avoidance, Fast Retransmit, Fast Recovery",
          "TCP Throughput Calculation (MSS, RTT, Packet Loss)"
        ]
      },
      { 
        id: "cn_app_layer", 
        name: "Application Layer Protocols", 
        weight: "High", 
        pyqCount: 42,
        subtopics: [
          "Domain Name System (DNS): Iterative vs Recursive Queries & Resource Records",
          "Hypertext Transfer Protocol (HTTP): Non-Persistent vs Persistent, Status Codes",
          "Email Architecture: SMTP, POP3, IMAP4",
          "File Transfer Protocol (FTP): Control vs Data Connection",
          "Dynamic Host Configuration Protocol (DHCP): DORA Process"
        ]
      }
    ]
  },
  {
    id: "ga",
    name: "General Aptitude",
    short: "Aptitude",
    icon: "Target",
    weightage: "15 Marks",
    color: "from-rose-500 to-amber-600",
    topics: [
      { 
        id: "ga_quant_num", 
        name: "Quantitative: Numbers, Ratio & Commercial Math", 
        weight: "High", 
        pyqCount: 55,
        subtopics: [
          "Number Systems, Divisibility Rules, LCM & HCF",
          "Percentages, Profit and Loss, Discount",
          "Ratio, Proportions & Mixtures / Alligations",
          "Time, Work, Pipes & Cisterns",
          "Speed, Time, Distance & Relative Speed of Trains/Boats"
        ]
      },
      { 
        id: "ga_quant_algebra", 
        name: "Quantitative: Algebra, Series & Geometry", 
        weight: "High", 
        pyqCount: 44,
        subtopics: [
          "Linear Equations & Quadratic Equations",
          "Arithmetic Progression (AP) & Geometric Progression (GP)",
          "Logarithms & Powers / Indices",
          "Geometry: Triangles, Circles, Polygons",
          "Mensuration: Area, Volume & Perimeter of 2D/3D Solids"
        ]
      },
      { 
        id: "ga_analytical", 
        name: "Analytical & Logical Reasoning", 
        weight: "High", 
        pyqCount: 48,
        subtopics: [
          "Syllogisms & Venn Diagrams Deductions",
          "Blood Relations & Family Tree Analysis",
          "Seating Arrangements (Linear & Circular)",
          "Coding, Decoding & Series Completion",
          "Direction Sense & Data Sufficiency"
        ]
      },
      { 
        id: "ga_spatial", 
        name: "Spatial Aptitude", 
        weight: "High", 
        pyqCount: 35,
        subtopics: [
          "Transformation of Shapes: Translation, Rotation, Scaling",
          "Paper Folding, Cutting & Unfolding Patterns",
          "Mirror Images & Water Images",
          "2D to 3D Assembly & Grouping of Identical Figures"
        ]
      },
      { 
        id: "ga_verbal", 
        name: "Verbal Aptitude & English Grammar", 
        weight: "High", 
        pyqCount: 50,
        subtopics: [
          "English Grammar: Tenses, Subject-Verb Agreement, Prepositions, Articles",
          "Vocabulary: Synonyms, Antonyms, Analogies & Idioms",
          "Sentence Completion & Spotting Errors",
          "Reading Comprehension & Critical Reasoning"
        ]
      }
    ]
  }
];

// Helper to calculate total topics across the entire syllabus
export function getTotalTopicsCount() {
  return GATE_CSE_SYLLABUS.reduce((acc, subj) => acc + subj.topics.length, 0);
}

// Helper to calculate total subtopics across the entire syllabus
export function getTotalSubtopicsCount() {
  return GATE_CSE_SYLLABUS.reduce((acc, subj) => {
    return acc + subj.topics.reduce((tAcc, t) => tAcc + (t.subtopics ? t.subtopics.length : 1), 0);
  }, 0);
}

// ExamGoal helper for linking to topic / subject
export function getExamGoalSubjectUrl(subjectShortName) {
  return `https://room.examgoal.com/`;
}
