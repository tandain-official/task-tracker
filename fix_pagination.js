const fs = require('fs');
let content = fs.readFileSync('src/pages/AdminDashboard.jsx', 'utf8');

// 1. Add imports
content = content.replace(
  'Building, Users, Activity, Settings, BarChart2, Plus, Edit, FileText, LayoutDashboard, LogOut, Search, Filter',
  'Building, Users, Activity, Settings, BarChart2, Plus, Edit, FileText, LayoutDashboard, LogOut, Search, Filter, ChevronLeft, ChevronRight, ChevronDown'
);

// 2. Add state
const stateReplacement = `  const [activeTab, setActiveTab] = useState('dashboard');

  const [clientsPage, setClientsPage] = useState(1);
  const [clientsPerPage, setClientsPerPage] = useState(10);
  const [usersPage, setUsersPage] = useState(1);
  const [usersPerPage, setUsersPerPage] = useState(10);

  const getPageNumbers = (currentPage, totalPages) => {
    const pages = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      if (currentPage <= 4) {
        pages.push(1, 2, 3, 4, 5, '...', totalPages);
      } else if (currentPage >= totalPages - 3) {
        pages.push(1, '...', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
      } else {
        pages.push(1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages);
      }
    }
    return pages;
  };`;
content = content.replace("  const [activeTab, setActiveTab] = useState('dashboard');", stateReplacement);

// 3. Add derived state and helper before return
const derivedStateAndHelper = `  const totalClientsPages = Math.ceil(clients.length / clientsPerPage);
  const paginatedClients = clients.slice((clientsPage - 1) * clientsPerPage, clientsPage * clientsPerPage);

  const totalUsersPages = Math.ceil(usersList.length / usersPerPage);
  const paginatedUsers = usersList.slice((usersPage - 1) * usersPerPage, usersPage * usersPerPage);

  const renderPagination = (currentPage, totalPages, itemsPerPage, totalItems, setPage, setItemsPerPage) => {
    if (totalPages <= 1) return null;
    return (
      <div style={{ flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 8px', marginTop: '16px', borderTop: '1px solid var(--border-color)', background: 'transparent' }}>
        <div style={{display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--text-secondary)'}}>
          <span>Showing</span>
          <div style={{height: '38px', boxSizing: 'border-box', background: 'white', borderRadius: '12px', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', padding: '0 12px', position: 'relative'}}>
            <select value={itemsPerPage} onChange={(e) => {setItemsPerPage(Number(e.target.value)); setPage(1);}} style={{fontSize: '13px', background: 'transparent', border: 'none', outline: 'none', cursor: 'pointer', color: 'var(--text-primary)', fontWeight: '600', paddingRight: '16px', appearance: 'none', WebkitAppearance: 'none', boxShadow: 'none', position: 'relative', zIndex: 1}}>
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
            <ChevronDown size={14} color="var(--text-primary)" style={{position: 'absolute', right: '12px', zIndex: 0, pointerEvents: 'none'}} />
          </div>
          <span>of {totalItems} results</span>
        </div>
        <div style={{display: 'flex', gap: '8px'}}>
            <button className="btn-icon" onClick={() => setPage(Math.max(1, currentPage - 1))} disabled={currentPage === 1} style={{opacity: currentPage === 1 ? 0.5 : 1, width: '32px', height: '32px'}}>
              <ChevronLeft size={16} />
            </button>
            <div style={{display: 'flex', alignItems: 'center', gap: '4px'}}>
              {getPageNumbers(currentPage, totalPages).map((page, idx) => (
                page === '...' ? (
                  <div key={\`ellipsis-\${idx}\`} style={{color: 'var(--text-secondary)', padding: '0 4px', display: 'flex', alignItems: 'center'}}>...</div>
                ) : (
                  <button key={page} onClick={() => setPage(page)} style={{
                    width: '32px', height: '32px', borderRadius: '8px', 
                    border: '1px solid transparent',
                    background: page === currentPage ? 'rgba(59,130,246,0.1)' : 'transparent',
                    color: page === currentPage ? 'var(--accent-dark)' : 'var(--text-secondary)',
                    fontSize: '13px', fontWeight: page === currentPage ? '600' : '500',
                    cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    transition: 'all 0.2s'
                  }}>
                    {page}
                  </button>
                )
              ))}
            </div>
            <button className="btn-icon" onClick={() => setPage(Math.min(totalPages, currentPage + 1))} disabled={currentPage === totalPages} style={{opacity: currentPage === totalPages ? 0.5 : 1, width: '32px', height: '32px'}}>
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
    );
  };

  return (`;
content = content.replace('  return (', derivedStateAndHelper);

// 4. Replace clients.map with paginatedClients.map (2 occurrences)
content = content.replace(/clients\.map/g, 'paginatedClients.map');
// Update the border index logic
content = content.replace(/idx === clients\.length - 1/g, 'idx === paginatedClients.length - 1');

// 5. Replace usersList.map with paginatedUsers.map
content = content.replace(/usersList\.map/g, 'paginatedUsers.map');
content = content.replace(/idx === usersList\.length - 1/g, 'idx === paginatedUsers.length - 1');

// 6. Insert renderPagination calls at the end of each table list container
content = content.replace(
  /                  \}\)\)\}\n                <\/div>\n              <\/div>\n            <\/div>/g,
  \`                  }))}
                </div>
              </div>
            </div>
            {renderPagination(clientsPage, totalClientsPages, clientsPerPage, clients.length, setClientsPage, setClientsPerPage)}\`
);

content = content.replace(
  /                  \}\)\)\}\n              <\/div>\n            <\/div>\n          <\/div>/g,
  \`                  }))}
              </div>
            </div>
            {renderPagination(usersPage, totalUsersPages, usersPerPage, usersList.length, setUsersPage, setUsersPerPage)}
          </div>\`
);

fs.writeFileSync('src/pages/AdminDashboard.jsx', content);
