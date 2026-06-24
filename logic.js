
function isValid(entry) {
  const trimmed = entry.trim();
  
  return /^[A-Z]->[A-Z]$/.test(trimmed) && trimmed[0] !== trimmed[3];
}


function processData(data) {
  const invalidEntries = [];
  const duplicateEdges = [];
  const seenEdges = new Set();         
  const validEdges = [];               
  const childParentMap = new Map();    

  
  for (const raw of data) {
    const entry = typeof raw === "string" ? raw.trim() : String(raw).trim();

    if (!isValid(entry)) {
      invalidEntries.push(String(raw)); 
      continue;
    }

    if (seenEdges.has(entry)) {
      
      if (!duplicateEdges.includes(entry)) {
        duplicateEdges.push(entry);
      }
      continue;
    }

    seenEdges.add(entry);
    validEdges.push(entry);
  }

  
  const adjacency = new Map();  
  const hasParent = new Set();  

  for (const edge of validEdges) {
    const [parent, child] = edge.split("->").map(s => s.trim());

    
    if (childParentMap.has(child)) {
      continue;
    }

    childParentMap.set(child, parent);
    hasParent.add(child);

    if (!adjacency.has(parent)) adjacency.set(parent, []);
    adjacency.get(parent).push(child);
  }

 
  const allNodes = new Set();
  for (const [parent, children] of adjacency) {
    allNodes.add(parent);
    children.forEach(c => allNodes.add(c));
  }

 
  const parent = {};
  for (const node of allNodes) parent[node] = node;

  function find(x) {
    if (parent[x] !== x) parent[x] = find(parent[x]);
    return parent[x];
  }

  function union(x, y) {
    const px = find(x), py = find(y);
    if (px !== py) {
      
      if (px < py) parent[py] = px;
      else parent[px] = py;
    }
  }

  
  for (const edge of validEdges) {
    const [p, c] = edge.split("->").map(s => s.trim());
    union(p, c);
  }

  
  const components = new Map();
  for (const node of allNodes) {
    const root = find(node);
    if (!components.has(root)) components.set(root, new Set());
    components.get(root).add(node);
  }

  
  const hierarchies = [];

  for (const [, nodeSet] of components) {
    const nodes = [...nodeSet];

    
    const compRoots = nodes.filter(n => !hasParent.has(n));

    let hasCycle = false;

    
    function detectCycle(startNodes) {
      const visited = new Set();
      const stack = new Set();

      function dfs(node) {
        visited.add(node);
        stack.add(node);
        for (const child of (adjacency.get(node) || [])) {
          if (!visited.has(child)) {
            if (dfs(child)) return true;
          } else if (stack.has(child)) {
            return true;
          }
        }
        stack.delete(node);
        return false;
      }

      for (const n of startNodes) {
        if (!visited.has(n) && dfs(n)) return true;
      }
      return false;
    }

    
    let treeRoot;
    if (compRoots.length === 0) {
      
      treeRoot = [...nodes].sort()[0];
      hasCycle = true;
    } else {
      treeRoot = [...compRoots].sort()[0]; 
      hasCycle = detectCycle(compRoots);
    }

    if (hasCycle) {
      hierarchies.push({
        root: treeRoot,
        tree: {},
        has_cycle: true,
      });
    } else {
      
      function buildTree(node) {
        const children = adjacency.get(node) || [];
        const obj = {};
        for (const child of children) {
          obj[child] = buildTree(child);
        }
        return obj;
      }

     
      function calcDepth(node) {
        const children = adjacency.get(node) || [];
        if (children.length === 0) return 1;
        return 1 + Math.max(...children.map(calcDepth));
      }

      const tree = { [treeRoot]: buildTree(treeRoot) };
      const depth = calcDepth(treeRoot);

      hierarchies.push({
        root: treeRoot,
        tree,
        depth,
      });
    }
  }

 
  const nonCyclic = hierarchies.filter(h => !h.has_cycle);
  const cyclic = hierarchies.filter(h => h.has_cycle);

  let largestTreeRoot = "";
  if (nonCyclic.length > 0) {
   
    const maxDepth = Math.max(...nonCyclic.map(h => h.depth));
    const candidates = nonCyclic.filter(h => h.depth === maxDepth);
    candidates.sort((a, b) => a.root.localeCompare(b.root));
    largestTreeRoot = candidates[0].root;
  }

  const summary = {
    total_trees: nonCyclic.length,
    total_cycles: cyclic.length,
    largest_tree_root: largestTreeRoot,
  };

  return { hierarchies, invalidEntries, duplicateEdges, summary };
}

module.exports = { processData };
