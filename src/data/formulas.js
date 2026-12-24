export const GATE_FORMULA_SHEETS = [
  {
    subject: "Computer Organization & Architecture",
    subjectId: "coa",
    cards: [
      {
        title: "Pipeline Speedup & Efficiency",
        formula: "Speedup (S) = (n * non_pipeline_time) / (k + n - 1) * t_cycle\nMax Theoretical Speedup = k (number of stages)\nEfficiency (η) = Speedup / k",
        notes: "When stall cycles are present: Clock Cycles per Instruction (CPI) = 1 + Stalls per instruction."
      },
      {
        title: "Cache Memory Size & Tag Calculation",
        formula: "Total Blocks = Cache Size / Block Size\nNumber of Sets = Cache Size / (Block Size * Associativity)\nTag Bits = Main Memory Address Bits - (Set Offset + Word Offset)",
        notes: "Direct Mapped is 1-way Set Associative. Fully Associative has only 1 set (0 set bits)."
      },
      {
        title: "Effective Memory Access Time (EMAT)",
        formula: "EMAT = h * T_cache + (1 - h) * (T_cache + T_main_memory)\nWith TLB: EMAT = h_tlb * (T_tlb + T_mem) + (1 - h_tlb) * (T_tlb + (Levels + 1) * T_mem)",
        notes: "Levels = levels of page tables (e.g. 2-level paging has 2 lookups + 1 data fetch)."
      }
    ]
  },
  {
    subject: "Operating Systems",
    subjectId: "os",
    cards: [
      {
        title: "Disk Scheduling & Cylinders",
        formula: "Average Seek Time = Total Head Movements * Track-to-Track Seek Time / Number of Requests",
        notes: "SCAN changes direction only at boundaries; LOOK changes direction at the last pending request in that direction."
      },
      {
        title: "Page Table Size Calculation",
        formula: "Number of Pages = Virtual Address Space / Page Size\nPage Table Size = Number of Pages * Page Table Entry (PTE) Size",
        notes: "In multi-level paging, page table at each level fits exactly into one page frame."
      },
      {
        title: "Banker's Safety Condition",
        formula: "Need[i][j] = Max[i][j] - Allocation[i][j]\nProcess can be granted resources if: Need[i] <= Available",
        notes: "Deadlock-free if at least one safe sequence of execution exists for all processes."
      }
    ]
  },
  {
    subject: "Algorithms & Data Structures",
    subjectId: "algo",
    cards: [
      {
        title: "Master's Theorem for Divide & Conquer",
        formula: "T(n) = a*T(n/b) + Θ(n^k * log^p(n))\nLet c = log_b(a):\n1. If c > k: T(n) = Θ(n^c)\n2. If c = k: T(n) = Θ(n^k * log^(p+1)(n)) [for p >= 0]\n3. If c < k: T(n) = Θ(n^k)",
        notes: "Crucial for Merge Sort (a=2, b=2, k=1 -> O(n log n)), Binary Search (a=1, b=2, k=0 -> O(log n))."
      },
      {
        title: "Binary Tree Properties",
        formula: "Max nodes in binary tree of height h: 2^(h+1) - 1\nNumber of leaf nodes in binary tree: L = n_2 + 1 (where n_2 is nodes of degree 2)\nNumber of binary search trees with n distinct keys: Catalan(n) = (2n)! / ((n+1)! * n!)",
        notes: "Catalan numbers: 1, 1, 2, 5, 14, 42, 132 for n = 0, 1, 2, 3, 4, 5, 6."
      }
    ]
  },
  {
    subject: "Computer Networks",
    subjectId: "cn",
    cards: [
      {
        title: "Sliding Window Protocol Efficiency",
        formula: "Propagation Delay (Tp) = Distance / Speed of propagation\nTransmission Delay (Tt) = Packet Size / Bandwidth\nParameter 'a' = Tp / Tt\nEfficiency (Stop-and-Wait) = 1 / (1 + 2a)\nEfficiency (Go-Back-N, window W) = W / (1 + 2a) [capped at 100%]\nEfficiency (Selective Repeat, window W) = W / (1 + 2a) [capped at 100%]",
        notes: "Minimum sequence numbers: GBN needs W + 1. Selective Repeat needs 2*W."
      },
      {
        title: "Subnetting & Host Formula",
        formula: "Usable Hosts = 2^(Host bits) - 2\nUsable Subnets = 2^(Subnet bits)\nNetwork address: bitwise AND of IP and Subnet Mask",
        notes: "Remember to subtract 2 for network address (all 0s) and directed broadcast address (all 1s)."
      },
      {
        title: "TCP Congestion Control Stages",
        formula: "1. Slow Start: CWND doubles every RTT (CWND = CWND * 2)\n2. Congestion Avoidance: CWND increases by 1 MSS every RTT\n3. On 3 Duplicate ACKs: ssthresh = CWND/2, CWND = ssthresh + 3 (Fast Recovery)\n4. On Timeout: ssthresh = CWND/2, CWND = 1 MSS",
        notes: "Slow start transitions to congestion avoidance when CWND >= ssthresh."
      }
    ]
  },
  {
    subject: "Databases (DBMS)",
    subjectId: "dbms",
    cards: [
      {
        title: "Normal Forms Quick Decision Rule",
        formula: "1NF: All attribute values atomic\n2NF: 1NF + No partial dependencies (No Proper Subkey -> Non-Prime)\n3NF: 2NF + For every X -> Y, either X is Superkey OR Y is Prime\nBCNF: For every non-trivial X -> Y, X must be a Superkey",
        notes: "3NF is always dependency preserving and lossless. BCNF is always lossless but may lose functional dependencies."
      },
      {
        title: "B+ Tree Indexing Node Capacity",
        formula: "Order of Node = p (max pointer count)\nMax keys in internal node = p - 1\nInternal Node: p * (child_ptr_size) + (p - 1) * (key_size) <= Block Size\nLeaf Node: (Record_ptr_size + Key_size) * k + Next_leaf_ptr <= Block Size",
        notes: "Root node can have a minimum of 2 children. Other internal nodes have at least ceil(p/2) children."
      }
    ]
  }
];
