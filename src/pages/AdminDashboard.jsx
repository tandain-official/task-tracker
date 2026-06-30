import React, { useState, useEffect, useRef } from 'react';
import { 
  Building, Users, Activity, Settings, BarChart2, Plus, Edit, FileText, LayoutDashboard, LogOut, Search, Filter, ChevronLeft, ChevronRight, ChevronDown, TrendingUp, Star, Globe, ShieldCheck, CheckCircle2, Target, Trophy, Award, MoreHorizontal, Scale, History, Shield, Trash2
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import '../App.css';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [showClientModal, setShowClientModal] = useState(false);
  const [editingClient, setEditingClient] = useState(null);
  const [showUserModal, setShowUserModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [userAssignments, setUserAssignments] = useState([{ client: '', role: '' }]);
  const [selectedClients, setSelectedClients] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [selectedRoles, setSelectedRoles] = useState([]);
  const [activeTab, setActiveTab] = useState('dashboard');
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
    
    // Reset checklists
    setSelectedClients([]);
    setSelectedUsers([]);
    setSelectedRoles([]);
    
    // Reset searches and filters
    setClientSearch('');
    setClientTierFilter('All');
    setClientStatusFilter('All');
    setClientsPage(1);
    
    setUserSearch('');
    setUserRoleFilter('All');
    setUserStatusFilter('All');
    setUsersPage(1);
    
    setRoleSearch('');
    setRolesPage(1);
  }, [activeTab]);

  const [clientsPage, setClientsPage] = useState(1);
  const [clientsPerPage, setClientsPerPage] = useState(10);
  const [usersPage, setUsersPage] = useState(1);
  const [usersPerPage, setUsersPerPage] = useState(10);
  const [rolesPage, setRolesPage] = useState(1);
  const [rolesPerPage, setRolesPerPage] = useState(10);
  const [timeFilter, setTimeFilter] = useState('This Week');
  const [showTaskFilter, setShowTaskFilter] = useState(false);
  const [showTeamStatsSettings, setShowTeamStatsSettings] = useState(false);
  const [visibleTeamRoles, setVisibleTeamRoles] = useState(['Developer', 'QA', 'Project Manager']);
  
  const [clientSearch, setClientSearch] = useState('');
  const [userSearch, setUserSearch] = useState('');
  const [roleSearch, setRoleSearch] = useState('');

  // Dropdown states
  const [showClientFilter, setShowClientFilter] = useState(false);
  const [showUserFilter, setShowUserFilter] = useState(false);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [editingRole, setEditingRole] = useState(null);

  // Filter values
  const [clientTierFilter, setClientTierFilter] = useState('All');
  const [clientStatusFilter, setClientStatusFilter] = useState('All');
  const [userRoleFilter, setUserRoleFilter] = useState('All');
  const [userStatusFilter, setUserStatusFilter] = useState('All');

  // Database States
  const [clients, setClients] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [rolesList, setRolesList] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);
  const [taskData, setTaskData] = useState({
    'Today': { completed: 0, total: 0 },
    'This Week': { completed: 0, total: 0 },
    'This Month': { completed: 0, total: 0 },
    'All Time': { completed: 0, total: 0 },
    'Custom Date': { completed: 0, total: 0 }
  });

  const fetchData = async () => {
    try {
      const { data: clientsData } = await supabase.from('clients').select('*');
      if (clientsData) setClients(clientsData.map(c => ({
        id: c.id,
        name: c.name,
        tier: c.tier,
        tenants: c.tenants_count,
        users: c.users_count,
        status: c.status,
        logo_url: c.logo_url
      })));

      const { data: rolesData } = await supabase.from('roles').select('*');
      if (rolesData) setRolesList(rolesData.map(r => ({
        id: r.id,
        name: r.name,
        description: r.description,
        permissionsList: r.permissions_list || [],
        users: 0 
      })));

      const { data: usersData } = await supabase.from('users_list').select('*, roles(name), clients(name)');
      if (usersData) {
        setUsersList(usersData.map(u => ({
          id: u.id,
          name: u.name,
          email: u.email,
          role: u.roles?.name || 'Unknown',
          client: u.clients?.name || 'Unknown',
          status: u.status
        })));
      }

      const { data: actData } = await supabase.from('activities').select('*, users_list(name), clients(name)').order('created_at', { ascending: false }).limit(10);
      if (actData) {
        setRecentActivities(actData.map((a) => ({
          id: a.id,
          client: a.clients?.name || 'Unknown',
          initial: (a.users_list?.name || 'U')[0],
          activity: a.activity_desc,
          user: a.users_list?.name || 'System',
          time: new Date(a.created_at).toLocaleDateString(),
          status: a.status,
          color: a.color || '#94a3b8'
        })));
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Task Progress Logic (Mocked based on filter)
  const rawCompleted = taskData[timeFilter].completed;
  const rawTotal = taskData[timeFilter].total;
  
  const formatNumber = (num) => num >= 1000 ? (num / 1000).toFixed(1) + 'k' : num;
  const taskCompletedCount = formatNumber(rawCompleted);
  const taskTotalCount = formatNumber(rawTotal);
  
  const taskCompletedPercentage = rawTotal > 0 ? Math.round((rawCompleted / rawTotal) * 100) : 0;
  
  const getProgressColor = (percent) => {
    if (percent < 40) return '#ef4444'; // Red (Poor)
    if (percent < 75) return '#f59e0b'; // Orange (Satisfactory)
    return '#10b981'; // Green (Excellent)
  };
  const getProgressClassification = (percent) => {
    if (percent < 40) return 'Poor';
    if (percent < 75) return 'Satisfactory';
    return 'Excellent';
  };
  
  const taskProgressColor = getProgressColor(taskCompletedPercentage);
  const progressClassification = getProgressClassification(taskCompletedPercentage);

  const rawRemaining = rawTotal - rawCompleted;
  const pendingCount = Math.round(rawRemaining * (15 / 80));
  const inProgressCount = Math.round(rawRemaining * (30 / 80));
  const inReviewCount = Math.round(rawRemaining * (25 / 80));
  const unresolvedCount = rawRemaining - (pendingCount + inProgressCount + inReviewCount);

  const highPriorityCount = Math.round(rawTotal * 0.2);
  const mediumPriorityCount = Math.round(rawTotal * 0.36);
  const lowPriorityCount = rawTotal - highPriorityCount - mediumPriorityCount;

  const fPending = formatNumber(pendingCount);
  const fInProgress = formatNumber(inProgressCount);
  const fInReview = formatNumber(inReviewCount);
  const fUnresolved = formatNumber(unresolvedCount);
  const fHigh = formatNumber(highPriorityCount);
  const fMedium = formatNumber(mediumPriorityCount);
  const fLow = formatNumber(lowPriorityCount);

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
  };



  const filteredClients = clients.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(clientSearch.toLowerCase());
    const matchesTier = clientTierFilter === 'All' || c.tier === clientTierFilter;
    const matchesStatus = clientStatusFilter === 'All' || c.status === clientStatusFilter;
    return matchesSearch && matchesTier && matchesStatus;
  });
  const totalClientsPages = Math.ceil(filteredClients.length / clientsPerPage);
  const paginatedClients = filteredClients.slice((clientsPage - 1) * clientsPerPage, clientsPage * clientsPerPage);

  const filteredUsers = usersList.filter(u => {
    const matchesSearch = u.name.toLowerCase().includes(userSearch.toLowerCase()) || u.email.toLowerCase().includes(userSearch.toLowerCase());
    const matchesRole = userRoleFilter === 'All' || u.role === userRoleFilter;
    const matchesStatus = userStatusFilter === 'All' || u.status === userStatusFilter;
    return matchesSearch && matchesRole && matchesStatus;
  });
  const totalUsersPages = Math.ceil(filteredUsers.length / usersPerPage);
  const paginatedUsers = filteredUsers.slice((usersPage - 1) * usersPerPage, usersPage * usersPerPage);



  const filteredRoles = rolesList.filter(r => r.name.toLowerCase().includes(roleSearch.toLowerCase()));
  const totalRolesPages = Math.ceil(filteredRoles.length / rolesPerPage);
  const paginatedRoles = filteredRoles.slice((rolesPage - 1) * rolesPerPage, rolesPage * rolesPerPage);

  const renderPagination = (currentPage, totalPages, itemsPerPage, totalItems, setPage, setItemsPerPage) => {
    return (
      <div style={{ flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 24px', margin: '0 -24px -24px -24px', position: 'sticky', bottom: '-24px', zIndex: 10, borderTop: '1px solid var(--border-color)', background: 'white', borderBottomLeftRadius: '24px', borderBottomRightRadius: '24px' }}>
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
                  <div key={`ellipsis-${idx}`} style={{color: 'var(--text-secondary)', padding: '0 4px', display: 'flex', alignItems: 'center'}}>...</div>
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

  const [touchStart, setTouchStart] = useState(null);
  const [touchEnd, setTouchEnd] = useState(null);

  const handleTouchStart = (e) => {
    if (e.targetTouches.length === 1) {
      setTouchStart(e.targetTouches[0].clientX);
      setTouchEnd(null);
    }
  };

  const handleTouchMove = (e) => {
    if (e.targetTouches.length === 1) {
      setTouchEnd(e.targetTouches[0].clientX);
    }
  };

  const handleTouchEnd = (e) => {
    if (!touchStart || !touchEnd) return;
    
    let node = e.target;
    let canScrollLeft = false;
    let canScrollRight = false;
    
    while (node && node !== e.currentTarget) {
      if (node.scrollWidth > node.clientWidth) {
        const style = window.getComputedStyle(node);
        if (style.overflowX === 'auto' || style.overflowX === 'scroll') {
          if (node.scrollLeft > 0) canScrollLeft = true;
          if (Math.ceil(node.scrollLeft) < node.scrollWidth - node.clientWidth) canScrollRight = true;
          break;
        }
      }
      node = node.parentNode;
    }

    const distance = touchStart - touchEnd;
    const minSwipeDistance = 50;
    
    if (distance > minSwipeDistance) {
      if (canScrollRight) { setTouchStart(null); setTouchEnd(null); return; }
      if (activeTab === 'clients') setClientsPage(p => Math.min(totalClientsPages, p + 1));
      if (activeTab === 'users') setUsersPage(p => Math.min(totalUsersPages, p + 1));
      if (activeTab === 'roles') setRolesPage(p => Math.min(totalRolesPages, p + 1));
    }
    
    if (distance < -minSwipeDistance) {
      if (canScrollLeft) { setTouchStart(null); setTouchEnd(null); return; }
      if (activeTab === 'clients') setClientsPage(p => Math.max(1, p - 1));
      if (activeTab === 'users') setUsersPage(p => Math.max(1, p - 1));
      if (activeTab === 'roles') setRolesPage(p => Math.max(1, p - 1));
    }
    
    setTouchStart(null);
    setTouchEnd(null);
  };

  const wheelAccumulator = useRef(0);
  const lastWheelTime = useRef(Date.now());
  const lastPageTurnTime = useRef(0);

  const handleWheel = (e) => {
    // Ignore tiny scroll events to cut off trackpad momentum tail early
    if (Math.abs(e.deltaX) < 4 && Math.abs(e.deltaY) < 4) return;

    const now = Date.now();
    
    // Reset accumulator if there's a pause (end of swipe)
    if (now - lastWheelTime.current > 150) {
      wheelAccumulator.current = 0;
    }
    
    lastWheelTime.current = now;

    // Only process horizontal scroll
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
      // Prevent multiple page turns within 500ms
      if (now - lastPageTurnTime.current < 500) {
        wheelAccumulator.current = 0;
        return;
      }

      let node = e.target;
      let canScrollLeft = false;
      let canScrollRight = false;
      
      while (node && node !== e.currentTarget) {
        if (node.scrollWidth > node.clientWidth) {
          const style = window.getComputedStyle(node);
          if (style.overflowX === 'auto' || style.overflowX === 'scroll') {
            if (node.scrollLeft > 0) canScrollLeft = true;
            if (Math.ceil(node.scrollLeft) < node.scrollWidth - node.clientWidth) canScrollRight = true;
            break;
          }
        }
        node = node.parentNode;
      }

      if (e.deltaX > 0 && canScrollRight) return;
      if (e.deltaX < 0 && canScrollLeft) return;

      wheelAccumulator.current += e.deltaX;

      // Threshold for changing page via trackpad
      if (Math.abs(wheelAccumulator.current) > 200) {
        if (wheelAccumulator.current > 0) {
          // Swipe left (next page)
          if (activeTab === 'clients') setClientsPage(p => Math.min(totalClientsPages, p + 1));
          if (activeTab === 'users') setUsersPage(p => Math.min(totalUsersPages, p + 1));
          if (activeTab === 'roles') setRolesPage(p => Math.min(totalRolesPages, p + 1));
        } else {
          // Swipe right (prev page)
          if (activeTab === 'clients') setClientsPage(p => Math.max(1, p - 1));
          if (activeTab === 'users') setUsersPage(p => Math.max(1, p - 1));
          if (activeTab === 'roles') setRolesPage(p => Math.max(1, p - 1));
        }
        
        wheelAccumulator.current = 0;
        lastPageTurnTime.current = now; // Lock until 500ms has passed
      }
    } else {
      wheelAccumulator.current = 0;
    }
  };

  return (
    <div className="app-container">
      {/* Sidebar */}
      <aside className="sidebar glass-panel">
        <div className="brand">
          <div className="brand-icon" style={{ background: 'white', border: '1px solid var(--border-color)' }}>
            <Activity size={20} color="#0f172a" />
          </div>
          <div>
            <div style={{fontSize: '18px', fontWeight: 'bold'}}>Tandain</div>
          </div>
        </div>

        <div className="nav-section" style={{marginTop: '24px'}}>
          <div className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`} onClick={() => setActiveTab('dashboard')} style={{cursor: 'pointer'}}><LayoutDashboard size={18} /> Dashboard</div>
          <div className={`nav-item ${activeTab === 'clients' ? 'active' : ''}`} onClick={() => setActiveTab('clients')} style={{cursor: 'pointer'}}><Building size={18} /> Clients</div>
          <div className={`nav-item ${activeTab === 'users' ? 'active' : ''}`} onClick={() => setActiveTab('users')} style={{cursor: 'pointer'}}><Users size={18} /> Users</div>
          <div className={`nav-item ${activeTab === 'roles' ? 'active' : ''}`} onClick={() => setActiveTab('roles')} style={{cursor: 'pointer'}}><Shield size={18} /> Roles</div>
        </div>
        
        <div style={{marginTop: 'auto', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px', padding: '0 12px'}}>
           <div className={`nav-item settings-item ${activeTab === 'settings' ? 'active' : ''}`} onClick={() => setActiveTab('settings')} style={{cursor: 'pointer', flex: 1, margin: 0, justifyContent: 'center', padding: '12px 4px', fontSize: '13px', gap: '6px'}}><Settings size={16} /> Settings</div>
           <div style={{width: '1px', height: '24px', background: 'var(--border-color)', flexShrink: 0}}></div>
           <div className="nav-item logout-item" onClick={() => navigate('/login')} style={{cursor: 'pointer', flex: 1, margin: 0, justifyContent: 'center', padding: '12px 4px', fontSize: '13px', gap: '6px'}}><LogOut size={16} /> Logout</div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        
        <div className="topbar">
          <div>
            <h1 style={{fontSize: '20px', fontWeight: '600', color: 'var(--text-primary)', lineHeight: '1.2'}}>
              {activeTab === 'dashboard' && 'Super Admin Dashboard'}
              {activeTab === 'clients' && 'Client Management'}
              {activeTab === 'users' && 'User Management'}
              {activeTab === 'roles' && 'Role Management'}
              {activeTab === 'settings' && 'System Settings'}
            </h1>
            {activeTab === 'dashboard' && <p style={{color: 'var(--text-secondary)', fontSize: '13px', marginTop: '4px'}}>System Overview</p>}
          </div>
          <div className="flex-center" style={{gap: '24px'}}>
            


            <div style={{width: '1px', height: '32px', background: 'var(--border-color)'}}></div>
            <div style={{display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer'}}>
              <div style={{textAlign: 'right'}}>
                <div style={{fontSize: '14px', color: 'var(--text-primary)', fontWeight: '600', lineHeight: '1.2'}}>John Doe</div>
                <div style={{fontSize: '12px', color: 'var(--text-secondary)'}}>Super Admin</div>
              </div>
              <img src="https://i.pravatar.cc/100?img=11" alt="Admin" style={{width: 36, height: 36, borderRadius: '50%', objectFit: 'cover'}} />
            </div>
          </div>
        </div>

        <div 
          ref={scrollRef}
          className={`scrollable-content ${activeTab === 'dashboard' ? 'hide-scrollbar' : ''}`} 
          style={{padding: '24px'}}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onWheel={handleWheel}
        >

        {activeTab === 'dashboard' && (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '20px', alignItems: 'stretch', height: '100%' }}>
            
            {/* Left Column Container */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', height: '100%' }}>
              
              {/* Top Row Cards */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
                {/* 3D Total Clients Premium Card (Eduplex Style) */}
                <div style={{
                  background: '#1e2030', // Elegant navy blue
                  borderRadius: '24px',
                  padding: '24px 24px',
                  width: '100%',
                  minHeight: '150px',
                  display: 'flex',
                  position: 'relative',
                  overflow: 'hidden',
                  boxShadow: '0 20px 40px rgba(0,0,0,0.2)'
                }}>
                   {/* Darker background blob (bottom left) like in reference */}
                   <div style={{position: 'absolute', bottom: '-20px', left: '-15px', width: '120px', height: '120px', background: '#161825', borderRadius: '50%', zIndex: 0}}></div>
                   
                   {/* Left Content */}
                   <div style={{ display: 'flex', flexDirection: 'column', zIndex: 2, flex: 1, position: 'relative', justifyContent: 'center' }}>
                     
                     {/* Header / Logo */}
                     <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                       <div className="live-indicator" style={{ width: '12px', height: '12px' }}></div>
                       <span style={{color: '#fff', fontSize: '13px', fontWeight: '600', letterSpacing: '0.5px'}}>Total Client</span>
                     </div>
                     
                     {/* Big Title */}
                     <div style={{ color: '#fff', fontSize: '42px', fontWeight: '800', lineHeight: '1.1', marginBottom: '4px' }}>
                       {clients.length}
                     </div>
                     
                     {/* Subtitle */}
                     <div style={{ color: '#94a3b8', fontSize: '12px', lineHeight: '1.4', maxWidth: '140px', fontWeight: '400', marginBottom: '12px', position: 'relative', zIndex: 10 }}>
                       Clients trust <br/> our service
                     </div>
                     
                     {/* View Detail Link */}
                     <div 
                       onClick={() => setActiveTab('clients')}
                       style={{
                         display: 'inline-flex',
                         alignItems: 'center',
                         gap: '4px',
                         color: '#d9f99d',
                         fontSize: '13px',
                         fontWeight: '600',
                         cursor: 'pointer',
                         width: 'fit-content',
                         opacity: '0.9',
                         transition: 'opacity 0.2s'
                       }}
                       onMouseOver={(e) => e.currentTarget.style.opacity = '1'}
                       onMouseOut={(e) => e.currentTarget.style.opacity = '0.9'}
                     >
                       View detail
                       <ChevronRight size={14} />
                     </div>
                   </div>
                   
                   {/* Right Illustration */}
                    <div style={{ position: 'absolute', right: '-10px', top: '0', bottom: '0', height: '100%', width: '180px', zIndex: 1, display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                     <img 
                       src="/professional_handshake_3d_transparent.png" 
                       alt="Illustration" 
                       style={{ 
                         width: '100%',
                         height: '95%',
                          objectFit: 'contain',
                          objectPosition: 'center right',
                          transform: 'scale(1.3) translateY(-4px)',
                          transformOrigin: 'center right'
                       }} 
                     />
                   </div>
                 </div>

                 {/* Team Stats Card */}
                 <div style={{
                   background: '#fff',
                   borderRadius: '24px',
                   padding: '24px',
                   width: '100%',
                   minHeight: '150px',
                   boxShadow: '0 4px 12px rgba(0,0,0,0.03)',
                   border: '1px solid var(--border-color)',
                   display: 'flex',
                   flexDirection: 'column',
                   justifyContent: 'flex-start'
                 }}>
                   <div style={{ width: '100%' }}>
                     <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', marginTop: '-8px' }}>
                       <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                         <Users size={18} color="#475569" strokeWidth={2.5} />
                         <div style={{ fontSize: '15px', fontWeight: '600', color: '#1e293b', letterSpacing: '0.5px' }}>Core Team Stats</div>
                       </div>
                       <div 
                         onClick={() => setShowTeamStatsSettings(!showTeamStatsSettings)}
                         onMouseOver={(e) => e.currentTarget.style.background = '#f1f5f9'}
                         onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
                         title="Configure Stats"
                         style={{ 
                         cursor: 'pointer', 
                         fontSize: '12px', 
                         fontWeight: '500', 
                         color: '#475569', 
                         border: '1px solid #e2e8f0', 
                         padding: '6px', 
                         borderRadius: '6px',
                         display: 'flex',
                         alignItems: 'center',
                         justifyContent: 'center',
                         position: 'relative',
                         transition: 'background 0.2s'
                       }}>
                         <Settings size={16} />
                         
                         {showTeamStatsSettings && (
                           <>
                           <div 
                             style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 25 }}
                             onClick={(e) => {
                                 e.stopPropagation();
                                 setShowTeamStatsSettings(false);
                             }}
                           />
                           <div style={{
                             position: 'absolute',
                             top: '100%',
                             right: 0,
                             marginTop: '12px',
                             background: 'rgba(255, 255, 255, 0.95)',
                             backdropFilter: 'blur(16px)',
                             WebkitBackdropFilter: 'blur(16px)',
                             border: '1px solid rgba(226, 232, 240, 0.8)',
                             borderRadius: '16px',
                             boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1), 0 10px 10px -5px rgba(0,0,0,0.04)',
                             zIndex: 30,
                             width: '240px',
                             padding: '0',
                             display: 'flex',
                             flexDirection: 'column',
                             cursor: 'default',
                             overflow: 'hidden'
                           }}
                           onClick={(e) => e.stopPropagation()}
                           >
                              <div style={{ padding: '16px 16px 12px 16px', borderBottom: '1px solid #f1f5f9', background: '#f8fafc', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <div style={{ padding: '8px', background: 'white', borderRadius: '10px', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
                                  <Settings size={14} color="#64748b" />
                                </div>
                                <div>
                                  <div style={{ fontSize: '13px', fontWeight: '600', color: '#1e293b' }}>Display Options</div>
                                  <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '2px' }}>Toggle roles to show</div>
                                </div>
                              </div>
                              <div style={{ padding: '8px', display: 'flex', flexDirection: 'column', gap: '2px', maxHeight: '280px', overflowY: 'auto' }}>
                                {rolesList.map(role => {
                                  const isActive = visibleTeamRoles.includes(role.name);
                                  const isDisabled = !isActive && visibleTeamRoles.length >= 3;
                                  return (
                                    <div 
                                      key={role.name}
                                      style={{ 
                                        padding: '8px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', 
                                        cursor: isDisabled ? 'not-allowed' : 'pointer', 
                                        borderRadius: '10px', transition: 'all 0.2s',
                                        opacity: isDisabled ? 0.5 : 1
                                      }}
                                      onMouseOver={(e) => { if (!isDisabled) e.currentTarget.style.background = '#f8fafc'; }}
                                      onMouseOut={(e) => { if (!isDisabled) e.currentTarget.style.background = 'transparent'; }}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        if (isDisabled) return;
                                        setVisibleTeamRoles(prev => {
                                          if (prev.includes(role.name)) return prev.filter(r => r !== role.name);
                                          if (prev.length >= 3) return prev;
                                          return [...prev, role.name];
                                        });
                                      }}
                                    >
                                      <span style={{ fontSize: '13px', color: isActive ? '#0f172a' : '#64748b', fontWeight: isActive ? '500' : '400', transition: 'all 0.2s' }}>{role.name}</span>
                                      {/* Toggle Switch */}
                                      <div style={{ 
                                        width: '32px', 
                                        height: '18px', 
                                        borderRadius: '20px', 
                                        background: isActive ? '#3b82f6' : '#e2e8f0',
                                        position: 'relative',
                                        transition: 'all 0.25s ease',
                                        flexShrink: 0
                                      }}>
                                        <div style={{
                                          width: '14px',
                                          height: '14px',
                                          borderRadius: '50%',
                                          background: '#fff',
                                          position: 'absolute',
                                          top: '2px',
                                          left: isActive ? '16px' : '2px',
                                          transition: 'all 0.25s ease',
                                          boxShadow: '0 1px 2px rgba(0,0,0,0.1)'
                                        }}></div>
                                      </div>
                                    </div>
                                  )
                                })}
                              </div>
                           </div>
                           </>
                         )}
                       </div>
                     </div>
                     <div style={{ width: '100%', height: '1px', background: '#e2e8f0' }}></div>
                   </div>
                   <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', height: '100%', justifyContent: 'center', marginTop: '16px' }}>
                      {rolesList.filter(role => visibleTeamRoles.includes(role.name)).map(role => {
                        let IconComponent = Users;
                        let iconColor = "#475569";
                        if (role.name === 'Developer') { IconComponent = Users; iconColor = "#4f46e5"; }
                        else if (role.name === 'QA') { IconComponent = ShieldCheck; iconColor = "#16a34a"; }
                        else if (role.name === 'Project Manager') { IconComponent = Target; iconColor = "#f59e0b"; }
                        else if (role.name === 'Super Admin') { IconComponent = Trophy; iconColor = "#dc2626"; }
                        else if (role.name === 'Client Admin') { IconComponent = Building; iconColor = "#2563eb"; }
                        else if (role.name === 'Viewer') { IconComponent = Globe; iconColor = "#64748b"; }
                        else if (role.name === 'External Auditor') { IconComponent = Scale; iconColor = "#0891b2"; }
                        
                        const displayRoleName = role.name === 'QA' ? 'Quality Assurance' : role.name;
                        
                        return (
                          <div key={role.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <IconComponent size={14} color={iconColor} />
                              </div>
                              <div style={{ fontSize: '13px', color: '#334155', fontWeight: '500' }}>{displayRoleName}</div>
                            </div>
                            <div style={{ fontSize: '13px', fontWeight: '600', color: '#1e293b' }}>
                              {usersList.filter(u => u.role === role.name).length} <span style={{ color: '#94a3b8', fontWeight: '400' }}>users</span>
                            </div>
                          </div>
                        );
                      })}
                   </div>
                 </div>
              </div>
              
              {/* Recent Activities Table */}
              <div style={{
                background: '#fff',
                borderRadius: '24px',
                padding: '24px',
                width: '100%',
                flex: 1,
                boxShadow: '0 4px 12px rgba(0,0,0,0.03)',
                border: '1px solid var(--border-color)',
                display: 'flex',
                flexDirection: 'column'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                  <div style={{ fontSize: '16px', fontWeight: '700', color: '#1e293b' }}>Recent Activities</div>
                  <History size={20} color="#94a3b8" />
                </div>
                
                <div style={{ overflowX: 'auto', flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <table style={{ width: '100%', height: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid var(--border-color)', color: '#64748b', fontWeight: '500', textAlign: 'left' }}>
                        <th style={{ padding: '0 12px 8px 0', fontWeight: '500' }}>User</th>
                        <th style={{ padding: '0 12px 8px 12px', fontWeight: '500' }}>Activity</th>
                        <th style={{ padding: '0 12px 8px 12px', fontWeight: '500', whiteSpace: 'nowrap' }}>Time</th>
                        <th style={{ padding: '0 0 8px 12px', fontWeight: '500', textAlign: 'right' }}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentActivities.map((act, index) => (
                        <tr 
                          key={act.id} 
                          style={{ 
                            borderBottom: index === recentActivities.length - 1 ? 'none' : '1px solid var(--border-color)',
                            transition: 'background 0.2s',
                          }}
                          onMouseOver={(e) => e.currentTarget.style.background = 'var(--bg-panel-hover)'}
                          onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
                        >
                          <td style={{ padding: '12px 12px 12px 0' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                              <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#f1f5f9', color: '#475569', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '600', fontSize: '12px' }}>
                                {act.user.charAt(0)}
                              </div>
                              <span style={{ fontWeight: '600', color: '#1e293b' }}>{act.user}</span>
                            </div>
                          </td>
                          <td style={{ padding: '12px 12px', color: '#475569' }}>{act.activity}</td>
                          <td style={{ padding: '12px 12px', color: '#94a3b8', whiteSpace: 'nowrap' }}>{act.time}</td>
                          <td style={{ padding: '12px 0 12px 12px', textAlign: 'right' }}>
                            <span style={{ 
                              background: `${act.color}15`, 
                              color: act.color, 
                              padding: '4px 10px', 
                              borderRadius: '20px', 
                              fontSize: '12px', 
                              fontWeight: '600',
                              display: 'inline-block'
                            }}>
                              {act.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              
            </div>

            {/* Rightmost Column Container */}
            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'flex-start', height: '100%' }}>
            
            {/* Task Completed Card (Original) */}
            <div style={{
              background: '#fff',
              borderRadius: '24px',
              padding: '24px',
              width: '100%',
              flex: 1,
              boxShadow: '0 4px 12px rgba(0,0,0,0.03)',
              border: '1px solid var(--border-color)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'flex-start'
            }}>
                <div style={{ width: '100%' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', marginTop: '-8px' }}>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                      <FileText size={18} color="#475569" strokeWidth={2.5} />
                      <div style={{ fontSize: '15px', fontWeight: '600', color: '#1e293b', letterSpacing: '0.5px' }}>Overall Tasks</div>
                    </div>
                    <div 
                      onClick={() => setShowTaskFilter(!showTaskFilter)}
                      style={{ 
                      cursor: 'pointer', 
                      fontSize: '12px', 
                      fontWeight: '500', 
                      color: '#475569', 
                      border: '1px solid #e2e8f0', 
                      padding: '6px', 
                      borderRadius: '6px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      position: 'relative'
                    }}>
                      <Filter size={16} />
                      
                      {showTaskFilter && (
                        <>
                        <div 
                          style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 25 }}
                          onClick={(e) => {
                              e.stopPropagation();
                              setShowTaskFilter(false);
                          }}
                        />
                        <div style={{
                          position: 'absolute',
                          top: '100%',
                          right: 0,
                          marginTop: '12px',
                          background: 'rgba(255, 255, 255, 0.95)',
                          backdropFilter: 'blur(16px)',
                          WebkitBackdropFilter: 'blur(16px)',
                          border: '1px solid rgba(226, 232, 240, 0.8)',
                          borderRadius: '16px',
                          boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1), 0 10px 10px -5px rgba(0,0,0,0.04)',
                          zIndex: 30,
                          width: '260px',
                          padding: '20px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '20px',
                          cursor: 'default'
                        }}
                        onClick={(e) => e.stopPropagation()}
                        >
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <label style={{ fontSize: '12px', fontWeight: '700', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Filter by</label>
                            <div style={{ position: 'relative' }}>
                              <select 
                                value={timeFilter}
                                onChange={(e) => setTimeFilter(e.target.value)}
                                style={{ 
                                  appearance: 'none',
                                  WebkitAppearance: 'none',
                                  width: '100%', 
                                  padding: '10px 14px', 
                                  border: '1px solid #e2e8f0', 
                                  borderRadius: '10px',
                                  fontSize: '13px',
                                  fontWeight: '500',
                                  color: '#0f172a',
                                  outline: 'none',
                                  background: '#fff',
                                  cursor: 'pointer',
                                  boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
                                  transition: 'all 0.2s'
                                }}
                              >
                                <option value="Today">Today</option>
                                <option value="This Week">This Week</option>
                                <option value="This Month">This Month</option>
                                <option value="All Time">All Time</option>
                                <option value="Custom Date">Custom Date</option>
                              </select>
                              <ChevronDown size={14} color="#64748b" style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                            </div>
                          </div>

                          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', opacity: timeFilter === 'Custom Date' ? 1 : 0.4, transition: 'opacity 0.3s' }}>
                            <label style={{ fontSize: '12px', fontWeight: '700', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Specific Date</label>
                            <input 
                              type="date"
                              disabled={timeFilter !== 'Custom Date'}
                              style={{ 
                                width: '100%', 
                                padding: '10px 14px', 
                                border: '1px solid #e2e8f0', 
                                borderRadius: '10px', 
                                fontSize: '13px',
                                color: timeFilter === 'Custom Date' ? '#0f172a' : '#94a3b8',
                                outline: 'none',
                                background: timeFilter === 'Custom Date' ? '#fff' : '#f8fafc',
                                cursor: timeFilter === 'Custom Date' ? 'text' : 'not-allowed',
                                boxSizing: 'border-box',
                                boxShadow: timeFilter === 'Custom Date' ? '0 1px 2px rgba(0,0,0,0.05)' : 'none',
                                transition: 'all 0.2s'
                              }} 
                            />
                          </div>
                          
                          <button
                            onClick={(e) => {
                                e.stopPropagation();
                                setShowTaskFilter(false);
                            }}
                            style={{
                              width: '100%',
                              padding: '10px',
                              background: '#0f172a',
                              color: '#fff',
                              border: 'none',
                              borderRadius: '10px',
                              fontSize: '13px',
                              fontWeight: '600',
                              cursor: 'pointer',
                              marginTop: '4px',
                              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
                              transition: 'background 0.2s'
                            }}
                            onMouseOver={(e) => e.currentTarget.style.background = '#1e293b'}
                            onMouseOut={(e) => e.currentTarget.style.background = '#0f172a'}
                          >
                            Apply Filters
                          </button>
                        </div>
                        </>
                      )}
                    </div>
                  </div>
                  <div style={{ width: '100%', height: '1px', background: '#e2e8f0' }}></div>
                  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', width: '100%', marginTop: '16px' }}>
                    {/* Semi-Circular Progress Chart (SVG) */}
                    <div style={{ position: 'relative', width: '220px', height: '110px', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', flexShrink: 0 }}>
                      <svg width="220" height="120" viewBox="0 0 220 120" style={{ position: 'absolute', top: 0, overflow: 'visible' }}>
                        <path d="M 10 110 A 100 100 0 0 1 210 110" fill="none" stroke="#f1f5f9" strokeWidth="16" strokeLinecap="round" />
                        <path 
                          d="M 10 110 A 100 100 0 0 1 210 110" 
                          fill="none" 
                          stroke={taskProgressColor} 
                          strokeWidth="16" 
                          strokeLinecap="round" 
                          strokeDasharray="314.16" 
                          strokeDashoffset={314.16 - (taskCompletedPercentage / 100) * 314.16}
                          style={{ transition: 'stroke-dashoffset 0.5s ease' }} 
                        />
                      </svg>
                      <div style={{
                        position: 'relative',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        marginBottom: '-24px'
                      }}>
                        <div style={{
                          fontSize: '48px',
                          fontWeight: '800',
                          color: taskProgressColor,
                          lineHeight: '1',
                        }}>
                          {taskCompletedPercentage}
                        </div>
                        <div style={{ fontSize: '13px', color: '#94a3b8', fontWeight: '500', marginTop: '6px' }}>
                          Completed (%)
                        </div>
                        <div style={{ fontSize: '15px', fontWeight: '700', color: taskProgressColor, marginTop: '2px' }}>
                          {progressClassification}
                        </div>
                      </div>
                    </div>
                    
                    {/* Stats Block (Stacked Vertically to solve cramped space) - TEMPORARILY HIDDEN */}
                    {/*
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', width: '100%' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <div style={{ fontSize: '13px', color: '#94a3b8', fontWeight: '500', whiteSpace: 'nowrap' }}>Performance (%)</div>
                        <div style={{ fontSize: '16px', fontWeight: '700', color: taskProgressColor }}>
                          {progressClassification}
                        </div>
                      </div>
                    </div>
                    */}
                  </div>
                </div>
                {/* Horizontal Divider */}
                <div style={{ width: '100%', height: '1px', background: '#e2e8f0', margin: '36px 0 12px 0' }}></div>

                {/* Overall Tasks Section */}
                <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <div style={{ fontSize: '13px', color: '#94a3b8', fontWeight: '500' }}>Task Breakdown</div>
                  <div style={{ fontSize: '16px', fontWeight: '700', color: '#1e293b' }}>
                    {taskTotalCount} <span style={{ color: '#94a3b8', fontWeight: '400', fontSize: '13px' }}>task</span>
                  </div>
                </div>

                {/* Bar Chart */}
                <div style={{ display: 'flex', gap: '4px', height: '14px', marginBottom: '20px' }}>
                  <div style={{ flex: rawCompleted, background: '#10b981', borderRadius: '8px' }} title={`Completed: ${taskCompletedCount}`}></div>
                  <div style={{ flex: pendingCount, background: '#94a3b8', borderRadius: '8px' }} title={`Pending: ${fPending}`}></div>
                  <div style={{ flex: inProgressCount, background: '#f59e0b', borderRadius: '8px' }} title={`In Progress: ${fInProgress}`}></div>
                  <div style={{ flex: inReviewCount, background: '#3b82f6', borderRadius: '8px' }} title={`In Review: ${fInReview}`}></div>
                  <div style={{ flex: unresolvedCount, background: '#ef4444', borderRadius: '8px' }} title={`Unresolved: ${fUnresolved}`}></div>
                </div>

                {/* Legend */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{ width: '12px', height: '12px', borderRadius: '4px', background: '#10b981' }}></div>
                      <span style={{ fontSize: '13px', color: '#334155', fontWeight: '500' }}>Completed</span>
                    </div>
                    <div style={{ fontSize: '13px', fontWeight: '600', color: '#1e293b' }}>{taskCompletedCount} <span style={{ color: '#94a3b8', fontWeight: '400' }}>task</span></div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{ width: '12px', height: '12px', borderRadius: '4px', background: '#94a3b8' }}></div>
                      <span style={{ fontSize: '13px', color: '#334155', fontWeight: '500' }}>Pending</span>
                    </div>
                    <div style={{ fontSize: '13px', fontWeight: '600', color: '#1e293b' }}>{fPending} <span style={{ color: '#94a3b8', fontWeight: '400' }}>task</span></div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{ width: '12px', height: '12px', borderRadius: '4px', background: '#f59e0b' }}></div>
                      <span style={{ fontSize: '13px', color: '#334155', fontWeight: '500' }}>In Progress</span>
                    </div>
                    <div style={{ fontSize: '13px', fontWeight: '600', color: '#1e293b' }}>{fInProgress} <span style={{ color: '#94a3b8', fontWeight: '400' }}>task</span></div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{ width: '12px', height: '12px', borderRadius: '4px', background: '#3b82f6' }}></div>
                      <span style={{ fontSize: '13px', color: '#334155', fontWeight: '500' }}>In Review</span>
                    </div>
                    <div style={{ fontSize: '13px', fontWeight: '600', color: '#1e293b' }}>{fInReview} <span style={{ color: '#94a3b8', fontWeight: '400' }}>task</span></div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{ width: '12px', height: '12px', borderRadius: '4px', background: '#ef4444' }}></div>
                      <span style={{ fontSize: '13px', color: '#334155', fontWeight: '500' }}>Unresolved</span>
                    </div>
                    <div style={{ fontSize: '13px', fontWeight: '600', color: '#1e293b' }}>{fUnresolved} <span style={{ color: '#94a3b8', fontWeight: '400' }}>task</span></div>
                  </div>

                </div>
              </div>
              
              {/* Horizontal Divider */}
              <div style={{ width: '100%', height: '1px', background: '#e2e8f0', margin: '36px 0 12px 0' }}></div>

              {/* Priority Breakdown Integrated */}
                <div>
                  <div style={{ marginBottom: '12px' }}>
                    <div style={{ fontSize: '13px', color: '#94a3b8', fontWeight: '500' }}>Priority Breakdown</div>
                  </div>

                  {/* Bar Chart */}
                  <div style={{ display: 'flex', gap: '4px', height: '14px', marginBottom: '20px' }}>
                    <div style={{ flex: highPriorityCount, background: '#ef4444', borderRadius: '8px' }} title={`High: ${fHigh}`}></div>
                    <div style={{ flex: mediumPriorityCount, background: '#f59e0b', borderRadius: '8px' }} title={`Medium: ${fMedium}`}></div>
                    <div style={{ flex: lowPriorityCount, background: '#3b82f6', borderRadius: '8px' }} title={`Low: ${fLow}`}></div>
                  </div>

                  {/* Legend */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ width: '12px', height: '12px', borderRadius: '4px', background: '#ef4444' }}></div>
                        <span style={{ fontSize: '13px', color: '#334155', fontWeight: '500' }}>High</span>
                      </div>
                      <div style={{ fontSize: '13px', fontWeight: '600', color: '#1e293b' }}>{fHigh} <span style={{ color: '#94a3b8', fontWeight: '400' }}>task</span></div>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ width: '12px', height: '12px', borderRadius: '4px', background: '#f59e0b' }}></div>
                        <span style={{ fontSize: '13px', color: '#334155', fontWeight: '500' }}>Medium</span>
                      </div>
                      <div style={{ fontSize: '13px', fontWeight: '600', color: '#1e293b' }}>{fMedium} <span style={{ color: '#94a3b8', fontWeight: '400' }}>task</span></div>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ width: '12px', height: '12px', borderRadius: '4px', background: '#3b82f6' }}></div>
                        <span style={{ fontSize: '13px', color: '#334155', fontWeight: '500' }}>Low</span>
                      </div>
                      <div style={{ fontSize: '13px', fontWeight: '600', color: '#1e293b' }}>{fLow} <span style={{ color: '#94a3b8', fontWeight: '400' }}>task</span></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

           </div>
          </>
         )}

        {activeTab === 'clients' && (
          <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
            <div style={{ position: 'sticky', top: '-24px', zIndex: 10, background: 'white', margin: '-24px -24px 0 -24px', padding: '24px 24px 0 24px' }}>
              <div className="flex-between" style={{marginBottom: '20px'}}>
                <div className="search-box" style={{width: '280px', margin: 0, background: 'white'}}>
                  <Search size={18} color="var(--text-secondary)" />
                  <input 
                    type="text" 
                    placeholder="Search clients..." 
                    value={clientSearch}
                    onChange={(e) => {
                      setClientSearch(e.target.value);
                      setClientsPage(1);
                    }}
                  />
                </div>
                <div className="flex-center" style={{gap: '12px', position: 'relative'}}>
                  {selectedClients.length > 0 && (
                    <button className="btn-secondary" style={{height: '38px', borderRadius: '12px', padding: '0 16px', display: 'flex', alignItems: 'center', color: '#ef4444', borderColor: '#fca5a5', background: '#fef2f2', fontWeight: '500', cursor: 'pointer', transition: 'all 0.2s'}} onClick={() => setSelectedClients([])}><Trash2 size={16} style={{marginRight: '6px'}}/> Delete ({selectedClients.length})</button>
                  )}
                  <button className="btn-primary" onClick={() => { setEditingClient(null); setShowClientModal(true); }} style={{height: '38px', borderRadius: '12px', padding: '0 16px', display: 'flex', alignItems: 'center'}}><Plus size={16}/> Add Client</button>
                  <div style={{ position: 'relative' }}>
                    <button 
                      className="input-group" 
                      onClick={() => setShowClientFilter(!showClientFilter)}
                      style={{padding: '0', width: '38px', height: '38px', boxSizing: 'border-box', background: (clientTierFilter !== 'All' || clientStatusFilter !== 'All') ? 'var(--accent-blue)' : 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--border-color)', borderRadius: '12px', color: (clientTierFilter !== 'All' || clientStatusFilter !== 'All') ? 'white' : 'var(--text-secondary)'}} title="Filters">
                      <Filter size={18} />
                    </button>
                    {showClientFilter && (
                      <>
                        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 90 }} onClick={() => setShowClientFilter(false)}></div>
                        <div style={{
                          position: 'absolute', top: 'calc(100% + 8px)', right: 0, zIndex: 100,
                          background: 'white', borderRadius: '16px', boxShadow: '0 10px 25px rgba(0,0,0,0.1)', border: '1px solid var(--border-color)', width: '220px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '16px'
                        }}>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <label style={{ fontSize: '12px', fontWeight: '600', color: '#64748b' }}>Tier</label>
                            <select value={clientTierFilter} onChange={(e) => {setClientTierFilter(e.target.value); setClientsPage(1);}} style={{ padding: '8px', borderRadius: '8px', border: '1px solid var(--border-color)', outline: 'none' }}>
                              <option value="All">All Tiers</option>
                              <option value="High">High</option>
                              <option value="Mid">Mid</option>
                              <option value="Low">Low</option>
                            </select>
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <label style={{ fontSize: '12px', fontWeight: '600', color: '#64748b' }}>Status</label>
                            <select value={clientStatusFilter} onChange={(e) => {setClientStatusFilter(e.target.value); setClientsPage(1);}} style={{ padding: '8px', borderRadius: '8px', border: '1px solid var(--border-color)', outline: 'none' }}>
                              <option value="All">All Statuses</option>
                              <option value="Active">Active</option>
                              <option value="Inactive">Inactive</option>
                            </select>
                          </div>
                          {(clientTierFilter !== 'All' || clientStatusFilter !== 'All') && (
                            <div style={{ fontSize: '12px', color: '#ef4444', textAlign: 'center', cursor: 'pointer', fontWeight: '600' }} onClick={() => { setClientTierFilter('All'); setClientStatusFilter('All'); setClientsPage(1); setShowClientFilter(false); }}>
                              Reset Filters
                            </div>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
            
            <div style={{ overflowX: 'auto', flex: 1, display: 'flex', flexDirection: 'column', margin: '0 -24px', padding: '0 24px', maxWidth: 'calc(100% + 48px)', width: 'calc(100% + 48px)' }}>
              <div style={{ minWidth: '900px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '24px', padding: '12px 8px', borderBottom: '2px solid var(--border-color)', color: 'var(--text-secondary)', fontSize: '12px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  <input type="checkbox" style={{cursor: 'pointer', width: '16px', height: '16px', accentColor: 'var(--accent-blue)', flexShrink: 0}} checked={selectedClients.length > 0 && selectedClients.length === filteredClients.length} onChange={(e) => setSelectedClients(e.target.checked ? filteredClients.map(c => c.name) : [])} />
                  <div style={{flex: 1}}>Client Name</div>
                  <div style={{width: '100px'}}>Tier</div>
                  <div style={{width: '100px'}}>Users</div>
                  <div style={{width: '120px'}}>Status</div>
                  <div style={{width: '160px', textAlign: 'right'}}>Actions</div>
                </div>
                
                <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
                {paginatedClients.map((client, idx) => (
                  <div key={idx} className="table-row-hover" style={{
                    padding: '20px 8px', 
                    borderBottom: idx === paginatedClients.length - 1 ? 'none' : '1px dashed rgba(226, 232, 240, 0.8)', 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '24px', 
                    transition: 'background 0.2s'
                  }}>
                    <input type="checkbox" style={{cursor: 'pointer', width: '16px', height: '16px', accentColor: 'var(--accent-blue)', flexShrink: 0}} checked={selectedClients.includes(client.name)} onChange={(e) => setSelectedClients(prev => e.target.checked ? [...prev, client.name] : prev.filter(n => n !== client.name))} />
                    <div style={{flex: 1, display: 'flex', alignItems: 'center', gap: '16px', fontWeight: '600', color: 'var(--text-primary)', fontSize: '15px'}}>
                      {client.logo_url ? (
                        <div style={{width: 36, height: 36, borderRadius: '8px', overflow: 'hidden', flexShrink: 0, border: '1px solid #e2e8f0'}}>
                          <img src={client.logo_url} alt={client.name} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
                        </div>
                      ) : (
                        <div style={{width: 36, height: 36, background: 'var(--accent-dark)', color: 'white', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px', fontWeight: '800', flexShrink: 0}}>{client.name[0]}</div>
                      )}
                      {client.name}
                    </div>
                    <div style={{width: '100px', fontSize: '14px', color: 'var(--text-secondary)'}}>{client.tier}</div>
                    <div style={{width: '100px', fontSize: '14px', color: 'var(--text-secondary)'}}>{client.users}</div>
                    <div style={{width: '120px'}}>
                      <span className={`badge ${client.status === 'Active' ? 'blue' : ''}`} style={client.status !== 'Active' ? {background: 'rgba(239,68,68,0.1)', color: '#ef4444'} : {}}>
                        {client.status}
                      </span>
                    </div>
                    <div style={{width: '160px', color: 'var(--accent-blue)', fontSize: '14px', textAlign: 'right', cursor: 'pointer'}}>
                      <span style={{marginRight: '8px'}} onClick={() => { setEditingClient(client); setShowClientModal(true); }}>Edit</span> &bull; 
                      <span style={{marginLeft: '8px', fontWeight: '600'}} onClick={() => navigate(`/qa?client=${encodeURIComponent(client.name)}`)}>Manage Portal</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
            {renderPagination(clientsPage, totalClientsPages, clientsPerPage, filteredClients.length, setClientsPage, setClientsPerPage)}
          </div>
        )}

        {activeTab === 'users' && (
          <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
            <div style={{ position: 'sticky', top: '-24px', zIndex: 10, background: 'white', margin: '-24px -24px 0 -24px', padding: '24px 24px 0 24px' }}>
              <div className="flex-between" style={{marginBottom: '20px'}}>
                <div className="search-box" style={{width: '280px', margin: 0, background: 'white'}}>
                  <Search size={18} color="var(--text-secondary)" />
                  <input 
                    type="text" 
                    placeholder="Search users..." 
                    value={userSearch}
                    onChange={(e) => {
                      setUserSearch(e.target.value);
                      setUsersPage(1);
                    }}
                  />
                </div>
                <div className="flex-center" style={{gap: '12px', position: 'relative'}}>
                  {selectedUsers.length > 0 && (
                    <button className="btn-secondary" style={{height: '38px', borderRadius: '12px', padding: '0 16px', display: 'flex', alignItems: 'center', color: '#ef4444', borderColor: '#fca5a5', background: '#fef2f2', fontWeight: '500', cursor: 'pointer', transition: 'all 0.2s'}} onClick={() => setSelectedUsers([])}><Trash2 size={16} style={{marginRight: '6px'}}/> Delete ({selectedUsers.length})</button>
                  )}
                  <button className="btn-primary" onClick={() => { setEditingUser(null); setUserAssignments([{client: '', role: ''}]); setShowUserModal(true); }} style={{height: '38px', borderRadius: '12px', padding: '0 16px', display: 'flex', alignItems: 'center'}}><Plus size={16}/> Create User</button>
                  <div style={{ position: 'relative' }}>
                    <button 
                      className="input-group" 
                      onClick={() => setShowUserFilter(!showUserFilter)}
                      style={{padding: '0', width: '38px', height: '38px', boxSizing: 'border-box', background: (userRoleFilter !== 'All' || userStatusFilter !== 'All') ? 'var(--accent-blue)' : 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--border-color)', borderRadius: '12px', color: (userRoleFilter !== 'All' || userStatusFilter !== 'All') ? 'white' : 'var(--text-secondary)'}} title="Filters">
                      <Filter size={18} />
                    </button>
                    {showUserFilter && (
                      <>
                        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 90 }} onClick={() => setShowUserFilter(false)}></div>
                        <div style={{
                          position: 'absolute', top: 'calc(100% + 8px)', right: 0, zIndex: 100,
                          background: 'white', borderRadius: '16px', boxShadow: '0 10px 25px rgba(0,0,0,0.1)', border: '1px solid var(--border-color)', width: '220px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '16px'
                        }}>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <label style={{ fontSize: '12px', fontWeight: '600', color: '#64748b' }}>Role</label>
                            <select value={userRoleFilter} onChange={(e) => {setUserRoleFilter(e.target.value); setUsersPage(1);}} style={{ padding: '8px', borderRadius: '8px', border: '1px solid var(--border-color)', outline: 'none' }}>
                              <option value="All">All Roles</option>
                              <option value="Client Admin">Client Admin</option>
                              <option value="Developer">Developer</option>
                              <option value="QA">QA</option>
                              <option value="Manager">Manager</option>
                              <option value="Viewer">Viewer</option>
                            </select>
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <label style={{ fontSize: '12px', fontWeight: '600', color: '#64748b' }}>Status</label>
                            <select value={userStatusFilter} onChange={(e) => {setUserStatusFilter(e.target.value); setUsersPage(1);}} style={{ padding: '8px', borderRadius: '8px', border: '1px solid var(--border-color)', outline: 'none' }}>
                              <option value="All">All Statuses</option>
                              <option value="Active">Active</option>
                              <option value="Inactive">Inactive</option>
                              <option value="Pending">Pending</option>
                            </select>
                          </div>
                          {(userRoleFilter !== 'All' || userStatusFilter !== 'All') && (
                            <div style={{ fontSize: '12px', color: '#ef4444', textAlign: 'center', cursor: 'pointer', fontWeight: '600' }} onClick={() => { setUserRoleFilter('All'); setUserStatusFilter('All'); setUsersPage(1); setShowUserFilter(false); }}>
                              Reset Filters
                            </div>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
            <div style={{ overflowX: 'auto', flex: 1, display: 'flex', flexDirection: 'column', margin: '0 -24px', padding: '0 24px', maxWidth: 'calc(100% + 48px)', width: 'calc(100% + 48px)' }}>
              <div style={{ minWidth: '900px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '24px', padding: '12px 8px', borderBottom: '2px solid var(--border-color)', color: 'var(--text-secondary)', fontSize: '12px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  <input type="checkbox" style={{cursor: 'pointer', width: '16px', height: '16px', accentColor: 'var(--accent-blue)', flexShrink: 0}} checked={selectedUsers.length > 0 && selectedUsers.length === filteredUsers.length} onChange={(e) => setSelectedUsers(e.target.checked ? filteredUsers.map(u => u.name) : [])} />
                  <div style={{flex: 1}}>Name & Email</div>
                  <div style={{width: '140px'}}>Role</div>
                  <div style={{width: '140px'}}>Client</div>
                  <div style={{width: '100px'}}>Status</div>
                  <div style={{width: '80px', textAlign: 'right'}}>Actions</div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
                  {paginatedUsers.map((user, idx) => (
                    <div key={idx} className="table-row-hover" style={{
                      padding: '20px 8px', 
                      borderBottom: idx === paginatedUsers.length - 1 ? 'none' : '1px dashed rgba(226, 232, 240, 0.8)', 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '24px', 
                    transition: 'background 0.2s'
                  }}>
                    <input type="checkbox" style={{cursor: 'pointer', width: '16px', height: '16px', accentColor: 'var(--accent-blue)', flexShrink: 0}} checked={selectedUsers.includes(user.name)} onChange={(e) => setSelectedUsers(prev => e.target.checked ? [...prev, user.name] : prev.filter(n => n !== user.name))} />
                    <div style={{flex: 1}}>
                      <div style={{fontWeight: '600', color: 'var(--text-primary)', fontSize: '15px'}}>{user.name}</div>
                      <div style={{fontSize: '13px', color: 'var(--text-secondary)', marginTop: '2px'}}>{user.email}</div>
                    </div>
                    <div style={{width: '140px', fontWeight: '500', fontSize: '14px', color: 'var(--text-primary)'}}>{user.role}</div>
                    <div style={{width: '140px', color: 'var(--text-secondary)', fontSize: '14px'}}>{user.client}</div>
                    <div style={{width: '100px'}}>
                      <span className={`badge ${user.status === 'Active' ? 'blue' : ''}`} style={user.status !== 'Active' ? {background: 'rgba(239,68,68,0.1)', color: '#ef4444'} : {}}>
                        {user.status}
                      </span>
                    </div>
                    <div style={{width: '80px', color: 'var(--accent-blue)', fontSize: '14px', textAlign: 'right', cursor: 'pointer'}} onClick={() => { setEditingUser(user); setUserAssignments([{client: user.client, role: user.role}]); setShowUserModal(true); }}>
                      Edit
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
            {renderPagination(usersPage, totalUsersPages, usersPerPage, filteredUsers.length, setUsersPage, setUsersPerPage)}
          </div>
        )}

        {activeTab === 'roles' && (
          <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
            <div style={{ position: 'sticky', top: '-24px', zIndex: 10, background: 'white', margin: '-24px -24px 0 -24px', padding: '24px 24px 0 24px' }}>
              <div className="flex-between" style={{marginBottom: '20px'}}>
                <div className="search-box" style={{width: '280px', margin: 0, background: 'white'}}>
                  <Search size={18} color="var(--text-secondary)" />
                  <input 
                    type="text" 
                    placeholder="Search roles..." 
                    value={roleSearch}
                    onChange={(e) => {
                      setRoleSearch(e.target.value);
                      setRolesPage(1);
                    }}
                  />
                </div>
                <div className="flex-center" style={{gap: '12px', position: 'relative'}}>
                  {selectedRoles.length > 0 && (
                    <button className="btn-secondary" style={{height: '38px', borderRadius: '12px', padding: '0 16px', display: 'flex', alignItems: 'center', color: '#ef4444', borderColor: '#fca5a5', background: '#fef2f2', fontWeight: '500', cursor: 'pointer', transition: 'all 0.2s'}} onClick={() => setSelectedRoles([])}><Trash2 size={16} style={{marginRight: '6px'}}/> Delete ({selectedRoles.length})</button>
                  )}
                  <button className="btn-primary" onClick={() => { setEditingRole(null); setShowRoleModal(true); }} style={{height: '38px', borderRadius: '12px', padding: '0 16px', display: 'flex', alignItems: 'center'}}><Plus size={16}/> Create Role</button>
                </div>
              </div>
            </div>
            <div style={{ overflowX: 'auto', flex: 1, display: 'flex', flexDirection: 'column', margin: '0 -24px', padding: '0 24px', maxWidth: 'calc(100% + 48px)', width: 'calc(100% + 48px)' }}>
              <div style={{ minWidth: '900px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '24px', padding: '12px 8px', borderBottom: '2px solid var(--border-color)', color: 'var(--text-secondary)', fontSize: '12px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  <input type="checkbox" style={{cursor: 'pointer', width: '16px', height: '16px', accentColor: 'var(--accent-blue)', flexShrink: 0}} checked={selectedRoles.length > 0 && selectedRoles.length === filteredRoles.length} onChange={(e) => setSelectedRoles(e.target.checked ? filteredRoles.map(r => r.name) : [])} />
                  <div style={{flex: 1}}>Role Name & Description</div>
                  <div style={{width: '120px', textAlign: 'center'}}>Permissions</div>
                  <div style={{width: '120px', textAlign: 'center'}}>Users Assigned</div>
                  <div style={{width: '80px', textAlign: 'right'}}>Actions</div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
                  {paginatedRoles.map((role, idx) => (
                    <div key={idx} className="table-row-hover" style={{
                      padding: '20px 8px', 
                      borderBottom: idx === paginatedRoles.length - 1 ? 'none' : '1px dashed rgba(226, 232, 240, 0.8)', 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '24px', 
                    transition: 'background 0.2s'
                  }}>
                    <input type="checkbox" style={{cursor: 'pointer', width: '16px', height: '16px', accentColor: 'var(--accent-blue)', flexShrink: 0}} checked={selectedRoles.includes(role.name)} onChange={(e) => setSelectedRoles(prev => e.target.checked ? [...prev, role.name] : prev.filter(n => n !== role.name))} />
                    <div style={{flex: 1}}>
                      <div style={{fontWeight: '600', color: 'var(--text-primary)', fontSize: '15px'}}>{role.name}</div>
                      <div style={{fontSize: '13px', color: 'var(--text-secondary)', marginTop: '2px'}}>{role.description}</div>
                    </div>
                    <div style={{width: '120px', fontWeight: '600', fontSize: '14px', color: 'var(--accent-blue)', textAlign: 'center', background: 'rgba(59,130,246,0.1)', padding: '4px 0', borderRadius: '8px'}}>{role.permissionsList?.length || 0}</div>
                    <div style={{width: '120px', color: 'var(--text-secondary)', fontSize: '14px', textAlign: 'center'}}>{usersList.filter(u => u.role === role.name).length}</div>
                    <div style={{width: '80px', color: 'var(--accent-blue)', fontSize: '14px', textAlign: 'right', cursor: 'pointer'}} onClick={() => { setEditingRole(role); setShowRoleModal(true); }}>
                      Edit
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
            {renderPagination(rolesPage, totalRolesPages, rolesPerPage, filteredRoles.length, setRolesPage, setRolesPerPage)}
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="section-card" style={{padding: '48px', textAlign: 'center', color: 'var(--text-secondary)'}}>
            <Activity size={48} style={{opacity: 0.2, margin: '0 auto 16px'}} />
            <p>System Settings.</p>
            <p style={{fontSize: '12px', marginTop: '8px'}}>Konfigurasi global akan ditempatkan di sini nanti.</p>
          </div>
        )}

        </div>
      </main>

      {/* New Client Modal */}
      {showClientModal && (
        <div 
          onClick={() => setShowClientModal(false)}
          style={{
            position: 'fixed', inset: 0, background: 'var(--modal-overlay)', zIndex: 100,
            display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(4px)'
          }}
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="glass-panel" 
            style={{width: '400px', padding: '32px', background: 'white'}}
          >
            <h2 style={{marginBottom: '24px'}}>{editingClient ? 'Edit Client' : 'Add New Client'}</h2>
            <form onSubmit={async (e) => { 
              e.preventDefault(); 
              const name = e.target.elements.clientName.value;
              const fileInput = document.getElementById('logo-upload');
              let logoUrl = editingClient?.logo_url || null;
              
              try {
                if (fileInput.files && fileInput.files[0]) {
                  const file = fileInput.files[0];
                  const fileExt = file.name.split('.').pop();
                  const fileName = `${Math.random()}.${fileExt}`;
                  const filePath = `${fileName}`;

                  const { error: uploadError } = await supabase.storage
                    .from('client-logos')
                    .upload(filePath, file);

                  if (uploadError) throw uploadError;
                  
                  const { data } = supabase.storage.from('client-logos').getPublicUrl(filePath);
                  logoUrl = data.publicUrl;
                }

                if (editingClient) {
                  await supabase.from('clients').update({ name, logo_url: logoUrl }).eq('id', editingClient.id);
                } else {
                  await supabase.from('clients').insert([{ name, tier: 'Mid', status: 'Active', logo_url: logoUrl }]);
                }
                fetchData();
              } catch(err) { console.error('Error saving client:', err); }
              setShowClientModal(false); 
            }}>
              <div className="input-group" style={{marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '12px'}}>
                <div style={{width: '48px', height: '48px', borderRadius: '12px', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', border: '1px dashed #cbd5e1', cursor: 'pointer', overflow: 'hidden'}} onClick={() => document.getElementById('logo-upload').click()}>
                  {editingClient && editingClient.logo_url ? (
                     <img src={editingClient.logo_url} alt="Logo" style={{width: '100%', height: '100%', objectFit: 'cover'}} />
                  ) : (
                     <span style={{fontSize: '24px'}} id="logo-preview">+</span>
                  )}
                </div>
                <div style={{flex: 1}}>
                  <div style={{fontSize: '13px', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '4px'}}>Upload Logo</div>
                  <div style={{fontSize: '11px', color: 'var(--text-secondary)'}}>Format: PNG, JPG (Max 2MB)</div>
                  <input type="file" id="logo-upload" style={{display: 'none'}} accept="image/png, image/jpeg" onChange={(e) => {
                    const file = e.target.files[0];
                    if(file) {
                      const reader = new FileReader();
                      reader.onload = function(evt) {
                        const preview = document.getElementById('logo-preview');
                        if(preview) preview.innerHTML = '<img src="' + evt.target.result + '" style="width:100%;height:100%;object-fit:cover;" />';
                        else e.target.parentElement.previousSibling.innerHTML = '<img src="' + evt.target.result + '" style="width:100%;height:100%;object-fit:cover;" />';
                      };
                      reader.readAsDataURL(file);
                    }
                  }} />
                </div>
              </div>
              <div className="input-group" style={{marginBottom: '24px'}}>
                <input name="clientName" type="text" placeholder="Client Name" defaultValue={editingClient?.name || ''} required style={{background: 'transparent', border: 'none', outline: 'none', width: '100%', color: 'var(--text-primary)'}} />
              </div>
              <div className="flex-between">
                <button type="button" onClick={() => setShowClientModal(false)} style={{color: 'var(--text-secondary)'}}>Cancel</button>
                <button type="submit" className="btn-primary">{editingClient ? 'Save Changes' : 'Save Client'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* New User Modal */}
      {showUserModal && (
        <div 
          onClick={() => setShowUserModal(false)}
          style={{
            position: 'fixed', inset: 0, background: 'var(--modal-overlay)', zIndex: 100,
            display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(4px)'
          }}
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="glass-panel" 
            style={{width: '400px', padding: '32px', background: 'white'}}
          >
            <h2 style={{marginBottom: '24px'}}>{editingUser ? 'Edit User' : 'Create User'}</h2>
            <form onSubmit={async (e) => { 
              e.preventDefault(); 
              const name = e.target.elements.userName?.value || 'New User';
              const email = e.target.elements.userEmail.value;
              try {
                if (editingUser) {
                  await supabase.from('users_list').update({ name, email }).eq('id', editingUser.id);
                } else {
                  await supabase.from('users_list').insert([{ name, email, status: 'Active' }]);
                }
                fetchData();
              } catch(err) { console.error(err); }
              setShowUserModal(false); 
            }}>
              <div className="input-group" style={{marginBottom: '16px'}}>
                <input name="userName" type="text" placeholder="User Name" defaultValue={editingUser?.name || ''} required style={{background: 'transparent', border: 'none', outline: 'none', width: '100%', color: 'var(--text-primary)'}} />
              </div>
              <div className="input-group" style={{marginBottom: '16px'}}>
                <input name="userEmail" type="email" placeholder="User Email" defaultValue={editingUser?.email || ''} required style={{background: 'transparent', border: 'none', outline: 'none', width: '100%', color: 'var(--text-primary)'}} />
              </div>
              <div style={{marginBottom: '24px'}}>
                <label style={{fontSize: '13px', fontWeight: '600', color: '#1e293b', marginBottom: '8px', display: 'block'}}>Client Assignments</label>
                {userAssignments.map((assignment, index) => (
                  <div key={index} style={{display: 'flex', gap: '8px', marginBottom: '8px'}}>
                    <div className="input-group" style={{flex: 1, margin: 0}}>
                      <select 
                        value={assignment.client} 
                        onChange={(e) => {
                          const newAssignments = [...userAssignments];
                          newAssignments[index].client = e.target.value;
                          setUserAssignments(newAssignments);
                        }}
                        style={{background: 'transparent', color: 'var(--text-primary)', border: 'none', outline: 'none', width: '100%', fontSize: '13px', cursor: 'pointer'}}
                      >
                        <option value="" disabled hidden>Select Client...</option>
                        {clients.map(c => (
                          <option key={c.name} value={c.name}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                    <div className="input-group" style={{flex: 1, margin: 0}}>
                      <select 
                        value={assignment.role} 
                        onChange={(e) => {
                          const newAssignments = [...userAssignments];
                          newAssignments[index].role = e.target.value;
                          setUserAssignments(newAssignments);
                        }}
                        style={{background: 'transparent', color: 'var(--text-primary)', border: 'none', outline: 'none', width: '100%', fontSize: '13px', cursor: 'pointer'}}
                      >
                        <option value="" disabled hidden>Select Role...</option>
                        {rolesList.map(r => (
                          <option key={r.name} value={r.name}>{r.name}</option>
                        ))}
                      </select>
                    </div>
                    {userAssignments.length > 1 && (
                      <button 
                        type="button" 
                        onClick={() => {
                          const newAssignments = userAssignments.filter((_, i) => i !== index);
                          setUserAssignments(newAssignments);
                        }}
                        style={{background: '#fef2f2', color: '#ef4444', border: 'none', borderRadius: '8px', padding: '0 12px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background 0.2s'}}
                        onMouseOver={(e) => e.currentTarget.style.background = '#fee2e2'}
                        onMouseOut={(e) => e.currentTarget.style.background = '#fef2f2'}
                      >
                        <Plus size={16} style={{ transform: 'rotate(45deg)' }} />
                      </button>
                    )}
                  </div>
                ))}
                <button 
                  type="button" 
                  onClick={() => setUserAssignments([...userAssignments, { client: '', role: '' }])}
                  style={{background: 'transparent', border: '1px dashed #cbd5e1', color: '#3b82f6', fontSize: '13px', fontWeight: '500', padding: '8px 12px', borderRadius: '8px', width: '100%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', marginTop: '4px', transition: 'background 0.2s'}}
                  onMouseOver={(e) => e.currentTarget.style.background = '#f8fafc'}
                  onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  <Plus size={14} /> Add Another Client
                </button>
              </div>
              <div className="flex-between">
                <button type="button" onClick={() => setShowUserModal(false)} style={{color: 'var(--text-secondary)'}}>Cancel</button>
                <button type="submit" className="btn-primary">{editingUser ? 'Save Changes' : 'Create User'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* New Role Modal */}
      {showRoleModal && (
        <div 
          onClick={() => setShowRoleModal(false)}
          style={{
            position: 'fixed', inset: 0, background: 'var(--modal-overlay)', zIndex: 100,
            display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(4px)'
          }}
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="glass-panel" 
            style={{width: '440px', padding: '32px', background: 'white'}}
          >
            <h2 style={{marginBottom: '24px'}}>{editingRole ? 'Edit Role' : 'Create Role'}</h2>
            <form onSubmit={async (e) => { 
              e.preventDefault(); 
              const name = e.target.elements.roleName.value;
              const description = e.target.elements.roleDesc.value;
              try {
                if (editingRole) {
                  await supabase.from('roles').update({ name, description }).eq('id', editingRole.id);
                } else {
                  await supabase.from('roles').insert([{ name, description, permissions_list: [] }]);
                }
                fetchData();
              } catch(err) { console.error(err); }
              setShowRoleModal(false); 
            }}>
              <div className="input-group" style={{marginBottom: '16px'}}>
                <input name="roleName" type="text" placeholder="Role Name" defaultValue={editingRole?.name || ''} required style={{background: 'transparent', border: 'none', outline: 'none', width: '100%', color: 'var(--text-primary)'}} />
              </div>
              <div className="input-group" style={{marginBottom: '16px'}}>
                <input name="roleDesc" type="text" placeholder="Role Description" defaultValue={editingRole?.description || ''} required style={{background: 'transparent', border: 'none', outline: 'none', width: '100%', color: 'var(--text-primary)'}} />
              </div>
              
              <div style={{marginBottom: '24px'}}>
                <div style={{fontSize: '13px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '12px'}}>Permissions</div>
                <div style={{display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '160px', overflowY: 'auto', paddingRight: '8px'}}>
                  {['View Tasks', 'Create Tasks', 'Edit Tasks', 'Delete Tasks', 'Manage Users', 'View Reports', 'Edit Projects', 'Manage Billing'].map((perm, idx) => (
                     <label key={idx} style={{display: 'flex', alignItems: 'center', gap: '12px', fontSize: '14px', color: 'var(--text-primary)', cursor: 'pointer', padding: '8px 12px', background: '#f8fafc', borderRadius: '8px', border: '1px solid var(--border-color)'}}>
                       <input type="checkbox" style={{cursor: 'pointer', width: '16px', height: '16px', accentColor: 'var(--accent-blue)'}} defaultChecked={editingRole ? editingRole.permissionsList?.includes(perm) : idx < 3} />
                       {perm}
                     </label>
                  ))}
                </div>
              </div>
              
              <div className="flex-between">
                <button type="button" onClick={() => setShowRoleModal(false)} style={{color: 'var(--text-secondary)'}}>Cancel</button>
                <button type="submit" className="btn-primary">Save Role</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
