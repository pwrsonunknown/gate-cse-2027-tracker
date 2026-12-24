// topicKeywordMap.js
// Comprehensive keyword/abbreviation → GATE CSE Subject/Topic/Subtopic lookup map
// Used for instant auto-detection when user types in the session goal input
// Each entry is an array to support multi-subject conflicts (e.g. FIFO in OS, DS, COA)

export const TOPIC_KEYWORD_MAP = {

  // =====================================================
  // OPERATING SYSTEMS — CPU Scheduling
  // =====================================================
  'fcfs':                       [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_cpu_sched', topicName:'CPU Scheduling Algorithms', subtopic:'First-Come First-Served (FCFS) & Convoy Effect' }],
  'first come first serve':     [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_cpu_sched', topicName:'CPU Scheduling Algorithms', subtopic:'First-Come First-Served (FCFS) & Convoy Effect' }],
  'first come first served':    [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_cpu_sched', topicName:'CPU Scheduling Algorithms', subtopic:'First-Come First-Served (FCFS) & Convoy Effect' }],
  'convoy effect':              [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_cpu_sched', topicName:'CPU Scheduling Algorithms', subtopic:'First-Come First-Served (FCFS) & Convoy Effect' }],
  'sjf':                        [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_cpu_sched', topicName:'CPU Scheduling Algorithms', subtopic:'Shortest Job First (SJF) & Shortest Remaining Time First (SRTF)' }],
  'shortest job first':         [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_cpu_sched', topicName:'CPU Scheduling Algorithms', subtopic:'Shortest Job First (SJF) & Shortest Remaining Time First (SRTF)' }],
  'srtf':                       [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_cpu_sched', topicName:'CPU Scheduling Algorithms', subtopic:'Shortest Job First (SJF) & Shortest Remaining Time First (SRTF)' }],
  'shortest remaining time':    [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_cpu_sched', topicName:'CPU Scheduling Algorithms', subtopic:'Shortest Job First (SJF) & Shortest Remaining Time First (SRTF)' }],
  'round robin':                [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_cpu_sched', topicName:'CPU Scheduling Algorithms', subtopic:'Round Robin (RR) Scheduling & Time Quantum Tradeoffs' }],
  'rr scheduling':              [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_cpu_sched', topicName:'CPU Scheduling Algorithms', subtopic:'Round Robin (RR) Scheduling & Time Quantum Tradeoffs' }],
  'time quantum':               [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_cpu_sched', topicName:'CPU Scheduling Algorithms', subtopic:'Round Robin (RR) Scheduling & Time Quantum Tradeoffs' }],
  'priority scheduling':        [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_cpu_sched', topicName:'CPU Scheduling Algorithms', subtopic:'Priority Scheduling (Preemptive & Non-Preemptive) & Starvation / Aging' }],
  'aging':                      [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_cpu_sched', topicName:'CPU Scheduling Algorithms', subtopic:'Priority Scheduling (Preemptive & Non-Preemptive) & Starvation / Aging' }],
  'starvation':                 [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_cpu_sched', topicName:'CPU Scheduling Algorithms', subtopic:'Priority Scheduling (Preemptive & Non-Preemptive) & Starvation / Aging' }],
  'mlq':                        [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_cpu_sched', topicName:'CPU Scheduling Algorithms', subtopic:'Multi-Level Queue & Multi-Level Feedback Queue Scheduling' }],
  'mlfq':                       [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_cpu_sched', topicName:'CPU Scheduling Algorithms', subtopic:'Multi-Level Queue & Multi-Level Feedback Queue Scheduling' }],
  'multi level queue':          [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_cpu_sched', topicName:'CPU Scheduling Algorithms', subtopic:'Multi-Level Queue & Multi-Level Feedback Queue Scheduling' }],
  'multilevel feedback queue':  [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_cpu_sched', topicName:'CPU Scheduling Algorithms', subtopic:'Multi-Level Queue & Multi-Level Feedback Queue Scheduling' }],
  'gantt chart':                [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_cpu_sched', topicName:'CPU Scheduling Algorithms', subtopic:'Gantt Charts, Average Waiting Time & Turnaround Time Calculations' }],
  'waiting time':               [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_cpu_sched', topicName:'CPU Scheduling Algorithms', subtopic:'Gantt Charts, Average Waiting Time & Turnaround Time Calculations' }],
  'turnaround time':            [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_cpu_sched', topicName:'CPU Scheduling Algorithms', subtopic:'Gantt Charts, Average Waiting Time & Turnaround Time Calculations' }],
  'cpu scheduling':             [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_cpu_sched', topicName:'CPU Scheduling Algorithms', subtopic:'Preemptive vs Non-Preemptive Scheduling' }],

  // =====================================================
  // OPERATING SYSTEMS — Synchronization
  // =====================================================
  'semaphore':                  [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_sync', topicName:'Process Synchronization & Semaphores', subtopic:'Counting & Binary Semaphores (Wait/P and Signal/V Primitives)' }],
  'semaphores':                 [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_sync', topicName:'Process Synchronization & Semaphores', subtopic:'Counting & Binary Semaphores (Wait/P and Signal/V Primitives)' }],
  'mutex':                      [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_sync', topicName:'Process Synchronization & Semaphores', subtopic:'Counting & Binary Semaphores (Wait/P and Signal/V Primitives)' }],
  'critical section':           [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_sync', topicName:'Process Synchronization & Semaphores', subtopic:'Race Conditions & The Critical Section Problem' }],
  'race condition':             [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_sync', topicName:'Process Synchronization & Semaphores', subtopic:'Race Conditions & The Critical Section Problem' }],
  'petersons solution':         [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_sync', topicName:'Process Synchronization & Semaphores', subtopic:"Peterson's Solution for Two Processes" }],
  "peterson's solution":        [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_sync', topicName:'Process Synchronization & Semaphores', subtopic:"Peterson's Solution for Two Processes" }],
  'testandset':                 [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_sync', topicName:'Process Synchronization & Semaphores', subtopic:'Hardware Solutions: TestAndSet & Swap Instructions' }],
  'test and set':               [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_sync', topicName:'Process Synchronization & Semaphores', subtopic:'Hardware Solutions: TestAndSet & Swap Instructions' }],
  'producer consumer':          [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_sync', topicName:'Process Synchronization & Semaphores', subtopic:'Classical IPC Problems: Producer-Consumer, Readers-Writers, Dining Philosophers' }],
  'readers writers':            [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_sync', topicName:'Process Synchronization & Semaphores', subtopic:'Classical IPC Problems: Producer-Consumer, Readers-Writers, Dining Philosophers' }],
  'dining philosophers':        [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_sync', topicName:'Process Synchronization & Semaphores', subtopic:'Classical IPC Problems: Producer-Consumer, Readers-Writers, Dining Philosophers' }],
  'monitors':                   [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_sync', topicName:'Process Synchronization & Semaphores', subtopic:'Counting & Binary Semaphores (Wait/P and Signal/V Primitives)' }],
  'mutual exclusion':           [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_sync', topicName:'Process Synchronization & Semaphores', subtopic:'Criteria for Valid Solution (Mutual Exclusion, Progress, Bounded Waiting)' }],
  'bounded waiting':            [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_sync', topicName:'Process Synchronization & Semaphores', subtopic:'Criteria for Valid Solution (Mutual Exclusion, Progress, Bounded Waiting)' }],

  // =====================================================
  // OPERATING SYSTEMS — Deadlocks
  // =====================================================
  'deadlock':                   [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_deadlocks', topicName:'Deadlocks: Prevention, Avoidance & Recovery', subtopic:'Four Necessary Conditions for Deadlock' }],
  'deadlocks':                  [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_deadlocks', topicName:'Deadlocks: Prevention, Avoidance & Recovery', subtopic:'Four Necessary Conditions for Deadlock' }],
  'bankers algorithm':          [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_deadlocks', topicName:'Deadlocks: Prevention, Avoidance & Recovery', subtopic:"Deadlock Avoidance: Banker's Algorithm (Safety & Resource Request)" }],
  "banker's algorithm":         [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_deadlocks', topicName:'Deadlocks: Prevention, Avoidance & Recovery', subtopic:"Deadlock Avoidance: Banker's Algorithm (Safety & Resource Request)" }],
  'safe state':                 [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_deadlocks', topicName:'Deadlocks: Prevention, Avoidance & Recovery', subtopic:"Deadlock Avoidance: Banker's Algorithm (Safety & Resource Request)" }],
  'resource allocation graph':  [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_deadlocks', topicName:'Deadlocks: Prevention, Avoidance & Recovery', subtopic:'Resource Allocation Graphs (RAG) & Cycle Detection' }],
  'rag':                        [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_deadlocks', topicName:'Deadlocks: Prevention, Avoidance & Recovery', subtopic:'Resource Allocation Graphs (RAG) & Cycle Detection' }],

  // =====================================================
  // OPERATING SYSTEMS — Memory Management & Paging
  // =====================================================
  'paging':                     [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_mem_paging', topicName:'Memory Management & Paging', subtopic:'Paging: Logical to Physical Address Translation, Page Size Calculation' }],
  'page table':                 [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_mem_paging', topicName:'Memory Management & Paging', subtopic:'Page Table Structure, Base Register (PTBR) & Page Table Size' }],
  'segmentation':               [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_mem_paging', topicName:'Memory Management & Paging', subtopic:'Segmentation: Segment Table, Offset, Limit Checks' }],
  'first fit':                  [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_mem_paging', topicName:'Memory Management & Paging', subtopic:'Allocation Strategies: First Fit, Best Fit, Worst Fit' }],
  'best fit':                   [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_mem_paging', topicName:'Memory Management & Paging', subtopic:'Allocation Strategies: First Fit, Best Fit, Worst Fit' }],
  'worst fit':                  [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_mem_paging', topicName:'Memory Management & Paging', subtopic:'Allocation Strategies: First Fit, Best Fit, Worst Fit' }],
  'fragmentation':              [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_mem_paging', topicName:'Memory Management & Paging', subtopic:'Contiguous Allocation: Fixed vs Dynamic Partitioning & Fragmentation' }],
  'internal fragmentation':     [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_mem_paging', topicName:'Memory Management & Paging', subtopic:'Contiguous Allocation: Fixed vs Dynamic Partitioning & Fragmentation' }],
  'external fragmentation':     [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_mem_paging', topicName:'Memory Management & Paging', subtopic:'Contiguous Allocation: Fixed vs Dynamic Partitioning & Fragmentation' }],
  'inverted page table':        [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_mem_paging', topicName:'Memory Management & Paging', subtopic:'Inverted Page Tables & Hashed Page Tables' }],
  'multi level paging':         [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_mem_paging', topicName:'Memory Management & Paging', subtopic:'Multi-Level Paging Architecture & Memory Overhead' }],
  'multilevel paging':          [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_mem_paging', topicName:'Memory Management & Paging', subtopic:'Multi-Level Paging Architecture & Memory Overhead' }],

  // =====================================================
  // OPERATING SYSTEMS — Page Replacement (conflicts with COA cache)
  // =====================================================
  'lru':                        [
    { subjectId:'os',  subjectName:'Operating Systems',                        topicId:'os_page_repl',  topicName:'Virtual Memory & Page Replacement',    subtopic:'Least Recently Used (LRU) Page Replacement' },
    { subjectId:'coa', subjectName:'Computer Organization and Architecture',   topicId:'coa_cache',     topicName:'Memory Hierarchy & Cache Memory',       subtopic:'Cache Replacement Algorithms (LRU, FIFO, Random)' }
  ],
  'least recently used':        [
    { subjectId:'os',  subjectName:'Operating Systems',                        topicId:'os_page_repl',  topicName:'Virtual Memory & Page Replacement',    subtopic:'Least Recently Used (LRU) Page Replacement' },
    { subjectId:'coa', subjectName:'Computer Organization and Architecture',   topicId:'coa_cache',     topicName:'Memory Hierarchy & Cache Memory',       subtopic:'Cache Replacement Algorithms (LRU, FIFO, Random)' }
  ],
  'optimal page replacement':   [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_page_repl', topicName:'Virtual Memory & Page Replacement', subtopic:'Optimal Page Replacement (MIN / OPT Algorithm)' }],
  'opt':                        [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_page_repl', topicName:'Virtual Memory & Page Replacement', subtopic:'Optimal Page Replacement (MIN / OPT Algorithm)' }],
  'belady':                     [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_page_repl', topicName:'Virtual Memory & Page Replacement', subtopic:"FIFO Page Replacement & Belady's Anomaly" }],
  "belady's anomaly":           [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_page_repl', topicName:'Virtual Memory & Page Replacement', subtopic:"FIFO Page Replacement & Belady's Anomaly" }],
  'demand paging':              [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_page_repl', topicName:'Virtual Memory & Page Replacement', subtopic:'Demand Paging & Page Fault Handling Sequence' }],
  'page fault':                 [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_page_repl', topicName:'Virtual Memory & Page Replacement', subtopic:'Demand Paging & Page Fault Handling Sequence' }],
  'thrashing':                  [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_page_repl', topicName:'Virtual Memory & Page Replacement', subtopic:'Thrashing & Working Set Model' }],
  'working set':                [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_page_repl', topicName:'Virtual Memory & Page Replacement', subtopic:'Thrashing & Working Set Model' }],

  // FIFO — multi-subject conflict
  'fifo':                       [
    { subjectId:'os',  subjectName:'Operating Systems',                        topicId:'os_page_repl',   topicName:'Virtual Memory & Page Replacement',  subtopic:"FIFO Page Replacement & Belady's Anomaly" },
    { subjectId:'coa', subjectName:'Computer Organization and Architecture',   topicId:'coa_cache',      topicName:'Memory Hierarchy & Cache Memory',    subtopic:'Cache Replacement Algorithms (LRU, FIFO, Random)' },
    { subjectId:'ds',  subjectName:'Programming and Data Structures',          topicId:'ds_stacks_queues',topicName:'Stacks, Queues & Expression Evaluation', subtopic:'Queue Operations (Enqueue, Dequeue) & Circular Queue' }
  ],

  // =====================================================
  // OPERATING SYSTEMS — Disk Scheduling
  // =====================================================
  'disk scheduling':            [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_file_disk', topicName:'File Systems & Disk Scheduling', subtopic:'Disk Scheduling: FCFS, SSTF, SCAN (Elevator), C-SCAN, LOOK, C-LOOK' }],
  'sstf':                       [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_file_disk', topicName:'File Systems & Disk Scheduling', subtopic:'Disk Scheduling: FCFS, SSTF, SCAN (Elevator), C-SCAN, LOOK, C-LOOK' }],
  'shortest seek time':         [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_file_disk', topicName:'File Systems & Disk Scheduling', subtopic:'Disk Scheduling: FCFS, SSTF, SCAN (Elevator), C-SCAN, LOOK, C-LOOK' }],
  'scan algorithm':             [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_file_disk', topicName:'File Systems & Disk Scheduling', subtopic:'Disk Scheduling: FCFS, SSTF, SCAN (Elevator), C-SCAN, LOOK, C-LOOK' }],
  'elevator algorithm':         [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_file_disk', topicName:'File Systems & Disk Scheduling', subtopic:'Disk Scheduling: FCFS, SSTF, SCAN (Elevator), C-SCAN, LOOK, C-LOOK' }],
  'cscan':                      [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_file_disk', topicName:'File Systems & Disk Scheduling', subtopic:'Disk Scheduling: FCFS, SSTF, SCAN (Elevator), C-SCAN, LOOK, C-LOOK' }],
  'inode':                      [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_file_disk', topicName:'File Systems & Disk Scheduling', subtopic:'UNIX Inode Structure & Maximum File Size Calculations' }],
  'seek time':                  [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_file_disk', topicName:'File Systems & Disk Scheduling', subtopic:'Disk Geometry: Tracks, Sectors, Cylinders, Rotational Latency, Seek Time' }],
  'rotational latency':         [{ subjectId:'os', subjectName:'Operating Systems', topicId:'os_file_disk', topicName:'File Systems & Disk Scheduling', subtopic:'Disk Geometry: Tracks, Sectors, Cylinders, Rotational Latency, Seek Time' }],

  // =====================================================
  // COA — Cache
  // =====================================================
  'cache':                      [{ subjectId:'coa', subjectName:'Computer Organization and Architecture', topicId:'coa_cache', topicName:'Memory Hierarchy & Cache Memory', subtopic:'Memory Hierarchy (Speed, Cost, Size Tradeoffs)' }],
  'direct mapping':             [{ subjectId:'coa', subjectName:'Computer Organization and Architecture', topicId:'coa_cache', topicName:'Memory Hierarchy & Cache Memory', subtopic:'Direct Mapping: Tag, Line, Word Offset Formulas' }],
  'set associative':            [{ subjectId:'coa', subjectName:'Computer Organization and Architecture', topicId:'coa_cache', topicName:'Memory Hierarchy & Cache Memory', subtopic:'K-Way Set Associative Mapping: Tag, Set, Word Offset' }],
  'fully associative':          [{ subjectId:'coa', subjectName:'Computer Organization and Architecture', topicId:'coa_cache', topicName:'Memory Hierarchy & Cache Memory', subtopic:'Fully Associative Mapping: Tag & Word Offset' }],
  'write through':              [{ subjectId:'coa', subjectName:'Computer Organization and Architecture', topicId:'coa_cache', topicName:'Memory Hierarchy & Cache Memory', subtopic:'Cache Write Policies (Write-Through vs Write-Back, Write-Allocate)' }],
  'write back':                 [{ subjectId:'coa', subjectName:'Computer Organization and Architecture', topicId:'coa_cache', topicName:'Memory Hierarchy & Cache Memory', subtopic:'Cache Write Policies (Write-Through vs Write-Back, Write-Allocate)' }],
  'amat':                       [{ subjectId:'coa', subjectName:'Computer Organization and Architecture', topicId:'coa_cache', topicName:'Memory Hierarchy & Cache Memory', subtopic:'Average Memory Access Time (AMAT) Calculation (L1, L2, Main Memory)' }],
  'average memory access time': [{ subjectId:'coa', subjectName:'Computer Organization and Architecture', topicId:'coa_cache', topicName:'Memory Hierarchy & Cache Memory', subtopic:'Average Memory Access Time (AMAT) Calculation (L1, L2, Main Memory)' }],

  // =====================================================
  // COA — Pipelining
  // =====================================================
  'pipelining':                 [{ subjectId:'coa', subjectName:'Computer Organization and Architecture', topicId:'coa_pipeline', topicName:'Instruction Pipelining & Pipeline Hazards', subtopic:'Linear Pipelining: Stages, Clock Cycle Time & Throughput' }],
  'pipeline hazard':            [{ subjectId:'coa', subjectName:'Computer Organization and Architecture', topicId:'coa_pipeline', topicName:'Instruction Pipelining & Pipeline Hazards', subtopic:'Data Hazards (RAW, WAR, WAW) & Operand Forwarding' }],
  'data hazard':                [{ subjectId:'coa', subjectName:'Computer Organization and Architecture', topicId:'coa_pipeline', topicName:'Instruction Pipelining & Pipeline Hazards', subtopic:'Data Hazards (RAW, WAR, WAW) & Operand Forwarding' }],
  'raw':                        [{ subjectId:'coa', subjectName:'Computer Organization and Architecture', topicId:'coa_pipeline', topicName:'Instruction Pipelining & Pipeline Hazards', subtopic:'Data Hazards (RAW, WAR, WAW) & Operand Forwarding' }],
  'war':                        [{ subjectId:'coa', subjectName:'Computer Organization and Architecture', topicId:'coa_pipeline', topicName:'Instruction Pipelining & Pipeline Hazards', subtopic:'Data Hazards (RAW, WAR, WAW) & Operand Forwarding' }],
  'waw':                        [{ subjectId:'coa', subjectName:'Computer Organization and Architecture', topicId:'coa_pipeline', topicName:'Instruction Pipelining & Pipeline Hazards', subtopic:'Data Hazards (RAW, WAR, WAW) & Operand Forwarding' }],
  'operand forwarding':         [{ subjectId:'coa', subjectName:'Computer Organization and Architecture', topicId:'coa_pipeline', topicName:'Instruction Pipelining & Pipeline Hazards', subtopic:'Data Hazards (RAW, WAR, WAW) & Operand Forwarding' }],
  'branch prediction':          [{ subjectId:'coa', subjectName:'Computer Organization and Architecture', topicId:'coa_pipeline', topicName:'Instruction Pipelining & Pipeline Hazards', subtopic:'Control Hazards (Branches), Branch Prediction & Delay Slots' }],
  'speedup':                    [{ subjectId:'coa', subjectName:'Computer Organization and Architecture', topicId:'coa_pipeline', topicName:'Instruction Pipelining & Pipeline Hazards', subtopic:'Speedup, Efficiency & Pipeline Stalls Calculation' }],

  // =====================================================
  // COA — Virtual Memory / TLB
  // =====================================================
  'tlb':                        [{ subjectId:'coa', subjectName:'Computer Organization and Architecture', topicId:'coa_vm', topicName:'Virtual Memory, Page Tables & TLB', subtopic:'Translation Lookaside Buffer (TLB) Hit/Miss Ratio' }],
  'translation lookaside buffer': [{ subjectId:'coa', subjectName:'Computer Organization and Architecture', topicId:'coa_vm', topicName:'Virtual Memory, Page Tables & TLB', subtopic:'Translation Lookaside Buffer (TLB) Hit/Miss Ratio' }],
  'emat':                       [{ subjectId:'coa', subjectName:'Computer Organization and Architecture', topicId:'coa_vm', topicName:'Virtual Memory, Page Tables & TLB', subtopic:'Effective Memory Access Time (EMAT) with TLB & Page Faults' }],
  'booths algorithm':           [{ subjectId:'coa', subjectName:'Computer Organization and Architecture', topicId:'coa_alu_data', topicName:'ALU, Data Path & Control Unit Design', subtopic:"Booth's Multiplication Algorithm & Restoring/Non-Restoring Division" }],
  "booth's algorithm":          [{ subjectId:'coa', subjectName:'Computer Organization and Architecture', topicId:'coa_alu_data', topicName:'ALU, Data Path & Control Unit Design', subtopic:"Booth's Multiplication Algorithm & Restoring/Non-Restoring Division" }],
  'risc cisc':                  [{ subjectId:'coa', subjectName:'Computer Organization and Architecture', topicId:'coa_instr_addr', topicName:'Machine Instructions & Addressing Modes', subtopic:'RISC vs CISC Architecture Differences' }],
  'addressing modes':           [{ subjectId:'coa', subjectName:'Computer Organization and Architecture', topicId:'coa_instr_addr', topicName:'Machine Instructions & Addressing Modes', subtopic:'Addressing Modes: Immediate, Direct, Indirect, Register, Reg Indirect' }],
  'dma':                        [{ subjectId:'coa', subjectName:'Computer Organization and Architecture', topicId:'coa_io', topicName:'I/O Interface, Interrupts & DMA', subtopic:'Direct Memory Access (DMA): Controller Architecture' }],

  // =====================================================
  // ALGORITHMS — Sorting
  // =====================================================
  'bubble sort':                [{ subjectId:'algo', subjectName:'Algorithms', topicId:'algo_search_sort', topicName:'Searching, Sorting & Lower Bounds', subtopic:'Bubble Sort, Selection Sort & Insertion Sort Analysis' }],
  'selection sort':             [{ subjectId:'algo', subjectName:'Algorithms', topicId:'algo_search_sort', topicName:'Searching, Sorting & Lower Bounds', subtopic:'Bubble Sort, Selection Sort & Insertion Sort Analysis' }],
  'insertion sort':             [{ subjectId:'algo', subjectName:'Algorithms', topicId:'algo_search_sort', topicName:'Searching, Sorting & Lower Bounds', subtopic:'Bubble Sort, Selection Sort & Insertion Sort Analysis' }],
  'merge sort':                 [{ subjectId:'algo', subjectName:'Algorithms', topicId:'algo_search_sort', topicName:'Searching, Sorting & Lower Bounds', subtopic:'Merge Sort & Inversion Count Problem' }],
  'quick sort':                 [{ subjectId:'algo', subjectName:'Algorithms', topicId:'algo_search_sort', topicName:'Searching, Sorting & Lower Bounds', subtopic:'Quick Sort (Partitioning, Best/Worst Case, Randomized)' }],
  'quicksort':                  [{ subjectId:'algo', subjectName:'Algorithms', topicId:'algo_search_sort', topicName:'Searching, Sorting & Lower Bounds', subtopic:'Quick Sort (Partitioning, Best/Worst Case, Randomized)' }],
  'heap sort':                  [{ subjectId:'algo', subjectName:'Algorithms', topicId:'algo_search_sort', topicName:'Searching, Sorting & Lower Bounds', subtopic:'Heap Sort Algorithm & Complexity Analysis' }],
  'counting sort':              [{ subjectId:'algo', subjectName:'Algorithms', topicId:'algo_search_sort', topicName:'Searching, Sorting & Lower Bounds', subtopic:'Non-Comparison Sorting: Counting Sort, Radix Sort, Bucket Sort' }],
  'radix sort':                 [{ subjectId:'algo', subjectName:'Algorithms', topicId:'algo_search_sort', topicName:'Searching, Sorting & Lower Bounds', subtopic:'Non-Comparison Sorting: Counting Sort, Radix Sort, Bucket Sort' }],
  'binary search':              [{ subjectId:'algo', subjectName:'Algorithms', topicId:'algo_search_sort', topicName:'Searching, Sorting & Lower Bounds', subtopic:'Linear Search & Binary Search (Exact, Lower Bound, Upper Bound)' }],

  // =====================================================
  // ALGORITHMS — Graph
  // =====================================================
  'bfs':                        [
    { subjectId:'algo', subjectName:'Algorithms',                    topicId:'algo_graph_traversal', topicName:'Graph Traversals (BFS, DFS) & Applications', subtopic:'Breadth-First Search (BFS) & Shortest Path in Unweighted Graph' },
    { subjectId:'dm',   subjectName:'Discrete Mathematics',          topicId:'dm_graph_basics',      topicName:'Graph Connectivity, Traversals & Trees',     subtopic:'Connected Components, Cut Vertices & Cut Edges (Bridges)' }
  ],
  'dfs':                        [
    { subjectId:'algo', subjectName:'Algorithms',                    topicId:'algo_graph_traversal', topicName:'Graph Traversals (BFS, DFS) & Applications', subtopic:'Depth-First Search (DFS) & Edge Classification' },
    { subjectId:'dm',   subjectName:'Discrete Mathematics',          topicId:'dm_graph_basics',      topicName:'Graph Connectivity, Traversals & Trees',     subtopic:'Connected Components, Cut Vertices & Cut Edges (Bridges)' }
  ],
  'breadth first search':       [{ subjectId:'algo', subjectName:'Algorithms', topicId:'algo_graph_traversal', topicName:'Graph Traversals (BFS, DFS) & Applications', subtopic:'Breadth-First Search (BFS) & Shortest Path in Unweighted Graph' }],
  'depth first search':         [{ subjectId:'algo', subjectName:'Algorithms', topicId:'algo_graph_traversal', topicName:'Graph Traversals (BFS, DFS) & Applications', subtopic:'Depth-First Search (DFS) & Edge Classification (Tree, Back, Forward, Cross)' }],
  'topological sort':           [{ subjectId:'algo', subjectName:'Algorithms', topicId:'algo_graph_traversal', topicName:'Graph Traversals (BFS, DFS) & Applications', subtopic:"Topological Sorting (Kahn's Algorithm & DFS Post-Order)" }],
  'topological sorting':        [{ subjectId:'algo', subjectName:'Algorithms', topicId:'algo_graph_traversal', topicName:'Graph Traversals (BFS, DFS) & Applications', subtopic:"Topological Sorting (Kahn's Algorithm & DFS Post-Order)" }],
  'scc':                        [{ subjectId:'algo', subjectName:'Algorithms', topicId:'algo_graph_traversal', topicName:'Graph Traversals (BFS, DFS) & Applications', subtopic:"Strongly Connected Components (Kosaraju's & Tarjan's Algorithms)" }],
  'strongly connected components': [{ subjectId:'algo', subjectName:'Algorithms', topicId:'algo_graph_traversal', topicName:'Graph Traversals (BFS, DFS) & Applications', subtopic:"Strongly Connected Components (Kosaraju's & Tarjan's Algorithms)" }],
  'kosaraju':                   [{ subjectId:'algo', subjectName:'Algorithms', topicId:'algo_graph_traversal', topicName:'Graph Traversals (BFS, DFS) & Applications', subtopic:"Strongly Connected Components (Kosaraju's & Tarjan's Algorithms)" }],
  'kruskal':                    [{ subjectId:'algo', subjectName:'Algorithms', topicId:'algo_graph_mst_sp', topicName:'Minimum Spanning Trees & Shortest Paths', subtopic:"Kruskal's Algorithm & Disjoint Set Union (DSU with Path Compression)" }],
  "kruskal's":                  [{ subjectId:'algo', subjectName:'Algorithms', topicId:'algo_graph_mst_sp', topicName:'Minimum Spanning Trees & Shortest Paths', subtopic:"Kruskal's Algorithm & Disjoint Set Union (DSU with Path Compression)" }],
  'prim':                       [{ subjectId:'algo', subjectName:'Algorithms', topicId:'algo_graph_mst_sp', topicName:'Minimum Spanning Trees & Shortest Paths', subtopic:"Prim's Algorithm using Binary Heap / Priority Queue" }],
  "prim's":                     [{ subjectId:'algo', subjectName:'Algorithms', topicId:'algo_graph_mst_sp', topicName:'Minimum Spanning Trees & Shortest Paths', subtopic:"Prim's Algorithm using Binary Heap / Priority Queue" }],
  'mst':                        [{ subjectId:'algo', subjectName:'Algorithms', topicId:'algo_graph_mst_sp', topicName:'Minimum Spanning Trees & Shortest Paths', subtopic:"Kruskal's Algorithm & Disjoint Set Union (DSU with Path Compression)" }],
  'minimum spanning tree':      [{ subjectId:'algo', subjectName:'Algorithms', topicId:'algo_graph_mst_sp', topicName:'Minimum Spanning Trees & Shortest Paths', subtopic:"Kruskal's Algorithm & Disjoint Set Union (DSU with Path Compression)" }],
  'dijkstra':                   [{ subjectId:'algo', subjectName:'Algorithms', topicId:'algo_graph_mst_sp', topicName:'Minimum Spanning Trees & Shortest Paths', subtopic:"Dijkstra's Single Source Shortest Path Algorithm (Non-negative weights)" }],
  "dijkstra's":                 [{ subjectId:'algo', subjectName:'Algorithms', topicId:'algo_graph_mst_sp', topicName:'Minimum Spanning Trees & Shortest Paths', subtopic:"Dijkstra's Single Source Shortest Path Algorithm (Non-negative weights)" }],
  'bellman ford':               [{ subjectId:'algo', subjectName:'Algorithms', topicId:'algo_graph_mst_sp', topicName:'Minimum Spanning Trees & Shortest Paths', subtopic:'Bellman-Ford Algorithm & Detecting Negative Weight Cycles' }],
  'bellman-ford':               [{ subjectId:'algo', subjectName:'Algorithms', topicId:'algo_graph_mst_sp', topicName:'Minimum Spanning Trees & Shortest Paths', subtopic:'Bellman-Ford Algorithm & Detecting Negative Weight Cycles' }],
  'floyd warshall':             [{ subjectId:'algo', subjectName:'Algorithms', topicId:'algo_graph_mst_sp', topicName:'Minimum Spanning Trees & Shortest Paths', subtopic:'Floyd-Warshall All-Pairs Shortest Path Algorithm' }],
  'floyd-warshall':             [{ subjectId:'algo', subjectName:'Algorithms', topicId:'algo_graph_mst_sp', topicName:'Minimum Spanning Trees & Shortest Paths', subtopic:'Floyd-Warshall All-Pairs Shortest Path Algorithm' }],
  'sssp':                       [{ subjectId:'algo', subjectName:'Algorithms', topicId:'algo_graph_mst_sp', topicName:'Minimum Spanning Trees & Shortest Paths', subtopic:"Dijkstra's Single Source Shortest Path Algorithm" }],
  'apsp':                       [{ subjectId:'algo', subjectName:'Algorithms', topicId:'algo_graph_mst_sp', topicName:'Minimum Spanning Trees & Shortest Paths', subtopic:'Floyd-Warshall All-Pairs Shortest Path Algorithm' }],
  'dsu':                        [{ subjectId:'algo', subjectName:'Algorithms', topicId:'algo_graph_mst_sp', topicName:'Minimum Spanning Trees & Shortest Paths', subtopic:"Kruskal's Algorithm & Disjoint Set Union (DSU with Path Compression)" }],
  'union find':                 [{ subjectId:'algo', subjectName:'Algorithms', topicId:'algo_graph_mst_sp', topicName:'Minimum Spanning Trees & Shortest Paths', subtopic:"Kruskal's Algorithm & Disjoint Set Union (DSU with Path Compression)" }],

  // =====================================================
  // ALGORITHMS — Dynamic Programming
  // =====================================================
  'dynamic programming':        [{ subjectId:'algo', subjectName:'Algorithms', topicId:'algo_dp', topicName:'Dynamic Programming', subtopic:'Overlapping Subproblems & Memoization vs Tabulation' }],
  'dp':                         [{ subjectId:'algo', subjectName:'Algorithms', topicId:'algo_dp', topicName:'Dynamic Programming', subtopic:'Overlapping Subproblems & Memoization vs Tabulation' }],
  'memoization':                [{ subjectId:'algo', subjectName:'Algorithms', topicId:'algo_dp', topicName:'Dynamic Programming', subtopic:'Overlapping Subproblems & Memoization vs Tabulation' }],
  'knapsack':                   [{ subjectId:'algo', subjectName:'Algorithms', topicId:'algo_dp', topicName:'Dynamic Programming', subtopic:'0/1 Knapsack Problem' }],
  '01 knapsack':                [{ subjectId:'algo', subjectName:'Algorithms', topicId:'algo_dp', topicName:'Dynamic Programming', subtopic:'0/1 Knapsack Problem' }],
  'lcs':                        [{ subjectId:'algo', subjectName:'Algorithms', topicId:'algo_dp', topicName:'Dynamic Programming', subtopic:'Longest Common Subsequence (LCS)' }],
  'longest common subsequence': [{ subjectId:'algo', subjectName:'Algorithms', topicId:'algo_dp', topicName:'Dynamic Programming', subtopic:'Longest Common Subsequence (LCS)' }],
  'mcm':                        [{ subjectId:'algo', subjectName:'Algorithms', topicId:'algo_dp', topicName:'Dynamic Programming', subtopic:'Matrix Chain Multiplication (MCM)' }],
  'matrix chain multiplication': [{ subjectId:'algo', subjectName:'Algorithms', topicId:'algo_dp', topicName:'Dynamic Programming', subtopic:'Matrix Chain Multiplication (MCM)' }],
  'lis':                        [{ subjectId:'algo', subjectName:'Algorithms', topicId:'algo_dp', topicName:'Dynamic Programming', subtopic:'Longest Increasing Subsequence (LIS)' }],
  'longest increasing subsequence': [{ subjectId:'algo', subjectName:'Algorithms', topicId:'algo_dp', topicName:'Dynamic Programming', subtopic:'Longest Increasing Subsequence (LIS)' }],
  'coin change':                [{ subjectId:'algo', subjectName:'Algorithms', topicId:'algo_dp', topicName:'Dynamic Programming', subtopic:'Subset Sum & Coin Change Problems' }],
  'subset sum':                 [{ subjectId:'algo', subjectName:'Algorithms', topicId:'algo_dp', topicName:'Dynamic Programming', subtopic:'Subset Sum & Coin Change Problems' }],

  // =====================================================
  // ALGORITHMS — Greedy
  // =====================================================
  'huffman coding':             [{ subjectId:'algo', subjectName:'Algorithms', topicId:'algo_greedy', topicName:'Greedy Algorithms', subtopic:'Huffman Coding & Optimal Prefix Codes' }],
  'huffman':                    [{ subjectId:'algo', subjectName:'Algorithms', topicId:'algo_greedy', topicName:'Greedy Algorithms', subtopic:'Huffman Coding & Optimal Prefix Codes' }],
  'activity selection':         [{ subjectId:'algo', subjectName:'Algorithms', topicId:'algo_greedy', topicName:'Greedy Algorithms', subtopic:'Activity Selection Problem / Interval Scheduling' }],
  'interval scheduling':        [{ subjectId:'algo', subjectName:'Algorithms', topicId:'algo_greedy', topicName:'Greedy Algorithms', subtopic:'Activity Selection Problem / Interval Scheduling' }],
  'fractional knapsack':        [{ subjectId:'algo', subjectName:'Algorithms', topicId:'algo_greedy', topicName:'Greedy Algorithms', subtopic:'Fractional Knapsack Problem' }],
  'job sequencing':             [{ subjectId:'algo', subjectName:'Algorithms', topicId:'algo_greedy', topicName:'Greedy Algorithms', subtopic:'Job Sequencing with Deadlines' }],

  // =====================================================
  // ALGORITHMS — Complexity / Asymptotic
  // =====================================================
  'master theorem':             [{ subjectId:'algo', subjectName:'Algorithms', topicId:'algo_asymp', topicName:'Asymptotic Notation & Master Theorem', subtopic:'Master Theorem (All Cases & Extended Master Theorem)' }],
  'big o':                      [{ subjectId:'algo', subjectName:'Algorithms', topicId:'algo_asymp', topicName:'Asymptotic Notation & Master Theorem', subtopic:'Big-O, Big-Omega, Big-Theta, Little-o, Little-omega Definitions' }],
  'big oh':                     [{ subjectId:'algo', subjectName:'Algorithms', topicId:'algo_asymp', topicName:'Asymptotic Notation & Master Theorem', subtopic:'Big-O, Big-Omega, Big-Theta, Little-o, Little-omega Definitions' }],
  'recurrence relation':        [
    { subjectId:'algo', subjectName:'Algorithms',            topicId:'algo_asymp',      topicName:'Asymptotic Notation & Master Theorem',         subtopic:'Substitution Method & Recursion Tree Method' },
    { subjectId:'dm',   subjectName:'Discrete Mathematics',  topicId:'dm_recurrence',   topicName:'Recurrence Relations & Generating Functions',  subtopic:'Linear Homogeneous Recurrence Relations with Constant Coefficients' }
  ],
  'np complete':                [{ subjectId:'algo', subjectName:'Algorithms', topicId:'algo_np', topicName:'NP-Completeness & Reductions', subtopic:'NP-Complete Problems & Cook-Levin Theorem' }],
  'np hard':                    [{ subjectId:'algo', subjectName:'Algorithms', topicId:'algo_np', topicName:'NP-Completeness & Reductions', subtopic:'NP-Hard Problems' }],
  'np completeness':            [{ subjectId:'algo', subjectName:'Algorithms', topicId:'algo_np', topicName:'NP-Completeness & Reductions', subtopic:'NP-Complete Problems & Cook-Levin Theorem' }],
  'p vs np':                    [{ subjectId:'algo', subjectName:'Algorithms', topicId:'algo_np', topicName:'NP-Completeness & Reductions', subtopic:'P, NP, NP-Complete & NP-Hard Class Definitions' }],

  // =====================================================
  // DBMS — SQL
  // =====================================================
  'sql':                        [{ subjectId:'dbms', subjectName:'Databases (DBMS)', topicId:'db_sql', topicName:'SQL Queries, Aggregations & Joins', subtopic:'DDL, DML, DCL & TCL Commands' }],
  'inner join':                 [{ subjectId:'dbms', subjectName:'Databases (DBMS)', topicId:'db_sql', topicName:'SQL Queries, Aggregations & Joins', subtopic:'Joins: INNER, LEFT OUTER, RIGHT OUTER, FULL OUTER & CROSS JOIN' }],
  'outer join':                 [{ subjectId:'dbms', subjectName:'Databases (DBMS)', topicId:'db_sql', topicName:'SQL Queries, Aggregations & Joins', subtopic:'Joins: INNER, LEFT OUTER, RIGHT OUTER, FULL OUTER & CROSS JOIN' }],
  'natural join':               [{ subjectId:'dbms', subjectName:'Databases (DBMS)', topicId:'db_sql', topicName:'SQL Queries, Aggregations & Joins', subtopic:'Joins: INNER, LEFT OUTER, RIGHT OUTER, FULL OUTER & CROSS JOIN' }],
  'subquery':                   [{ subjectId:'dbms', subjectName:'Databases (DBMS)', topicId:'db_sql', topicName:'SQL Queries, Aggregations & Joins', subtopic:'Nested Subqueries (IN, NOT IN, EXISTS, NOT EXISTS, ALL, ANY)' }],
  'group by':                   [{ subjectId:'dbms', subjectName:'Databases (DBMS)', topicId:'db_sql', topicName:'SQL Queries, Aggregations & Joins', subtopic:'WHERE vs HAVING Clause & GROUP BY Semantics' }],
  'having clause':              [{ subjectId:'dbms', subjectName:'Databases (DBMS)', topicId:'db_sql', topicName:'SQL Queries, Aggregations & Joins', subtopic:'WHERE vs HAVING Clause & GROUP BY Semantics' }],

  // =====================================================
  // DBMS — Normalization
  // =====================================================
  '1nf':                        [{ subjectId:'dbms', subjectName:'Databases (DBMS)', topicId:'db_normal_forms', topicName:'Normal Forms (1NF to BCNF) & Decompositions', subtopic:'First Normal Form (1NF) & Atomic Values' }],
  '2nf':                        [{ subjectId:'dbms', subjectName:'Databases (DBMS)', topicId:'db_normal_forms', topicName:'Normal Forms (1NF to BCNF) & Decompositions', subtopic:'Second Normal Form (2NF) & Partial Dependency Removal' }],
  '3nf':                        [{ subjectId:'dbms', subjectName:'Databases (DBMS)', topicId:'db_normal_forms', topicName:'Normal Forms (1NF to BCNF) & Decompositions', subtopic:'Third Normal Form (3NF) & Transitive Dependency Definition' }],
  'bcnf':                       [{ subjectId:'dbms', subjectName:'Databases (DBMS)', topicId:'db_normal_forms', topicName:'Normal Forms (1NF to BCNF) & Decompositions', subtopic:'Boyce-Codd Normal Form (BCNF)' }],
  'normalization':              [{ subjectId:'dbms', subjectName:'Databases (DBMS)', topicId:'db_normal_forms', topicName:'Normal Forms (1NF to BCNF) & Decompositions', subtopic:'Third Normal Form (3NF) & Transitive Dependency Definition' }],
  'functional dependency':      [{ subjectId:'dbms', subjectName:'Databases (DBMS)', topicId:'db_fd_norm', topicName:'Functional Dependencies & Keys', subtopic:'Functional Dependency Definition & Armstrong\'s Axioms' }],
  'armstrongs axioms':          [{ subjectId:'dbms', subjectName:'Databases (DBMS)', topicId:'db_fd_norm', topicName:'Functional Dependencies & Keys', subtopic:'Functional Dependency Definition & Armstrong\'s Axioms' }],
  'candidate key':              [{ subjectId:'dbms', subjectName:'Databases (DBMS)', topicId:'db_fd_norm', topicName:'Functional Dependencies & Keys', subtopic:'Attribute Closure Computation & Finding Candidate Keys / Super Keys' }],
  'attribute closure':          [{ subjectId:'dbms', subjectName:'Databases (DBMS)', topicId:'db_fd_norm', topicName:'Functional Dependencies & Keys', subtopic:'Attribute Closure Computation & Finding Candidate Keys / Super Keys' }],
  'canonical cover':            [{ subjectId:'dbms', subjectName:'Databases (DBMS)', topicId:'db_fd_norm', topicName:'Functional Dependencies & Keys', subtopic:'Equivalence of FD Sets & Canonical / Minimal Cover Algorithm' }],
  'minimal cover':              [{ subjectId:'dbms', subjectName:'Databases (DBMS)', topicId:'db_fd_norm', topicName:'Functional Dependencies & Keys', subtopic:'Equivalence of FD Sets & Canonical / Minimal Cover Algorithm' }],
  'lossless join':              [{ subjectId:'dbms', subjectName:'Databases (DBMS)', topicId:'db_normal_forms', topicName:'Normal Forms (1NF to BCNF) & Decompositions', subtopic:'Lossless / Non-Additive Join Decomposition Check' }],
  'dependency preserving':      [{ subjectId:'dbms', subjectName:'Databases (DBMS)', topicId:'db_normal_forms', topicName:'Normal Forms (1NF to BCNF) & Decompositions', subtopic:'Dependency Preserving Decomposition Check' }],

  // =====================================================
  // DBMS — Transactions & Concurrency
  // =====================================================
  'acid':                       [{ subjectId:'dbms', subjectName:'Databases (DBMS)', topicId:'db_transactions', topicName:'Transactions, ACID & Serializability', subtopic:'ACID Properties (Atomicity, Consistency, Isolation, Durability)' }],
  'transaction':                [{ subjectId:'dbms', subjectName:'Databases (DBMS)', topicId:'db_transactions', topicName:'Transactions, ACID & Serializability', subtopic:'Transaction States & State Diagram' }],
  'serializability':            [{ subjectId:'dbms', subjectName:'Databases (DBMS)', topicId:'db_transactions', topicName:'Transactions, ACID & Serializability', subtopic:'Conflict Serializability & Precedence / Serialization Graph' }],
  'conflict serializability':   [{ subjectId:'dbms', subjectName:'Databases (DBMS)', topicId:'db_transactions', topicName:'Transactions, ACID & Serializability', subtopic:'Conflict Serializability & Precedence / Serialization Graph' }],
  'precedence graph':           [{ subjectId:'dbms', subjectName:'Databases (DBMS)', topicId:'db_transactions', topicName:'Transactions, ACID & Serializability', subtopic:'Conflict Serializability & Precedence / Serialization Graph' }],
  '2pl':                        [{ subjectId:'dbms', subjectName:'Databases (DBMS)', topicId:'db_concurrency', topicName:'Concurrency Control Protocols', subtopic:'Two-Phase Locking (2PL): Growing & Shrinking Phases' }],
  'two phase locking':          [{ subjectId:'dbms', subjectName:'Databases (DBMS)', topicId:'db_concurrency', topicName:'Concurrency Control Protocols', subtopic:'Two-Phase Locking (2PL): Growing & Shrinking Phases' }],
  'timestamp ordering':         [{ subjectId:'dbms', subjectName:'Databases (DBMS)', topicId:'db_concurrency', topicName:'Concurrency Control Protocols', subtopic:'Timestamp Ordering Protocol (Thomas Write Rule)' }],
  'wait die':                   [{ subjectId:'dbms', subjectName:'Databases (DBMS)', topicId:'db_concurrency', topicName:'Concurrency Control Protocols', subtopic:'Deadlock Handling in DBMS: Wait-Die vs Wound-Wait Schemes' }],
  'wound wait':                 [{ subjectId:'dbms', subjectName:'Databases (DBMS)', topicId:'db_concurrency', topicName:'Concurrency Control Protocols', subtopic:'Deadlock Handling in DBMS: Wait-Die vs Wound-Wait Schemes' }],
  'recoverable schedule':       [{ subjectId:'dbms', subjectName:'Databases (DBMS)', topicId:'db_transactions', topicName:'Transactions, ACID & Serializability', subtopic:'Recoverable, Cascadeless & Strict Schedules' }],

  // =====================================================
  // DBMS — Indexing / B-Trees
  // =====================================================
  'b tree':                     [{ subjectId:'dbms', subjectName:'Databases (DBMS)', topicId:'db_indexing', topicName:'File Organization, B-Trees & B+ Trees', subtopic:'B-Tree Structure: Order, Keys per Node, Search, Insert, Delete' }],
  'b+ tree':                    [{ subjectId:'dbms', subjectName:'Databases (DBMS)', topicId:'db_indexing', topicName:'File Organization, B-Trees & B+ Trees', subtopic:'B+ Tree Architecture: Internal Nodes vs Leaf Nodes' }],
  'b-tree':                     [{ subjectId:'dbms', subjectName:'Databases (DBMS)', topicId:'db_indexing', topicName:'File Organization, B-Trees & B+ Trees', subtopic:'B-Tree Structure: Order, Keys per Node, Search, Insert, Delete' }],
  'b+tree':                     [{ subjectId:'dbms', subjectName:'Databases (DBMS)', topicId:'db_indexing', topicName:'File Organization, B-Trees & B+ Trees', subtopic:'B+ Tree Architecture: Internal Nodes vs Leaf Nodes' }],
  'indexing':                   [{ subjectId:'dbms', subjectName:'Databases (DBMS)', topicId:'db_indexing', topicName:'File Organization, B-Trees & B+ Trees', subtopic:'Primary, Secondary, Clustered & Unclustered Indexes' }],
  'dense index':                [{ subjectId:'dbms', subjectName:'Databases (DBMS)', topicId:'db_indexing', topicName:'File Organization, B-Trees & B+ Trees', subtopic:'Sparse vs Dense Indexes & Multi-level Indexes' }],
  'sparse index':               [{ subjectId:'dbms', subjectName:'Databases (DBMS)', topicId:'db_indexing', topicName:'File Organization, B-Trees & B+ Trees', subtopic:'Sparse vs Dense Indexes & Multi-level Indexes' }],

  // =====================================================
  // DBMS — Relational Algebra
  // =====================================================
  'relational algebra':         [{ subjectId:'dbms', subjectName:'Databases (DBMS)', topicId:'db_rel_algebra', topicName:'Relational Algebra & Tuple Calculus', subtopic:'Fundamental Operations: Select, Project, Union, Set Difference, Cartesian Product' }],
  'tuple calculus':             [{ subjectId:'dbms', subjectName:'Databases (DBMS)', topicId:'db_rel_algebra', topicName:'Relational Algebra & Tuple Calculus', subtopic:'Tuple Relational Calculus (TRC) & Domain Relational Calculus (DRC)' }],
  'division operation':         [{ subjectId:'dbms', subjectName:'Databases (DBMS)', topicId:'db_rel_algebra', topicName:'Relational Algebra & Tuple Calculus', subtopic:"Division Operation (r / s) for 'For All' Queries" }],

  // =====================================================
  // COMPUTER NETWORKS — Sliding Window / ARQ
  // =====================================================
  'stop and wait':              [{ subjectId:'cn', subjectName:'Computer Networks', topicId:'cn_mac_sliding', topicName:'Flow Control & Sliding Window Protocols', subtopic:'Stop-and-Wait ARQ & Efficiency Formula (eta = 1 / (1 + 2a))' }],
  'stop-and-wait':              [{ subjectId:'cn', subjectName:'Computer Networks', topicId:'cn_mac_sliding', topicName:'Flow Control & Sliding Window Protocols', subtopic:'Stop-and-Wait ARQ & Efficiency Formula (eta = 1 / (1 + 2a))' }],
  'go back n':                  [{ subjectId:'cn', subjectName:'Computer Networks', topicId:'cn_mac_sliding', topicName:'Flow Control & Sliding Window Protocols', subtopic:'Go-Back-N ARQ: Sender/Receiver Window Sizes & Sequence Numbers' }],
  'go-back-n':                  [{ subjectId:'cn', subjectName:'Computer Networks', topicId:'cn_mac_sliding', topicName:'Flow Control & Sliding Window Protocols', subtopic:'Go-Back-N ARQ: Sender/Receiver Window Sizes & Sequence Numbers' }],
  'gbn':                        [{ subjectId:'cn', subjectName:'Computer Networks', topicId:'cn_mac_sliding', topicName:'Flow Control & Sliding Window Protocols', subtopic:'Go-Back-N ARQ: Sender/Receiver Window Sizes & Sequence Numbers' }],
  'selective repeat':           [{ subjectId:'cn', subjectName:'Computer Networks', topicId:'cn_mac_sliding', topicName:'Flow Control & Sliding Window Protocols', subtopic:'Selective Repeat ARQ: Window Sizes & Sequence Number Bit Requirement' }],
  'sr arq':                     [{ subjectId:'cn', subjectName:'Computer Networks', topicId:'cn_mac_sliding', topicName:'Flow Control & Sliding Window Protocols', subtopic:'Selective Repeat ARQ: Window Sizes & Sequence Number Bit Requirement' }],
  'sliding window':             [{ subjectId:'cn', subjectName:'Computer Networks', topicId:'cn_mac_sliding', topicName:'Flow Control & Sliding Window Protocols', subtopic:'Go-Back-N ARQ: Sender/Receiver Window Sizes & Sequence Numbers' }],

  // =====================================================
  // COMPUTER NETWORKS — IP / Subnetting
  // =====================================================
  'subnetting':                 [{ subjectId:'cn', subjectName:'Computer Networks', topicId:'cn_net_ip_cidr', topicName:'IPv4 Addressing, Subnetting & CIDR', subtopic:'Subnetting: Subnet Mask, Subnet ID, Directed Broadcast Address' }],
  'cidr':                       [{ subjectId:'cn', subjectName:'Computer Networks', topicId:'cn_net_ip_cidr', topicName:'IPv4 Addressing, Subnetting & CIDR', subtopic:'Classless Inter-Domain Routing (CIDR) & Slash Notation' }],
  'subnet mask':                [{ subjectId:'cn', subjectName:'Computer Networks', topicId:'cn_net_ip_cidr', topicName:'IPv4 Addressing, Subnetting & CIDR', subtopic:'Subnetting: Subnet Mask, Subnet ID, Directed Broadcast Address' }],
  'nat':                        [{ subjectId:'cn', subjectName:'Computer Networks', topicId:'cn_net_ip_cidr', topicName:'IPv4 Addressing, Subnetting & CIDR', subtopic:'Network Address Translation (NAT) & Private IP Ranges' }],
  'longest prefix matching':    [{ subjectId:'cn', subjectName:'Computer Networks', topicId:'cn_net_ip_cidr', topicName:'IPv4 Addressing, Subnetting & CIDR', subtopic:'Longest Prefix Matching in Routing Tables' }],
  'ttl':                        [{ subjectId:'cn', subjectName:'Computer Networks', topicId:'cn_net_ip_cidr', topicName:'IPv4 Addressing, Subnetting & CIDR', subtopic:'IPv4 Header Format & Fields (TTL, IHL, Total Length, Protocol)' }],

  // =====================================================
  // COMPUTER NETWORKS — Routing
  // =====================================================
  'distance vector':            [{ subjectId:'cn', subjectName:'Computer Networks', topicId:'cn_routing', topicName:'Routing Algorithms', subtopic:'Distance Vector Routing (Bellman-Ford) & Count-to-Infinity Problem' }],
  'count to infinity':          [{ subjectId:'cn', subjectName:'Computer Networks', topicId:'cn_routing', topicName:'Routing Algorithms', subtopic:'Distance Vector Routing (Bellman-Ford) & Count-to-Infinity Problem' }],
  'link state':                 [{ subjectId:'cn', subjectName:'Computer Networks', topicId:'cn_routing', topicName:'Routing Algorithms', subtopic:'Link State Routing (Dijkstra) & OSPF Protocol' }],
  'ospf':                       [{ subjectId:'cn', subjectName:'Computer Networks', topicId:'cn_routing', topicName:'Routing Algorithms', subtopic:'Link State Routing (Dijkstra) & OSPF Protocol' }],
  'bgp':                        [{ subjectId:'cn', subjectName:'Computer Networks', topicId:'cn_routing', topicName:'Routing Algorithms', subtopic:'Path Vector Routing & BGP Protocol Overview' }],
  'split horizon':              [{ subjectId:'cn', subjectName:'Computer Networks', topicId:'cn_routing', topicName:'Routing Algorithms', subtopic:'Solutions to Count-to-Infinity: Split Horizon & Poison Reverse' }],

  // =====================================================
  // COMPUTER NETWORKS — TCP / UDP / Transport
  // =====================================================
  'tcp':                        [{ subjectId:'cn', subjectName:'Computer Networks', topicId:'cn_transport', topicName:'Transport Layer (TCP & UDP)', subtopic:'TCP Header Format (Flags: SYN, ACK, FIN, RST, PSH, URG)' }],
  'udp':                        [{ subjectId:'cn', subjectName:'Computer Networks', topicId:'cn_transport', topicName:'Transport Layer (TCP & UDP)', subtopic:'User Datagram Protocol (UDP) Header & Unreliable Delivery' }],
  'three way handshake':        [{ subjectId:'cn', subjectName:'Computer Networks', topicId:'cn_transport', topicName:'Transport Layer (TCP & UDP)', subtopic:'TCP 3-Way Handshake Connection Establishment & Teardown' }],
  '3 way handshake':            [{ subjectId:'cn', subjectName:'Computer Networks', topicId:'cn_transport', topicName:'Transport Layer (TCP & UDP)', subtopic:'TCP 3-Way Handshake Connection Establishment & Teardown' }],
  'slow start':                 [{ subjectId:'cn', subjectName:'Computer Networks', topicId:'cn_transport', topicName:'Transport Layer (TCP & UDP)', subtopic:'TCP Congestion Control: Slow Start, Congestion Avoidance, Fast Retransmit, Fast Recovery' }],
  'congestion control':         [{ subjectId:'cn', subjectName:'Computer Networks', topicId:'cn_transport', topicName:'Transport Layer (TCP & UDP)', subtopic:'TCP Congestion Control: Slow Start, Congestion Avoidance, Fast Retransmit, Fast Recovery' }],
  'cwnd':                       [{ subjectId:'cn', subjectName:'Computer Networks', topicId:'cn_transport', topicName:'Transport Layer (TCP & UDP)', subtopic:'TCP Congestion Control: Slow Start, Congestion Avoidance, Fast Retransmit, Fast Recovery' }],
  'flow control':               [{ subjectId:'cn', subjectName:'Computer Networks', topicId:'cn_transport', topicName:'Transport Layer (TCP & UDP)', subtopic:'TCP Flow Control: Advertised Window & Silly Window Syndrome' }],

  // =====================================================
  // COMPUTER NETWORKS — MAC / Error Control
  // =====================================================
  'aloha':                      [{ subjectId:'cn', subjectName:'Computer Networks', topicId:'cn_mac_access', topicName:'Medium Access Control (MAC)', subtopic:'Pure ALOHA vs Slotted ALOHA (Vulnerable Time & Maximum Throughput)' }],
  'csma':                       [{ subjectId:'cn', subjectName:'Computer Networks', topicId:'cn_mac_access', topicName:'Medium Access Control (MAC)', subtopic:'CSMA Schemes: 1-Persistent, Non-Persistent, p-Persistent' }],
  'csma/cd':                    [{ subjectId:'cn', subjectName:'Computer Networks', topicId:'cn_mac_access', topicName:'Medium Access Control (MAC)', subtopic:'CSMA/CD: Collision Detection, Minimum Frame Size Formula' }],
  'hamming code':               [{ subjectId:'cn', subjectName:'Computer Networks', topicId:'cn_framing_err', topicName:'Data Link Layer: Framing & Error Control', subtopic:'Hamming Code & Error Detection / Correction Distance' }],
  'crc':                        [{ subjectId:'cn', subjectName:'Computer Networks', topicId:'cn_framing_err', topicName:'Data Link Layer: Framing & Error Control', subtopic:'Cyclic Redundancy Check (CRC) Generator Polynomial & Division' }],
  'cyclic redundancy check':    [{ subjectId:'cn', subjectName:'Computer Networks', topicId:'cn_framing_err', topicName:'Data Link Layer: Framing & Error Control', subtopic:'Cyclic Redundancy Check (CRC) Generator Polynomial & Division' }],
  'bit stuffing':               [{ subjectId:'cn', subjectName:'Computer Networks', topicId:'cn_framing_err', topicName:'Data Link Layer: Framing & Error Control', subtopic:'Framing Methods: Character Count, Byte Stuffing, Bit Stuffing' }],
  'osi model':                  [{ subjectId:'cn', subjectName:'Computer Networks', topicId:'cn_layers', topicName:'Layering Concepts & Protocol Architectures', subtopic:'OSI 7-Layer Reference Model & Responsibilities' }],
  'dns':                        [{ subjectId:'cn', subjectName:'Computer Networks', topicId:'cn_app_layer', topicName:'Application Layer Protocols', subtopic:'Domain Name System (DNS): Iterative vs Recursive Queries & Resource Records' }],
  'dhcp':                       [{ subjectId:'cn', subjectName:'Computer Networks', topicId:'cn_app_layer', topicName:'Application Layer Protocols', subtopic:'Dynamic Host Configuration Protocol (DHCP): DORA Process' }],
  'http':                       [{ subjectId:'cn', subjectName:'Computer Networks', topicId:'cn_app_layer', topicName:'Application Layer Protocols', subtopic:'Hypertext Transfer Protocol (HTTP): Non-Persistent vs Persistent, Status Codes' }],
  'smtp':                       [{ subjectId:'cn', subjectName:'Computer Networks', topicId:'cn_app_layer', topicName:'Application Layer Protocols', subtopic:'Email Architecture: SMTP, POP3, IMAP4' }],
  'ftp':                        [{ subjectId:'cn', subjectName:'Computer Networks', topicId:'cn_app_layer', topicName:'Application Layer Protocols', subtopic:'File Transfer Protocol (FTP): Control vs Data Connection' }],

  // =====================================================
  // TOC — DFA / NFA
  // =====================================================
  'dfa':                        [{ subjectId:'toc', subjectName:'Theory of Computation', topicId:'toc_dfa_nfa', topicName:'DFA, NFA & State Minimization', subtopic:'Deterministic Finite Automata (DFA) Definition & Transition Tables' }],
  'nfa':                        [{ subjectId:'toc', subjectName:'Theory of Computation', topicId:'toc_dfa_nfa', topicName:'DFA, NFA & State Minimization', subtopic:'Non-Deterministic Finite Automata (NFA) & Epsilon-NFA' }],
  'epsilon nfa':                [{ subjectId:'toc', subjectName:'Theory of Computation', topicId:'toc_dfa_nfa', topicName:'DFA, NFA & State Minimization', subtopic:'Non-Deterministic Finite Automata (NFA) & Epsilon-NFA' }],
  'subset construction':        [{ subjectId:'toc', subjectName:'Theory of Computation', topicId:'toc_dfa_nfa', topicName:'DFA, NFA & State Minimization', subtopic:'Subset Construction Algorithm (NFA to DFA Conversion)' }],
  'dfa minimization':           [{ subjectId:'toc', subjectName:'Theory of Computation', topicId:'toc_dfa_nfa', topicName:'DFA, NFA & State Minimization', subtopic:'DFA Minimization: Table Filling Method (Myhill-Nerode Theorem)' }],
  'myhill nerode':              [{ subjectId:'toc', subjectName:'Theory of Computation', topicId:'toc_dfa_nfa', topicName:'DFA, NFA & State Minimization', subtopic:'DFA Minimization: Table Filling Method (Myhill-Nerode Theorem)' }],
  'regular expression':         [{ subjectId:'toc', subjectName:'Theory of Computation', topicId:'toc_reg_lang', topicName:'Regular Expressions, Grammars & Closure', subtopic:'Regular Expressions & Equivalence with Finite Automata' }],
  "arden's theorem":            [{ subjectId:'toc', subjectName:'Theory of Computation', topicId:'toc_reg_lang', topicName:'Regular Expressions, Grammars & Closure', subtopic:"Arden's Theorem for State Elimination" }],
  'pumping lemma':              [
    { subjectId:'toc', subjectName:'Theory of Computation', topicId:'toc_pumping', topicName:'Pumping Lemma & Non-Regularity Proofs', subtopic:'Pumping Lemma Statement & Adversarial Game Setup' },
    { subjectId:'toc', subjectName:'Theory of Computation', topicId:'toc_cfl_props', topicName:'CFLs, DCFLs & Closure Properties', subtopic:'Pumping Lemma for CFLs' }
  ],
  'cfg':                        [{ subjectId:'toc', subjectName:'Theory of Computation', topicId:'toc_cfg_pda', topicName:'Context-Free Grammars & Pushdown Automata', subtopic:'CFG Definition, Derivations (Leftmost & Rightmost) & Parse Trees' }],
  'context free grammar':       [{ subjectId:'toc', subjectName:'Theory of Computation', topicId:'toc_cfg_pda', topicName:'Context-Free Grammars & Pushdown Automata', subtopic:'CFG Definition, Derivations (Leftmost & Rightmost) & Parse Trees' }],
  'pda':                        [{ subjectId:'toc', subjectName:'Theory of Computation', topicId:'toc_cfg_pda', topicName:'Context-Free Grammars & Pushdown Automata', subtopic:'Pushdown Automata (PDA): Acceptance by Empty Stack vs Final State' }],
  'pushdown automata':          [{ subjectId:'toc', subjectName:'Theory of Computation', topicId:'toc_cfg_pda', topicName:'Context-Free Grammars & Pushdown Automata', subtopic:'Pushdown Automata (PDA): Acceptance by Empty Stack vs Final State' }],
  'cnf':                        [{ subjectId:'toc', subjectName:'Theory of Computation', topicId:'toc_cfg_pda', topicName:'Context-Free Grammars & Pushdown Automata', subtopic:'Chomsky Normal Form (CNF) & Greibach Normal Form (GNF)' }],
  'chomsky normal form':        [{ subjectId:'toc', subjectName:'Theory of Computation', topicId:'toc_cfg_pda', topicName:'Context-Free Grammars & Pushdown Automata', subtopic:'Chomsky Normal Form (CNF) & Greibach Normal Form (GNF)' }],
  'gnf':                        [{ subjectId:'toc', subjectName:'Theory of Computation', topicId:'toc_cfg_pda', topicName:'Context-Free Grammars & Pushdown Automata', subtopic:'Chomsky Normal Form (CNF) & Greibach Normal Form (GNF)' }],
  'turing machine':             [{ subjectId:'toc', subjectName:'Theory of Computation', topicId:'toc_tm_chomsky', topicName:'Turing Machines & Chomsky Hierarchy', subtopic:'Turing Machine Definition, Tape, Head Movement & Transitions' }],
  'tm':                         [{ subjectId:'toc', subjectName:'Theory of Computation', topicId:'toc_tm_chomsky', topicName:'Turing Machines & Chomsky Hierarchy', subtopic:'Turing Machine Definition, Tape, Head Movement & Transitions' }],
  'chomsky hierarchy':          [{ subjectId:'toc', subjectName:'Theory of Computation', topicId:'toc_tm_chomsky', topicName:'Turing Machines & Chomsky Hierarchy', subtopic:'Chomsky Hierarchy: Type 0, Type 1 (CSG), Type 2 (CFG), Type 3 (Regular)' }],
  'halting problem':            [{ subjectId:'toc', subjectName:'Theory of Computation', topicId:'toc_decidability', topicName:'Decidability, Halting Problem & Rice\'s Theorem', subtopic:'The Halting Problem of Turing Machines & Diagonalization' }],
  "rice's theorem":             [{ subjectId:'toc', subjectName:'Theory of Computation', topicId:'toc_decidability', topicName:'Decidability, Halting Problem & Rice\'s Theorem', subtopic:"Rice's Theorem Part 1 & Part 2 (Non-Trivial Semantic Properties)" }],
  'undecidable':                [{ subjectId:'toc', subjectName:'Theory of Computation', topicId:'toc_decidability', topicName:'Decidability, Halting Problem & Rice\'s Theorem', subtopic:'Decidable, Semi-Decidable & Undecidable Problems' }],
  'pcp':                        [{ subjectId:'toc', subjectName:'Theory of Computation', topicId:'toc_decidability', topicName:'Decidability, Halting Problem & Rice\'s Theorem', subtopic:'Post Correspondence Problem (PCP) & Modified PCP' }],
  'post correspondence':        [{ subjectId:'toc', subjectName:'Theory of Computation', topicId:'toc_decidability', topicName:'Decidability, Halting Problem & Rice\'s Theorem', subtopic:'Post Correspondence Problem (PCP) & Modified PCP' }],

  // =====================================================
  // COMPILER DESIGN
  // =====================================================
  'll1':                        [{ subjectId:'cd', subjectName:'Compiler Design', topicId:'cd_top_down', topicName:'Top-Down Parsing & LL(1) Grammars', subtopic:'Constructing LL(1) Parsing Table' }],
  'll(1)':                      [{ subjectId:'cd', subjectName:'Compiler Design', topicId:'cd_top_down', topicName:'Top-Down Parsing & LL(1) Grammars', subtopic:'Constructing LL(1) Parsing Table' }],
  'left recursion':             [{ subjectId:'cd', subjectName:'Compiler Design', topicId:'cd_top_down', topicName:'Top-Down Parsing & LL(1) Grammars', subtopic:'Top-Down Parsing & Left Recursion Elimination' }],
  'left factoring':             [{ subjectId:'cd', subjectName:'Compiler Design', topicId:'cd_top_down', topicName:'Top-Down Parsing & LL(1) Grammars', subtopic:'Left Factoring of Grammars' }],
  'first set':                  [{ subjectId:'cd', subjectName:'Compiler Design', topicId:'cd_top_down', topicName:'Top-Down Parsing & LL(1) Grammars', subtopic:'Computation of FIRST and FOLLOW Sets' }],
  'follow set':                 [{ subjectId:'cd', subjectName:'Compiler Design', topicId:'cd_top_down', topicName:'Top-Down Parsing & LL(1) Grammars', subtopic:'Computation of FIRST and FOLLOW Sets' }],
  'first and follow':           [{ subjectId:'cd', subjectName:'Compiler Design', topicId:'cd_top_down', topicName:'Top-Down Parsing & LL(1) Grammars', subtopic:'Computation of FIRST and FOLLOW Sets' }],
  'slr':                        [{ subjectId:'cd', subjectName:'Compiler Design', topicId:'cd_bottom_up', topicName:'Bottom-Up Parsing (LR, SLR, CLR, LALR)', subtopic:'SLR(1) Parsing Table Construction & Shift-Reduce / Reduce-Reduce Conflicts' }],
  'lalr':                       [{ subjectId:'cd', subjectName:'Compiler Design', topicId:'cd_bottom_up', topicName:'Bottom-Up Parsing (LR, SLR, CLR, LALR)', subtopic:'LALR(1) Parsing Table by Merging Core States' }],
  'clr':                        [{ subjectId:'cd', subjectName:'Compiler Design', topicId:'cd_bottom_up', topicName:'Bottom-Up Parsing (LR, SLR, CLR, LALR)', subtopic:'LR(1) / CLR(1) Items (Item with Lookahead)' }],
  'lr parsing':                 [{ subjectId:'cd', subjectName:'Compiler Design', topicId:'cd_bottom_up', topicName:'Bottom-Up Parsing (LR, SLR, CLR, LALR)', subtopic:'Shift-Reduce Parsing & Handle Pruning' }],
  'lr0':                        [{ subjectId:'cd', subjectName:'Compiler Design', topicId:'cd_bottom_up', topicName:'Bottom-Up Parsing (LR, SLR, CLR, LALR)', subtopic:'LR(0) Items & Canonical Collection' }],
  'shift reduce':               [{ subjectId:'cd', subjectName:'Compiler Design', topicId:'cd_bottom_up', topicName:'Bottom-Up Parsing (LR, SLR, CLR, LALR)', subtopic:'Shift-Reduce Parsing & Handle Pruning' }],
  'synthesized attribute':      [{ subjectId:'cd', subjectName:'Compiler Design', topicId:'cd_sdt', topicName:'Syntax Directed Translation (SDT)', subtopic:'Synthesized Attributes vs Inherited Attributes' }],
  'inherited attribute':        [{ subjectId:'cd', subjectName:'Compiler Design', topicId:'cd_sdt', topicName:'Syntax Directed Translation (SDT)', subtopic:'Synthesized Attributes vs Inherited Attributes' }],
  'sdd':                        [{ subjectId:'cd', subjectName:'Compiler Design', topicId:'cd_sdt', topicName:'Syntax Directed Translation (SDT)', subtopic:'Syntax Directed Definitions (SDD) & Parse Tree Annotations' }],
  'three address code':         [{ subjectId:'cd', subjectName:'Compiler Design', topicId:'cd_icg', topicName:'Intermediate Code Generation', subtopic:'Three-Address Code (TAC) Representations' }],
  'tac':                        [{ subjectId:'cd', subjectName:'Compiler Design', topicId:'cd_icg', topicName:'Intermediate Code Generation', subtopic:'Three-Address Code (TAC) Representations' }],
  'quadruples':                 [{ subjectId:'cd', subjectName:'Compiler Design', topicId:'cd_icg', topicName:'Intermediate Code Generation', subtopic:'Quadruples, Triples & Indirect Triples' }],
  'activation record':          [{ subjectId:'cd', subjectName:'Compiler Design', topicId:'cd_runtime', topicName:'Runtime Environments & Storage Allocation', subtopic:'Activation Records / Stack Frames Layout' }],
  'code optimization':          [{ subjectId:'cd', subjectName:'Compiler Design', topicId:'cd_optimization', topicName:'Code Optimization & Basic Blocks', subtopic:'Local Optimizations (Common Subexpression Elimination, Copy Propagation)' }],
  'dead code elimination':      [{ subjectId:'cd', subjectName:'Compiler Design', topicId:'cd_optimization', topicName:'Code Optimization & Basic Blocks', subtopic:'Dead Code Elimination & Constant Folding' }],
  'loop invariant':             [{ subjectId:'cd', subjectName:'Compiler Design', topicId:'cd_optimization', topicName:'Code Optimization & Basic Blocks', subtopic:'Loop Optimizations (Loop Invariant Code Motion, Strength Reduction, Unrolling)' }],
  'data flow analysis':         [{ subjectId:'cd', subjectName:'Compiler Design', topicId:'cd_optimization', topicName:'Code Optimization & Basic Blocks', subtopic:'Data Flow Analysis (Reaching Definitions & Live Variables)' }],
  'lexical analysis':           [{ subjectId:'cd', subjectName:'Compiler Design', topicId:'cd_lexical', topicName:'Lexical Analysis & Tokenization', subtopic:'Tokens, Patterns, Lexemes & Regular Definitions' }],
  'tokenization':               [{ subjectId:'cd', subjectName:'Compiler Design', topicId:'cd_lexical', topicName:'Lexical Analysis & Tokenization', subtopic:'Tokens, Patterns, Lexemes & Regular Definitions' }],

  // =====================================================
  // DATA STRUCTURES
  // =====================================================
  'avl':                        [{ subjectId:'ds', subjectName:'Programming and Data Structures', topicId:'ds_bst_avl', topicName:'Binary Search Trees (BST) & AVL Trees', subtopic:'AVL Trees: Balance Factor & Self-Balancing' }],
  'avl tree':                   [{ subjectId:'ds', subjectName:'Programming and Data Structures', topicId:'ds_bst_avl', topicName:'Binary Search Trees (BST) & AVL Trees', subtopic:'AVL Trees: Balance Factor & Self-Balancing' }],
  'bst':                        [{ subjectId:'ds', subjectName:'Programming and Data Structures', topicId:'ds_bst_avl', topicName:'Binary Search Trees (BST) & AVL Trees', subtopic:'BST Properties, Search, Insertion & Deletion Cases' }],
  'binary search tree':         [{ subjectId:'ds', subjectName:'Programming and Data Structures', topicId:'ds_bst_avl', topicName:'Binary Search Trees (BST) & AVL Trees', subtopic:'BST Properties, Search, Insertion & Deletion Cases' }],
  'inorder':                    [{ subjectId:'ds', subjectName:'Programming and Data Structures', topicId:'ds_trees', topicName:'Binary Trees & Tree Traversals', subtopic:'Inorder, Preorder, Postorder Traversals (Recursive & Iterative)' }],
  'preorder':                   [{ subjectId:'ds', subjectName:'Programming and Data Structures', topicId:'ds_trees', topicName:'Binary Trees & Tree Traversals', subtopic:'Inorder, Preorder, Postorder Traversals (Recursive & Iterative)' }],
  'postorder':                  [{ subjectId:'ds', subjectName:'Programming and Data Structures', topicId:'ds_trees', topicName:'Binary Trees & Tree Traversals', subtopic:'Inorder, Preorder, Postorder Traversals (Recursive & Iterative)' }],
  'tree traversal':             [{ subjectId:'ds', subjectName:'Programming and Data Structures', topicId:'ds_trees', topicName:'Binary Trees & Tree Traversals', subtopic:'Inorder, Preorder, Postorder Traversals (Recursive & Iterative)' }],
  'level order':                [{ subjectId:'ds', subjectName:'Programming and Data Structures', topicId:'ds_trees', topicName:'Binary Trees & Tree Traversals', subtopic:'Level Order Traversal & Spiral / Zig-Zag Traversal' }],
  'min heap':                   [{ subjectId:'ds', subjectName:'Programming and Data Structures', topicId:'ds_heaps', topicName:'Binary Heaps & Priority Queues', subtopic:'Min-Heap & Max-Heap Properties (Array Representation)' }],
  'max heap':                   [{ subjectId:'ds', subjectName:'Programming and Data Structures', topicId:'ds_heaps', topicName:'Binary Heaps & Priority Queues', subtopic:'Min-Heap & Max-Heap Properties (Array Representation)' }],
  'heapify':                    [{ subjectId:'ds', subjectName:'Programming and Data Structures', topicId:'ds_heaps', topicName:'Binary Heaps & Priority Queues', subtopic:'Heapify Procedure & Building Heap in O(n) Time' }],
  'hashing':                    [{ subjectId:'ds', subjectName:'Programming and Data Structures', topicId:'ds_hashing', topicName:'Hash Tables & Collision Resolution', subtopic:'Direct Addressing & Hash Functions (Division, Multiplication)' }],
  'linear probing':             [{ subjectId:'ds', subjectName:'Programming and Data Structures', topicId:'ds_hashing', topicName:'Hash Tables & Collision Resolution', subtopic:'Open Addressing: Linear Probing, Quadratic Probing & Double Hashing' }],
  'quadratic probing':          [{ subjectId:'ds', subjectName:'Programming and Data Structures', topicId:'ds_hashing', topicName:'Hash Tables & Collision Resolution', subtopic:'Open Addressing: Linear Probing, Quadratic Probing & Double Hashing' }],
  'double hashing':             [{ subjectId:'ds', subjectName:'Programming and Data Structures', topicId:'ds_hashing', topicName:'Hash Tables & Collision Resolution', subtopic:'Open Addressing: Linear Probing, Quadratic Probing & Double Hashing' }],
  'separate chaining':          [{ subjectId:'ds', subjectName:'Programming and Data Structures', topicId:'ds_hashing', topicName:'Hash Tables & Collision Resolution', subtopic:'Collision Resolution: Separate Chaining (Open Hashing)' }],
  'linked list':                [{ subjectId:'ds', subjectName:'Programming and Data Structures', topicId:'ds_linked_list', topicName:'Linked Lists (Singly, Doubly, Circular)', subtopic:'Singly Linked List: Insertion, Deletion, Reversal' }],
  'floyds cycle':               [{ subjectId:'ds', subjectName:'Programming and Data Structures', topicId:'ds_linked_list', topicName:'Linked Lists (Singly, Doubly, Circular)', subtopic:"Detecting & Removing Loops in Linked List (Floyd's Cycle)" }],
  'stack':                      [{ subjectId:'ds', subjectName:'Programming and Data Structures', topicId:'ds_stacks_queues', topicName:'Stacks, Queues & Expression Evaluation', subtopic:'Stack Operations (Push, Pop, Peek) using Arrays & Linked Lists' }],
  'queue':                      [{ subjectId:'ds', subjectName:'Programming and Data Structures', topicId:'ds_stacks_queues', topicName:'Stacks, Queues & Expression Evaluation', subtopic:'Queue Operations (Enqueue, Dequeue) & Circular Queue' }],
  'postfix':                    [{ subjectId:'ds', subjectName:'Programming and Data Structures', topicId:'ds_stacks_queues', topicName:'Stacks, Queues & Expression Evaluation', subtopic:'Infix to Postfix & Prefix Conversion' }],
  'infix to postfix':           [{ subjectId:'ds', subjectName:'Programming and Data Structures', topicId:'ds_stacks_queues', topicName:'Stacks, Queues & Expression Evaluation', subtopic:'Infix to Postfix & Prefix Conversion' }],
  'recursion':                  [{ subjectId:'ds', subjectName:'Programming and Data Structures', topicId:'ds_c_recursion', topicName:'Recursion & Call Stack Tracing', subtopic:'Tracing Recursive Functions & Activation Trees' }],
  'tail recursion':             [{ subjectId:'ds', subjectName:'Programming and Data Structures', topicId:'ds_c_recursion', topicName:'Recursion & Call Stack Tracing', subtopic:'Tail Recursion & Optimization' }],
  'pointer':                    [{ subjectId:'ds', subjectName:'Programming and Data Structures', topicId:'ds_c_ptrs', topicName:'Pointers, Dynamic Allocation & Structures', subtopic:'Pointer Arithmetic & Dereferencing' }],
  'pointers':                   [{ subjectId:'ds', subjectName:'Programming and Data Structures', topicId:'ds_c_ptrs', topicName:'Pointers, Dynamic Allocation & Structures', subtopic:'Pointer Arithmetic & Dereferencing' }],

  // =====================================================
  // DISCRETE MATHEMATICS
  // =====================================================
  'propositional logic':        [{ subjectId:'dm', subjectName:'Discrete Mathematics', topicId:'dm_prop_logic', topicName:'Propositional Logic & First-Order Predicate Logic', subtopic:'Propositions & Logical Connectives (AND, OR, NOT, Implication, Biconditional)' }],
  'predicate logic':            [{ subjectId:'dm', subjectName:'Discrete Mathematics', topicId:'dm_prop_logic', topicName:'Propositional Logic & First-Order Predicate Logic', subtopic:'First-Order Predicate Logic, Universal & Existential Quantifiers' }],
  'tautology':                  [{ subjectId:'dm', subjectName:'Discrete Mathematics', topicId:'dm_prop_logic', topicName:'Propositional Logic & First-Order Predicate Logic', subtopic:'Truth Tables, Tautology, Contradiction & Contingency' }],
  'de morgans law':             [{ subjectId:'dm', subjectName:'Discrete Mathematics', topicId:'dm_prop_logic', topicName:'Propositional Logic & First-Order Predicate Logic', subtopic:"Logical Equivalences & De Morgan's Laws" }],
  'dnf':                        [
    { subjectId:'dm',  subjectName:'Discrete Mathematics',  topicId:'dm_prop_logic',  topicName:'Propositional Logic & First-Order Predicate Logic', subtopic:'Normal Forms: Conjunctive Normal Form (CNF) & DNF' },
    { subjectId:'dl',  subjectName:'Digital Logic',         topicId:'dl_bool_kmap',   topicName:'Boolean Algebra, Logic Gates & K-Maps Minimization', subtopic:'Canonical Forms: SOP (Minterms) & POS (Maxterms)' }
  ],
  'poset':                      [{ subjectId:'dm', subjectName:'Discrete Mathematics', topicId:'dm_sets_rel', topicName:'Sets, Relations, Equivalence Relations & Partial Orders', subtopic:'Partial Order Relations (POSET) & Hasse Diagrams' }],
  'hasse diagram':              [{ subjectId:'dm', subjectName:'Discrete Mathematics', topicId:'dm_sets_rel', topicName:'Sets, Relations, Equivalence Relations & Partial Orders', subtopic:'Partial Order Relations (POSET) & Hasse Diagrams' }],
  'equivalence relation':       [{ subjectId:'dm', subjectName:'Discrete Mathematics', topicId:'dm_sets_rel', topicName:'Sets, Relations, Equivalence Relations & Partial Orders', subtopic:'Equivalence Relations & Equivalence Classes / Partitions' }],
  'lattice':                    [{ subjectId:'dm', subjectName:'Discrete Mathematics', topicId:'dm_lattices', topicName:'Lattices & Boolean Algebras', subtopic:'Lattices as POSETs (GLB / Meet & LUB / Join)' }],
  'lattices':                   [{ subjectId:'dm', subjectName:'Discrete Mathematics', topicId:'dm_lattices', topicName:'Lattices & Boolean Algebras', subtopic:'Lattices as POSETs (GLB / Meet & LUB / Join)' }],
  'group theory':               [{ subjectId:'dm', subjectName:'Discrete Mathematics', topicId:'dm_groups', topicName:'Groups, Monoids & Semi-groups', subtopic:'Groups, Abelian Groups & Properties of Inverses' }],
  'cyclic group':               [{ subjectId:'dm', subjectName:'Discrete Mathematics', topicId:'dm_groups', topicName:'Groups, Monoids & Semi-groups', subtopic:'Cyclic Groups & Generators' }],
  "lagrange's theorem":         [{ subjectId:'dm', subjectName:'Discrete Mathematics', topicId:'dm_groups', topicName:'Groups, Monoids & Semi-groups', subtopic:"Subgroups & Lagrange's Theorem (Order of Subgroup divides Group)" }],
  'pigeonhole':                 [{ subjectId:'dm', subjectName:'Discrete Mathematics', topicId:'dm_comb', topicName:'Combinatorics, Counting & Pigeonhole Principle', subtopic:'Pigeonhole Principle & Generalized Pigeonhole Principle' }],
  'permutation':                [{ subjectId:'dm', subjectName:'Discrete Mathematics', topicId:'dm_comb', topicName:'Combinatorics, Counting & Pigeonhole Principle', subtopic:'Permutations & Combinations (With & Without Repetition)' }],
  'combination':                [{ subjectId:'dm', subjectName:'Discrete Mathematics', topicId:'dm_comb', topicName:'Combinatorics, Counting & Pigeonhole Principle', subtopic:'Permutations & Combinations (With & Without Repetition)' }],
  'inclusion exclusion':        [{ subjectId:'dm', subjectName:'Discrete Mathematics', topicId:'dm_comb', topicName:'Combinatorics, Counting & Pigeonhole Principle', subtopic:'Sum Rule, Product Rule & Principle of Inclusion-Exclusion' }],
  'generating function':        [{ subjectId:'dm', subjectName:'Discrete Mathematics', topicId:'dm_recurrence', topicName:'Recurrence Relations & Generating Functions', subtopic:'Generating Functions & Power Series Expansions' }],
  'euler circuit':              [{ subjectId:'dm', subjectName:'Discrete Mathematics', topicId:'dm_graph_spec', topicName:'Planarity, Graph Coloring, Hamiltonian & Eulerian Graphs', subtopic:'Eulerian Graphs (Euler Path & Euler Circuit Criteria)' }],
  'hamiltonian':                [{ subjectId:'dm', subjectName:'Discrete Mathematics', topicId:'dm_graph_spec', topicName:'Planarity, Graph Coloring, Hamiltonian & Eulerian Graphs', subtopic:'Hamiltonian Graphs (Dirac\'s & Ore\'s Theorems)' }],
  'planar graph':               [{ subjectId:'dm', subjectName:'Discrete Mathematics', topicId:'dm_graph_spec', topicName:'Planarity, Graph Coloring, Hamiltonian & Eulerian Graphs', subtopic:"Planar Graphs, Euler's Formula (V - E + R = 2) & Kuratowski's Theorem" }],
  'graph coloring':             [{ subjectId:'dm', subjectName:'Discrete Mathematics', topicId:'dm_graph_spec', topicName:'Planarity, Graph Coloring, Hamiltonian & Eulerian Graphs', subtopic:'Graph Coloring, Chromatic Number & Four Color Theorem' }],
  'chromatic number':           [{ subjectId:'dm', subjectName:'Discrete Mathematics', topicId:'dm_graph_spec', topicName:'Planarity, Graph Coloring, Hamiltonian & Eulerian Graphs', subtopic:'Graph Coloring, Chromatic Number & Four Color Theorem' }],
  'bipartite':                  [
    { subjectId:'dm',   subjectName:'Discrete Mathematics', topicId:'dm_graph_basics',    topicName:'Graph Connectivity, Traversals & Trees',    subtopic:'Graph Types: Simple, Multi, Directed, Undirected, Bipartite, Complete' },
    { subjectId:'algo', subjectName:'Algorithms',           topicId:'algo_graph_traversal', topicName:'Graph Traversals (BFS, DFS) & Applications', subtopic:'Bipartite Graph Checking' }
  ],
  'spanning tree':              [{ subjectId:'dm', subjectName:'Discrete Mathematics', topicId:'dm_graph_basics', topicName:'Graph Connectivity, Traversals & Trees', subtopic:'Trees & Properties (n-1 edges, Unique paths, Spanning Trees)' }],

  // =====================================================
  // DIGITAL LOGIC
  // =====================================================
  'k-map':                      [{ subjectId:'dl', subjectName:'Digital Logic', topicId:'dl_bool_kmap', topicName:'Boolean Algebra, Logic Gates & K-Maps Minimization', subtopic:'Karnaugh Maps (2, 3, 4, 5 variables) & Implicants' }],
  'kmap':                       [{ subjectId:'dl', subjectName:'Digital Logic', topicId:'dl_bool_kmap', topicName:'Boolean Algebra, Logic Gates & K-Maps Minimization', subtopic:'Karnaugh Maps (2, 3, 4, 5 variables) & Implicants' }],
  'karnaugh map':               [{ subjectId:'dl', subjectName:'Digital Logic', topicId:'dl_bool_kmap', topicName:'Boolean Algebra, Logic Gates & K-Maps Minimization', subtopic:'Karnaugh Maps (2, 3, 4, 5 variables) & Implicants' }],
  'prime implicant':            [{ subjectId:'dl', subjectName:'Digital Logic', topicId:'dl_bool_kmap', topicName:'Boolean Algebra, Logic Gates & K-Maps Minimization', subtopic:'Prime Implicants & Essential Prime Implicants' }],
  'essential prime implicant':  [{ subjectId:'dl', subjectName:'Digital Logic', topicId:'dl_bool_kmap', topicName:'Boolean Algebra, Logic Gates & K-Maps Minimization', subtopic:'Prime Implicants & Essential Prime Implicants' }],
  'nand gate':                  [{ subjectId:'dl', subjectName:'Digital Logic', topicId:'dl_bool_kmap', topicName:'Boolean Algebra, Logic Gates & K-Maps Minimization', subtopic:'Logic Gates & Universal Gates (NAND, NOR Implementation)' }],
  'nor gate':                   [{ subjectId:'dl', subjectName:'Digital Logic', topicId:'dl_bool_kmap', topicName:'Boolean Algebra, Logic Gates & K-Maps Minimization', subtopic:'Logic Gates & Universal Gates (NAND, NOR Implementation)' }],
  'multiplexer':                [{ subjectId:'dl', subjectName:'Digital Logic', topicId:'dl_comb_cir', topicName:'Combinational Circuits (MUX, Decoders, Adders)', subtopic:'Multiplexers (2:1, 4:1, 8:1) & Implementing Functions using MUX' }],
  'mux':                        [{ subjectId:'dl', subjectName:'Digital Logic', topicId:'dl_comb_cir', topicName:'Combinational Circuits (MUX, Decoders, Adders)', subtopic:'Multiplexers (2:1, 4:1, 8:1) & Implementing Functions using MUX' }],
  'decoder':                    [{ subjectId:'dl', subjectName:'Digital Logic', topicId:'dl_comb_cir', topicName:'Combinational Circuits (MUX, Decoders, Adders)', subtopic:'Decoders (2:4, 3:8) & Encoders (Priority Encoders)' }],
  'full adder':                 [{ subjectId:'dl', subjectName:'Digital Logic', topicId:'dl_comb_cir', topicName:'Combinational Circuits (MUX, Decoders, Adders)', subtopic:'Half Adder, Full Adder & Ripple Carry Adder' }],
  'carry lookahead':            [{ subjectId:'dl', subjectName:'Digital Logic', topicId:'dl_comb_cir', topicName:'Combinational Circuits (MUX, Decoders, Adders)', subtopic:'Carry Lookahead Adder (Delay & Gate Count)' }],
  'flip flop':                  [{ subjectId:'dl', subjectName:'Digital Logic', topicId:'dl_seq_ff', topicName:'Latches, Flip-Flops & Timing Hazards', subtopic:'Flip-Flops: SR, JK, D, T Flip-Flops & Truth Tables' }],
  'jk flip flop':               [{ subjectId:'dl', subjectName:'Digital Logic', topicId:'dl_seq_ff', topicName:'Latches, Flip-Flops & Timing Hazards', subtopic:'Race Around Condition in JK Flip-Flop & Master-Slave JK' }],
  'race around':                [{ subjectId:'dl', subjectName:'Digital Logic', topicId:'dl_seq_ff', topicName:'Latches, Flip-Flops & Timing Hazards', subtopic:'Race Around Condition in JK Flip-Flop & Master-Slave JK' }],
  'counter':                    [{ subjectId:'dl', subjectName:'Digital Logic', topicId:'dl_seq_counters', topicName:'Counters & Shift Registers', subtopic:'Asynchronous / Ripple Counters & Modulo-N Analysis' }],
  'shift register':             [{ subjectId:'dl', subjectName:'Digital Logic', topicId:'dl_seq_counters', topicName:'Counters & Shift Registers', subtopic:'Shift Registers: SISO, SIPO, PISO, PIPO & Universal Shift Register' }],
  'ring counter':               [{ subjectId:'dl', subjectName:'Digital Logic', topicId:'dl_seq_counters', topicName:'Counters & Shift Registers', subtopic:'Ring Counter & Johnson Counter (States, Modulus & Decoding)' }],
  'ieee 754':                   [{ subjectId:'dl', subjectName:'Digital Logic', topicId:'dl_num_rep', topicName:'Number Representations & Floating Point (IEEE 754)', subtopic:'IEEE 754 Single Precision (32-bit) Floating Point Format' }],
  'floating point':             [{ subjectId:'dl', subjectName:'Digital Logic', topicId:'dl_num_rep', topicName:'Number Representations & Floating Point (IEEE 754)', subtopic:'IEEE 754 Single Precision (32-bit) Floating Point Format' }],
  "2's complement":             [{ subjectId:'dl', subjectName:'Digital Logic', topicId:'dl_num_rep', topicName:'Number Representations & Floating Point (IEEE 754)', subtopic:"Sign-Magnitude, 1's Complement & 2's Complement Representations" }],
  'twos complement':            [{ subjectId:'dl', subjectName:'Digital Logic', topicId:'dl_num_rep', topicName:'Number Representations & Floating Point (IEEE 754)', subtopic:"Sign-Magnitude, 1's Complement & 2's Complement Representations" }],
  'mealy machine':              [{ subjectId:'dl', subjectName:'Digital Logic', topicId:'dl_seq_counters', topicName:'Counters & Shift Registers', subtopic:'Sequence Generators & Detectors (Mealy vs Moore Machines)' }],
  'moore machine':              [{ subjectId:'dl', subjectName:'Digital Logic', topicId:'dl_seq_counters', topicName:'Counters & Shift Registers', subtopic:'Sequence Generators & Detectors (Mealy vs Moore Machines)' }],

  // =====================================================
  // ENGINEERING MATHEMATICS
  // =====================================================
  'eigenvalue':                 [{ subjectId:'em', subjectName:'Engineering Mathematics', topicId:'em_la_eigen', topicName:'Eigenvalues, Eigenvectors & Cayley-Hamilton Theorem', subtopic:'Characteristic Equation & Eigenvalues' }],
  'eigenvalues':                [{ subjectId:'em', subjectName:'Engineering Mathematics', topicId:'em_la_eigen', topicName:'Eigenvalues, Eigenvectors & Cayley-Hamilton Theorem', subtopic:'Characteristic Equation & Eigenvalues' }],
  'eigenvector':                [{ subjectId:'em', subjectName:'Engineering Mathematics', topicId:'em_la_eigen', topicName:'Eigenvalues, Eigenvectors & Cayley-Hamilton Theorem', subtopic:'Eigenvectors & Geometric vs Algebraic Multiplicity' }],
  'cayley hamilton':            [{ subjectId:'em', subjectName:'Engineering Mathematics', topicId:'em_la_eigen', topicName:'Eigenvalues, Eigenvectors & Cayley-Hamilton Theorem', subtopic:'Cayley-Hamilton Theorem & Inverse Calculation' }],
  'matrix rank':                [{ subjectId:'em', subjectName:'Engineering Mathematics', topicId:'em_la_mat', topicName:'Matrices, Determinants & System of Linear Equations', subtopic:'Rank of a Matrix (Row Rank & Column Rank)' }],
  'bayes theorem':              [{ subjectId:'em', subjectName:'Engineering Mathematics', topicId:'em_prob_basics', topicName:'Conditional Probability & Bayes Theorem', subtopic:"Bayes' Theorem & Posterior Probabilities" }],
  'conditional probability':    [{ subjectId:'em', subjectName:'Engineering Mathematics', topicId:'em_prob_basics', topicName:'Conditional Probability & Bayes Theorem', subtopic:'Conditional Probability & Multiplication Theorem' }],
  'binomial distribution':      [{ subjectId:'em', subjectName:'Engineering Mathematics', topicId:'em_prob_dist', topicName:'Random Variables & Probability Distributions', subtopic:'Binomial Distribution (Mean, Variance, Applications)' }],
  'poisson distribution':       [{ subjectId:'em', subjectName:'Engineering Mathematics', topicId:'em_prob_dist', topicName:'Random Variables & Probability Distributions', subtopic:'Poisson Distribution & Exponential Limit' }],
  'normal distribution':        [{ subjectId:'em', subjectName:'Engineering Mathematics', topicId:'em_prob_dist', topicName:'Random Variables & Probability Distributions', subtopic:'Normal / Gaussian Distribution & Standard Normal Table' }],
  'gaussian':                   [{ subjectId:'em', subjectName:'Engineering Mathematics', topicId:'em_prob_dist', topicName:'Random Variables & Probability Distributions', subtopic:'Normal / Gaussian Distribution & Standard Normal Table' }],
  'linear algebra':             [{ subjectId:'em', subjectName:'Engineering Mathematics', topicId:'em_la_mat', topicName:'Matrices, Determinants & System of Linear Equations', subtopic:'System of Linear Equations (Ax = B, Ax = 0)' }],
  'lu decomposition':           [{ subjectId:'em', subjectName:'Engineering Mathematics', topicId:'em_la_lu', topicName:'LU Decomposition & Vector Spaces', subtopic:'LU Decomposition (Doolittle & Crout Methods)' }],
  'vector space':               [{ subjectId:'em', subjectName:'Engineering Mathematics', topicId:'em_la_lu', topicName:'LU Decomposition & Vector Spaces', subtopic:'Vector Spaces, Subspaces & Linear Span' }],
  'mean value theorem':         [{ subjectId:'em', subjectName:'Engineering Mathematics', topicId:'em_calc_maxmin', topicName:'Maxima, Minima & Mean Value Theorems', subtopic:"Rolle's Theorem & Lagrange's Mean Value Theorem" }],
  "rolle's theorem":            [{ subjectId:'em', subjectName:'Engineering Mathematics', topicId:'em_calc_maxmin', topicName:'Maxima, Minima & Mean Value Theorems', subtopic:"Rolle's Theorem & Lagrange's Mean Value Theorem" }],
  'taylor series':              [{ subjectId:'em', subjectName:'Engineering Mathematics', topicId:'em_calc_maxmin', topicName:'Maxima, Minima & Mean Value Theorems', subtopic:"Cauchy's Mean Value Theorem & Taylor Series" }],
  "l'hopital":                  [{ subjectId:'em', subjectName:'Engineering Mathematics', topicId:'em_calc_lim', topicName:'Limits, Continuity & Differentiability', subtopic:"L'Hôpital's Rule & Standard Expansions" }],
  'integration by parts':       [{ subjectId:'em', subjectName:'Engineering Mathematics', topicId:'em_calc_int', topicName:'Definite & Indefinite Integrals', subtopic:'Integration by Parts & Substitution' }]
};

/**
 * Look up a user query in the keyword map.
 * Returns array of matches (may be 0, 1, or many for conflict detection).
 */
export function lookupKeyword(text) {
  if (!text || text.trim().length < 2) return [];
  const key = text.toLowerCase().trim();
  
  // Direct exact match
  if (TOPIC_KEYWORD_MAP[key]) return TOPIC_KEYWORD_MAP[key];
  
  // Substring match: check if any map key is contained in the text
  const matches = [];
  const seenKeys = new Set();
  
  // Sort by length descending so longer phrases match first
  const sortedKeys = Object.keys(TOPIC_KEYWORD_MAP).sort((a, b) => b.length - a.length);
  
  for (const mapKey of sortedKeys) {
    if (key.includes(mapKey) && mapKey.length >= 2) {
      const entries = TOPIC_KEYWORD_MAP[mapKey];
      for (const entry of entries) {
        const uniqueKey = `${entry.subjectId}::${entry.topicId}::${entry.subtopic}`;
        if (!seenKeys.has(uniqueKey)) {
          seenKeys.add(uniqueKey);
          matches.push({ ...entry, matchedKeyword: mapKey });
        }
      }
      if (matches.length > 0) break; // Stop at first (longest) matching key
    }
  }
  
  return matches;
}
