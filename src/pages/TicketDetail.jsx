import React, { useState, useEffect, useRef } from 'react';
import { 
  Search, Bell, Plus, MoreHorizontal, RefreshCcw, Save,
  Smartphone, Monitor, Activity, AlertCircle, Maximize, Play,
  Image as ImageIcon, CheckCircle, Circle, CircleDot, X, LogOut, ArrowLeft, MessageSquare, Send,
  Edit2, Pencil, Reply, ChevronDown, ChevronLeft, ChevronRight, Trash2, Info, Link, History, LayoutDashboard, Filter, ChevronsUpDown
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useToast } from '../contexts/ToastContext';
import { sendTelegramNotification } from '../services/telegramService';
import '../App.css';

const userColors = [
  '#60a5fa', // blue-400
  '#f472b6', // pink-400
  '#34d399', // emerald-400
  '#fbbf24', // amber-400
  '#a78bfa', // violet-400
  '#2dd4bf', // teal-400
  '#fb923c'  // orange-400
];

const getUserColor = (name) => {
  if (!name) return userColors[0];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return userColors[Math.abs(hash) % userColors.length];
};

export default function TicketDetail() {
  const [activeNav, setActiveNav] = useState('Mobile App');
  const [activeBug, setActiveBug] = useState('BTP-490');
  
  const [isEditingDetails, setIsEditingDetails] = useState(false);
  const [detailsText, setDetailsText] = useState(`Checkout Payment failure on Safari is revealed when porting to checkout screen the project to the checkout screen flow.

**Steps to Reproduce:**
1. Log in to a test account using Safari 16.4+.
2. Add any item to the shopping cart.
3. Proceed to the checkout page.
4. Select Credit Card as the payment method and enter valid test credentials.
5. Click 'Pay Now'. The screen freezes and the console throws a WebKit-specific token validation error.

**Expected Behavior:**
The payment should process successfully and redirect the user to the order confirmation page without any console errors, consistent with Chrome and Firefox behavior.`);
  
  const [isScrolling, setIsScrolling] = useState(false);
  const scrollTimeout = useRef(null);
  const isProgrammaticScroll = useRef(false);
  const [showScrollBottom, setShowScrollBottom] = useState(false);

  const [activeDate, setActiveDate] = useState(null);

  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showFilterMenu, setShowFilterMenu] = useState(false);
  const [notifications, setNotifications] = useState([
    { id: 1, title: 'BTP-490 : Checkout Payment Failure', taskId: 'BTP-490', message: 'Status changed to Pending', timestamp: Date.now() - 1000 * 60 * 30, isUnread: true },
    { id: 2, title: 'BTP-495 : Dark Mode', taskId: 'BTP-495', message: 'Ticket has been Completed', timestamp: Date.now() - 1000 * 60 * 60 * 5, isUnread: true },
    { id: 3, title: 'BTP-492 : Safari Fix', taskId: 'BTP-492', message: 'New comment from Sarah', timestamp: Date.now() - 1000 * 60 * 60 * 25, isUnread: true },
    { id: 4, title: 'System', taskId: null, message: 'Server maintenance scheduled', timestamp: Date.now() - 1000 * 60 * 60 * 24 * 3, isUnread: false },
  ]);

  const getRelativeTime = (timestamp) => {
    const diffInSeconds = Math.floor((Date.now() - timestamp) / 1000);
    if (diffInSeconds < 60) return 'Just now';
    const diffInMinutes = Math.floor(diffInSeconds / 60);
    if (diffInMinutes < 60) return `${diffInMinutes} minute${diffInMinutes > 1 ? 's' : ''} ago`;
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`;
  };

  const notifRef = useRef(null);
  const profileMenuRef = useRef(null);
  const filterMenuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target)) {
        setShowProfileMenu(false);
      }
      if (filterMenuRef.current && !filterMenuRef.current.contains(event.target)) {
        setShowFilterMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleScroll = (e) => {
    if (!isProgrammaticScroll.current) {
      setIsScrolling(true);
      if (scrollTimeout.current) clearTimeout(scrollTimeout.current);
      scrollTimeout.current = setTimeout(() => {
        setIsScrolling(false);
      }, 1500);
    }
    
    // Calculate which date is visible
    const chatList = e.target;

    const isAtBottom = chatList.scrollHeight - chatList.scrollTop - chatList.clientHeight < 100;
    setShowScrollBottom(!isAtBottom);

    const messages = chatList.querySelectorAll('.chat-message');
    for (let msg of messages) {
      if (msg.offsetTop >= chatList.scrollTop - 20) {
        const dateAttr = msg.getAttribute('data-date');
        if (dateAttr && dateAttr !== activeDate) {
          setActiveDate(dateAttr);
        }
        break;
      }
    }
  };
  const [mediaItems, setMediaItems] = useState([
    { id: 1, url: "https://images.unsplash.com/photo-1618401471353-b98afee0b2eb?auto=format&fit=crop&q=80&w=400", type: "image", description: "Screenshot of the payment gateway error log." },
    { id: 2, url: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&q=80&w=400", type: "image", description: "User's console output during checkout." }
  ]);
  const generateMockComments = () => {
    const mockComments = [];
    const baseDate = new Date();
    
    const mockUsersList = ["Noorman", "You", "David", "Sarah"];
    const mockAvatars = [
      "https://i.pravatar.cc/100?img=9",
      "https://i.pravatar.cc/100?img=5",
      "https://i.pravatar.cc/100?img=11",
      "https://i.pravatar.cc/100?img=50"
    ];

    for (let i = 49; i >= 0; i--) {
      const dayOffset = Math.floor(i / 5); // 5 messages per day for 10 days
      const d = new Date(baseDate);
      d.setDate(d.getDate() - dayOffset);
      const dateStr = d.toISOString().split('T')[0];
      
      const userIndex = i % 4;
      const isOwnMessage = userIndex === 1; // 'You' is at index 1

      let replyTo = null;
      if (i % 5 === 0 && mockComments.length > 10) {
         replyTo = mockComments[Math.max(0, mockComments.length - 12)];
      }
      
      mockComments.push({
        id: 50 - i,
        user: mockUsersList[userIndex],
        avatar: mockAvatars[userIndex],
        text: `This is dummy message ${50 - i} for testing the scroll behavior. ` + (i % 3 === 0 ? 'Adding a bit more text to see how it wraps.' : ''),
        timestamp: `${10 + (i % 8)}:${10 + (i % 45)}`,
        date: dateStr,
        isOwn: isOwnMessage,
        ...(replyTo && { replyTo: { id: replyTo.id, user: replyTo.user, text: replyTo.text } })
      });
    }
    return mockComments;
  };

  const [comments, setComments] = useState(generateMockComments());
  
  const formatChatDate = (dateString) => {
    if (!dateString) return '';
    const today = new Date();
    const chatDate = new Date(dateString);
    
    const todayStr = today.toISOString().split('T')[0];
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];
    
    if (dateString === todayStr) return 'Today';
    if (dateString === yesterdayStr) return 'Yesterday';
    
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${days[chatDate.getDay()]}, ${chatDate.getDate()} ${months[chatDate.getMonth()]} ${chatDate.getFullYear().toString().slice(-2)}`;
  };
  const [newComment, setNewComment] = useState("");
  const [replyingTo, setReplyingTo] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [activeDropdownId, setActiveDropdownId] = useState(null);
  const [activeMediaIndex, setActiveMediaIndex] = useState(null);

  const mockEvidence = [
    { id: 'v1', type: 'video', url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=1200', thumb: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=400', desc: 'Video 1' },
    { id: 'i2', type: 'image', url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=1080&h=1920&fit=crop', thumb: 'https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=1080&h=1920&fit=crop', desc: 'Screenshot 1 (9:16)' },
    { id: 'i3', type: 'image', url: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&q=80&w=1200', thumb: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&q=80&w=400', desc: 'Screenshot 2' },
    { id: 'v4', type: 'video', url: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=1200', thumb: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=400', desc: 'Video 2' },
    { id: 'i5', type: 'image', url: 'https://images.unsplash.com/photo-1504639725590-34d0984388bd?auto=format&fit=crop&q=80&w=1200', thumb: 'https://images.unsplash.com/photo-1504639725590-34d0984388bd?auto=format&fit=crop&q=80&w=400', desc: 'Screenshot 3' },
    { id: 'i6', type: 'image', url: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&q=80&w=1200', thumb: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&q=80&w=400', desc: 'Screenshot 4' },
    { id: 'v7', type: 'video', url: 'https://images.unsplash.com/photo-1542831371-29b0f74f9713?auto=format&fit=crop&q=80&w=1200', thumb: 'https://images.unsplash.com/photo-1542831371-29b0f74f9713?auto=format&fit=crop&q=80&w=400', desc: 'Video 3' },
    { id: 'i8', type: 'image', url: 'https://images.unsplash.com/photo-1537432376149-e84978a29568?auto=format&fit=crop&q=80&w=1200', thumb: 'https://images.unsplash.com/photo-1537432376149-e84978a29568?auto=format&fit=crop&q=80&w=400', desc: 'Screenshot 5', width: '160px', height: '110px' },
    { id: 'i9', type: 'image', url: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=1200', thumb: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=400', desc: 'Screenshot 6', width: '160px', height: '110px' },
    { id: 'v10', type: 'video', url: 'https://images.unsplash.com/photo-1550439062-609e1531270e?auto=format&fit=crop&q=80&w=1200', thumb: 'https://images.unsplash.com/photo-1550439062-609e1531270e?auto=format&fit=crop&q=80&w=400', desc: 'Video 4', width: '160px', height: '110px' }
  ];
  const [showTicketOptions, setShowTicketOptions] = useState(false);
  const [showNewTaskModal, setShowNewTaskModal] = useState(false);
  const [viewMode, setViewMode] = useState('list');
  const messagesEndRef = useRef(null);
  const chatListRef = useRef(null);
  
  useEffect(() => {
    let frameId;
    let attempts = 0;
    
    const scrollToBottom = () => {
      isProgrammaticScroll.current = true;
      if (chatListRef.current) {
        chatListRef.current.scrollTop = chatListRef.current.scrollHeight;
      }
      if (messagesEndRef.current) {
        messagesEndRef.current.scrollIntoView({ behavior: 'auto' });
      }
      setTimeout(() => {
        isProgrammaticScroll.current = false;
      }, 100);
      
      attempts++;
      if (attempts < 10) { // Try multiple frames to ensure it catches after rendering
        frameId = requestAnimationFrame(scrollToBottom);
      }
    };
    
    frameId = requestAnimationFrame(scrollToBottom);
    
    return () => {
      if (frameId) cancelAnimationFrame(frameId);
    };
  }, [comments, activeNav, viewMode]);
  
  const evidenceScrollRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [filterPriority, setFilterPriority] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');
  const [filterAssignee, setFilterAssignee] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedTasks, setSelectedTasks] = useState([]);
  const [uploadedMedia, setUploadedMedia] = useState([]);

  const handleMediaUpload = (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    const newMedia = files.map(file => ({
      id: Date.now() + Math.random(),
      url: URL.createObjectURL(file),
      type: file.type.startsWith('video/') ? 'video' : 'image',
      description: file.name
    }));
    setUploadedMedia(prev => [...prev, ...newMedia]);
    showToast(`Berhasil mengunggah ${files.length} file!`, 'success');
  };

  const handleSelectTask = (e, taskId) => {
    e.stopPropagation();
    setSelectedTasks(prev => 
      prev.includes(taskId) ? prev.filter(id => id !== taskId) : [...prev, taskId]
    );
  };

  const handleSelectAll = (e, currentVisibleTasks) => {
    if (e.target.checked) {
      const visibleIds = currentVisibleTasks.map(t => t.id);
      const newSelected = [...new Set([...selectedTasks, ...visibleIds])];
      setSelectedTasks(newSelected);
    } else {
      const visibleIds = currentVisibleTasks.map(t => t.id);
      setSelectedTasks(prev => prev.filter(id => !visibleIds.includes(id)));
    }
  };

  const handleDeleteSelected = () => {
    if (window.confirm(`Are you sure you want to delete ${selectedTasks.length} selected task(s)?`)) {
      setAllTasks(prev => prev.filter(t => !selectedTasks.includes(t.id)));
      setSelectedTasks([]);
    }
  };

  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();
  const searchParams = new URLSearchParams(location.search);
  const clientName = searchParams.get('client');

  const [bugs, setBugs] = useState([
    { id: 'BTP-490', title: 'Checkout Payment Failure on Safari when using credit card with slow network connection, causing the transaction to drop unexpectedly and the user to be charged without receiving confirmation', priority: 'P1', status: 'Pending', color: 'gray', date: 'Friday, 26 Oct 23 10:45' },
    { id: 'BTP-492', title: 'Payment Failure on Safari browser when using Apple Pay on macOS Sonoma causing infinite loading spinner and session timeout error after 30 seconds', priority: 'P1', status: 'In Review', color: 'blue', date: 'Friday, 26 Oct 23 09:30' },
    { id: 'BTP-494', title: 'Profile Image Upload Crash when attempting to upload high resolution images larger than 5MB on mobile devices running older versions of iOS or Android', priority: 'P2', status: 'Unresolved', color: 'red', date: 'Thursday, 25 Oct 23 16:20' },
    { id: 'BTP-495', title: 'Add Dark Mode Toggle switch in the user settings dashboard and ensure all color variables update correctly across all pages without requiring a page reload', priority: 'P3', status: 'Completed', color: 'green', date: 'Thursday, 25 Oct 23 14:15' },
    { id: 'BTP-496', title: 'Export Data to CSV', priority: 'P2', status: 'In Progress', color: 'orange', date: 'Wednesday, 24 Oct 23 11:00' },
    { id: 'BTP-497', title: 'Update User Documentation', priority: 'P3', status: 'Pending', color: 'gray', date: 'Tuesday, 23 Oct 23 09:15' },
    { id: 'BTP-498', title: 'Fix Notification Badge Count', priority: 'P3', status: 'Pending', color: 'gray', date: 'Monday, 22 Oct 23 14:30' },
    { id: 'BTP-499', title: 'Implement OAuth Login with Google and GitHub providers', priority: 'P2', status: 'In Review', color: 'blue', date: 'Monday, 22 Oct 23 10:00' },
    { id: 'BTP-500', title: 'Optimize Database Queries for User Dashboard', priority: 'P1', status: 'In Progress', color: 'orange', date: 'Sunday, 21 Oct 23 16:45' },
    { id: 'BTP-501', title: 'Resolve Memory Leak in Image Processing Worker', priority: 'P1', status: 'Unresolved', color: 'red', date: 'Sunday, 21 Oct 23 09:20' },
  ]);

  const [allTasks, setAllTasks] = useState([
    { id: 'BTP-490', title: 'Checkout Payment Failure on Safari when using credit card with slow network connection, causing the transaction to drop unexpectedly and the user to be charged without receiving confirmation', priority: 'P1', status: 'Pending', assignee: 'John Admin', date: 'Oct 24, 2023', type: 'Bug' },
    { id: 'BTP-492', title: 'Payment Failure on Safari browser when using Apple Pay on macOS Sonoma causing infinite loading spinner and session timeout error after 30 seconds', priority: 'P1', status: 'In Review', assignee: 'Sarah Connor', date: 'Oct 25, 2023', type: 'Bug' },
    { 
      id: 'BTP-494', 
      title: 'Profile Image Upload Crash when attempting to upload high resolution images larger than 5MB on mobile devices running older versions of iOS or Android', 
      priority: 'P2', 
      status: 'Unresolved', 
      assignee: 'Mike Ross', 
      date: 'Oct 26, 2023', 
      type: 'Bug',
      history: [
        { status: 'Pending', date: 'Monday, 22 Oct 23 09:00' },
        { status: 'In Progress', date: 'Tuesday, 23 Oct 23 10:30' },
        { status: 'In Review', date: 'Wednesday, 24 Oct 23 14:00' },
        { status: 'Unresolved', date: 'Wednesday, 24 Oct 23 16:20' },
        { status: 'In Progress', date: 'Thursday, 25 Oct 23 09:00' },
        { status: 'In Review', date: 'Thursday, 25 Oct 23 13:00' },
        { status: 'Unresolved', date: 'Thursday, 25 Oct 23 16:20' }
      ]
    },
    { id: 'BTP-495', title: 'Add Dark Mode Toggle switch in the user settings dashboard and ensure all color variables update correctly across all pages without requiring a page reload', priority: 'P3', status: 'Completed', assignee: 'John Admin', date: 'Oct 20, 2023', type: 'Feature' },
    { id: 'BTP-496', title: 'Export Data to CSV', priority: 'P2', status: 'In Progress', assignee: 'Sarah Connor', date: 'Oct 27, 2023', type: 'Feature' },
    { id: 'BTP-498', title: 'Fix Notification Badge Count', priority: 'P3', status: 'Pending', assignee: 'Mike Ross', date: 'Oct 28, 2023', type: 'Bug' },
    ...Array.from({ length: 104 }, (_, i) => ({
      id: `BTP-${500 + i}`,
      title: `Generated Dummy Task ${i + 1} for pagination testing`,
      priority: ['P1', 'P2', 'P3'][i % 3],
      status: ['Pending', 'In Progress', 'In Review', 'Unresolved', 'Completed'][i % 5],
      assignee: ['John Admin', 'Sarah Connor', 'Mike Ross'][i % 3],
      date: `Oct ${1 + (i % 30)}, 2023`,
      type: i % 2 === 0 ? 'Bug' : 'Feature'
    }))
  ]);

  const filteredTasks = allTasks.filter(task => {
    if (filterPriority !== 'All' && task.priority !== filterPriority) return false;
    if (filterStatus !== 'All' && task.status !== filterStatus) return false;
    if (filterAssignee !== 'All' && task.assignee !== filterAssignee) return false;
    if (searchTerm && !task.title.toLowerCase().includes(searchTerm.toLowerCase()) && !task.id.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    return true;
  });

  const totalPages = Math.ceil(filteredTasks.length / itemsPerPage);
  const paginatedTasks = filteredTasks.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const getPageNumbers = () => {
    const pages = [];
    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || (i >= currentPage - 1 && i <= currentPage + 1)) {
        pages.push(i);
      } else if (pages[pages.length - 1] !== '...') {
        pages.push('...');
      }
    }
    return pages;
  };

  const wheelTimeout = useRef(null);
  const touchStartX = useRef(null);
  const listContainerRef = useRef(null);
  const tableScrollRef = useRef(null);

  useEffect(() => {
    if (tableScrollRef.current) {
      tableScrollRef.current.scrollTo(0, 0);
    }
  }, [currentPage]);
  
  const handleSwipePagination = (direction) => {
    let changed = false;
    if (direction === 'left' && currentPage < totalPages) {
      setCurrentPage(prev => prev + 1);
      changed = true;
    } else if (direction === 'right' && currentPage > 1) {
      setCurrentPage(prev => prev - 1);
      changed = true;
    }
    
    if (changed && listContainerRef.current) {
      listContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const onListWheel = (e) => {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 20) {
      if (!wheelTimeout.current) {
        handleSwipePagination(e.deltaX > 0 ? 'left' : 'right');
        wheelTimeout.current = setTimeout(() => { wheelTimeout.current = null; }, 600);
      }
    }
  };

  const onListTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const onListTouchEnd = (e) => {
    if (!touchStartX.current) return;
    const distance = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(distance) > 50) {
      handleSwipePagination(distance > 0 ? 'left' : 'right');
    }
    touchStartX.current = null;
  };

  const handleAddMedia = () => {
    const newItem = {
      id: Date.now(),
      url: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=400",
      type: "image",
      description: "Newly attached visual evidence."
    };
    setMediaItems([...mediaItems, newItem]);
  };
  
  const handleSendComment = () => {
    if (!newComment.trim()) return;

    if (editingId) {
      setComments(comments.map(c => c.id === editingId ? { ...c, text: newComment } : c));
      setEditingId(null);
      setNewComment("");
      showToast('Comment updated', 'success');
      return;
    }

    const commentObj = {
      id: Date.now(),
      user: "You",
      avatar: "https://i.pravatar.cc/100?img=5",
      text: newComment,
      timestamp: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit', hour12: false}),
      date: new Date().toISOString().split('T')[0],
      isOwn: true,
      ...(replyingTo && { replyTo: { id: replyingTo.id, user: replyingTo.user, text: replyingTo.text } })
    };
    setComments([...comments, commentObj]);
    setNewComment("");
    setReplyingTo(null);
    showToast('Comment sent', 'success');
  };

  const scrollToMessage = (msgId) => {
    const el = document.getElementById(`msg-${msgId}`);
    const container = chatListRef.current;
    if (el && container) {
      container.scrollTo({
        top: el.offsetTop - 60,
        behavior: 'smooth'
      });
      el.classList.add('highlight-msg');
      setTimeout(() => el.classList.remove('highlight-msg'), 2000);
    }
  };

  const handleDeleteComment = (id) => {
    setComments(comments.filter(c => c.id !== id));
  };

  const currentBugData = allTasks.find(t => t.id === activeBug);

  const handleStatusChange = async (newStatus) => {
    if (!currentBugData) return;
    
    // Update state locally
    setAllTasks(prev => prev.map(t => t.id === currentBugData.id ? { ...t, status: newStatus } : t));
    setBugs(prev => prev.map(b => b.id === currentBugData.id ? { ...b, status: newStatus } : b));

    await sendTelegramNotification(
      clientName || 'Tandain',
      currentBugData.title,
      currentBugData.priority || 'P2',
      window.location.href,
      newStatus,
      currentBugData.assignee || 'Unknown'
    );
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (activeMediaIndex !== null) {
        if (e.key === 'Escape') {
          setActiveMediaIndex(null);
        } else if (e.key === 'ArrowLeft' && activeMediaIndex > 0) {
          setActiveMediaIndex(activeMediaIndex - 1);
        } else if (e.key === 'ArrowRight' && activeMediaIndex < uploadedMedia.length + mockEvidence.length - 1) {
          setActiveMediaIndex(activeMediaIndex + 1);
        }
        return;
      }
      
      if (e.key === 'Escape') {
        if (showNewTaskModal) {
          setShowNewTaskModal(false);
        } else if (showNotifications) {
          setShowNotifications(false);
        } else if (viewMode === 'detail') {
          setViewMode('list');
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeMediaIndex, showNewTaskModal, viewMode, showNotifications, uploadedMedia.length]);

  const checkEvidenceScroll = () => {
    const el = evidenceScrollRef.current;
    if (el) {
      setCanScrollLeft(el.scrollLeft > 0);
      setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 1);
    }
  };

  const scrollEvidence = (direction) => {
    const el = evidenceScrollRef.current;
    if (el) {
      el.scrollBy({ left: direction === 'right' ? 220 : -220, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    const el = evidenceScrollRef.current;
    if (el) {
      checkEvidenceScroll();
      el.addEventListener('scroll', checkEvidenceScroll);
      return () => el.removeEventListener('scroll', checkEvidenceScroll);
    }
  });

  return (
    <div className="app-container">
      {/* Sidebar */}
      <aside className="sidebar glass-panel">
        <div className="brand">
          <div className="brand-icon" style={{ background: 'white', border: '1px solid var(--border-color)' }}>
            <Activity size={16} color="#0f172a" />
          </div>
          <div>
            <div style={{fontSize: '16px', fontWeight: 'bold', color: 'var(--text-primary)'}}>{clientName ? clientName : 'Tandain'}</div>
          </div>
          {clientName && viewMode === 'detail' && (
            <button className="btn-icon" style={{marginLeft: 'auto', width: '28px', height: '28px', padding: 0}} onClick={() => setViewMode('list')} title="Back to Tasks">
              <ArrowLeft size={14} />
            </button>
          )}
        </div>
        
        <div style={{flex: 1, overflow: 'hidden', paddingBottom: '0px', display: 'flex', flexDirection: 'column'}}>


          {viewMode === 'list' ? (
            <div className="nav-section" style={{marginTop: '32px', display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden'}}>
              <div className="flex-between" style={{padding: '0 24px', marginBottom: '12px', flexShrink: 0}}>
                <div className="nav-title" style={{margin: 0, padding: 0}}>Recent Activity</div>
                <History size={16} color="var(--text-secondary)" />
              </div>
              <div style={{flex: 1, overflowY: 'auto', overscrollBehavior: 'none'}} className="hide-scrollbar">
                {bugs.map((bug, idx) => (
                  <div key={idx} className={`bug-item ${viewMode === 'detail' && activeBug === bug.id ? 'active' : ''}`} onClick={() => { setActiveBug(bug.id); setViewMode('detail'); setFilterPriority('All'); setFilterStatus('All'); setFilterAssignee('All'); setSearchTerm(''); }}>
                    <div className="bug-title">{bug.title}</div>
                    <div className="bug-meta">
                      <div className={`status-dot ${bug.color}`}></div>
                      <span>{bug.status} &bull; {bug.priority === 'P1' ? 'High' : bug.priority === 'P2' ? 'Medium' : 'Low'} &bull; #{bug.id.split('-')[1]}</span>
                    </div>
                    <div style={{fontSize: '11px', color: 'var(--text-secondary)', marginTop: '6px'}}>{bug.date}</div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="nav-section chat-wrapper" style={{display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden', minHeight: 0, marginTop: '32px'}}>
              <div className="flex-between" style={{padding: '0 24px', marginBottom: '24px', flexShrink: 0}}>
                <div className="nav-title" style={{margin: 0, padding: 0}}>Discussion</div>
                <MessageSquare size={16} color="var(--text-secondary)" />
              </div>
              <div className="chat-container" style={{position: 'relative', flex: 1, marginTop: 0, padding: '0 24px', paddingBottom: '0px', display: 'flex', flexDirection: 'column', overflow: 'hidden'}}>

                
                <div className={`chat-floating-date ${isScrolling ? 'visible' : ''}`}>
                  <span className="chat-date-badge">{formatChatDate(activeDate || comments[0]?.date)}</span>
                </div>
                
                <div ref={chatListRef} className={`chat-list ${isScrolling ? 'is-scrolling' : ''}`} onScroll={handleScroll} style={{position: 'relative', flex: 1, overflowY: 'auto', overflowX: 'hidden', paddingTop: '8px', paddingBottom: '1px', marginRight: '-12px', paddingRight: '12px'}}>
                  {comments.map((comment) => (
                    <React.Fragment key={comment.id}>
                      <div id={`msg-${comment.id}`} data-date={comment.date} className={`chat-message ${comment.isOwn ? 'own' : ''}`} onMouseLeave={() => setActiveDropdownId(null)}>
                      {!comment.isOwn && <img src={comment.avatar} alt="Avatar" className="chat-avatar" style={{width: '24px', height: '24px'}} />}
                      <div className="chat-content" style={{maxWidth: '90%'}}>
                        <div className="chat-bubble" style={{fontSize: '13px', padding: '8px 12px', display: 'flex', flexDirection: 'column', position: 'relative'}}>
                          
                          <button className="chat-chevron-btn" onClick={() => setActiveDropdownId(activeDropdownId === comment.id ? null : comment.id)}>
                            <ChevronDown size={14} />
                          </button>
                          
                          {activeDropdownId === comment.id && (
                            <div className="chat-dropdown-menu">
                              <button className="chat-dropdown-item" onClick={() => { setReplyingTo(comment); setEditingId(null); setActiveDropdownId(null); }}>
                                <Reply size={14} /> Balas
                              </button>
                              {comment.isOwn && (
                                <>
                                  <button className="chat-dropdown-item" onClick={() => { setEditingId(comment.id); setReplyingTo(null); setNewComment(comment.text); setActiveDropdownId(null); }}>
                                    <Edit2 size={14} /> Edit
                                  </button>
                                  <button className="chat-dropdown-item" onClick={() => { handleDeleteComment(comment.id); setActiveDropdownId(null); }}>
                                    <Trash2 size={14} /> Hapus
                                  </button>
                                </>
                              )}
                            </div>
                          )}

                          {!comment.isOwn && (
                            <div style={{fontWeight: 700, fontSize: '11px', marginBottom: '4px', color: getUserColor(comment.user), opacity: 0.9}}>
                              {comment.user}
                            </div>
                          )}
                          {comment.replyTo && (
                            <div className="chat-quote" onClick={() => scrollToMessage(comment.replyTo.id)} style={{cursor: 'pointer'}}>
                              <div style={{fontWeight: 600, color: getUserColor(comment.replyTo.user)}}>{comment.replyTo.user}</div>
                              <div>{comment.replyTo.text}</div>
                            </div>
                          )}
                          <div style={{wordBreak: 'break-word'}}>{comment.text}</div>
                          <div style={{fontSize: '10px', alignSelf: 'flex-end', opacity: 0.6, marginTop: '2px'}}>
                            {comment.timestamp}
                          </div>
                        </div>
                      </div>
                      </div>
                    </React.Fragment>
                  ))}
                  <div ref={messagesEndRef} />
                </div>
                
                {showScrollBottom && (
                  <button 
                    onClick={() => {
                      if (chatListRef.current) {
                        chatListRef.current.scrollTo({ top: chatListRef.current.scrollHeight, behavior: 'smooth' });
                      }
                    }}
                    style={{
                      position: 'absolute',
                      bottom: (replyingTo || editingId) ? '70px' : '50px',
                      left: '50%',
                      transform: 'translateX(-50%)',
                      background: 'transparent',
                      color: 'var(--text-secondary)',
                      border: 'none',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      boxShadow: 'none',
                      zIndex: 10
                    }}
                  >
                    <ChevronDown size={24} />
                  </button>
                )}

                {(replyingTo || editingId) && (
                  <div className="chat-input-context flex-between">
                    <div style={{fontSize: '12px'}}>
                      {replyingTo ? `Replying to ${replyingTo.user}` : 'Editing message...'}
                    </div>
                    <button className="icon-btn-small" onClick={() => { setReplyingTo(null); setEditingId(null); setNewComment(""); }}><X size={14} /></button>
                  </div>
                )}
                
                <div className="chat-input-wrapper" style={{paddingTop: (replyingTo || editingId) ? '8px' : '12px', marginTop: 'auto', borderTop: '1px solid var(--border-color)'}}>
                  <input 
                    type="text" 
                    placeholder="Add a comment..." 
                    className="chat-input"
                    style={{fontSize: '13px', padding: '10px 14px', background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '24px'}}
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendComment()}
                  />
                  <button className="btn-primary" onClick={handleSendComment} style={{width: '32px', height: '32px', padding: 0, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>
                    <Send size={14} style={{marginLeft: '-2px', marginTop: '2px'}} />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="main-content">
        {/* Topbar */}
        <header className="topbar" style={{justifyContent: 'space-between'}}>
          <div style={{ fontSize: '20px', fontWeight: '700', color: 'var(--text-primary)' }}>
            {viewMode === 'detail' ? 'Detail Task' : 'Transaction Task List'}
          </div>
          <div className="topbar-actions" style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <div ref={notifRef} style={{ position: 'relative' }}>
              <button className="btn-icon" style={{ borderRadius: '50%', border: 'none', background: 'transparent', padding: '4px' }} onClick={() => {
                setShowNotifications(!showNotifications);
                if (!showNotifications) {
                  setNotifications(prev => prev.map(n => ({ ...n, isUnread: false })));
                }
              }}>
                <Bell size={20} color="var(--text-secondary)" />
                {notifications.filter(n => n.isUnread).length > 0 && (
                  <span style={{
                    position: 'absolute',
                    top: '4px',
                    right: '6px',
                    backgroundColor: '#ef4444',
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                  }}></span>
                )}
              </button>
              {showNotifications && (
                <div style={{
                  position: 'absolute',
                  top: '100%',
                  right: 0,
                  marginTop: '8px',
                  width: '320px',
                  backgroundColor: 'white',
                  border: '1px solid var(--border-color)',
                  borderRadius: '12px',
                  boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
                  zIndex: 50,
                  overflow: 'hidden'
                }}>
                  <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-color)', fontWeight: 'bold', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    Notifications
                    <span style={{ fontSize: '12px', color: '#3b82f6', cursor: 'pointer', fontWeight: 'normal' }} onClick={() => setShowNotifications(false)}>Close</span>
                  </div>
                  <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                    {notifications.map(notif => (
                      <div key={notif.id} style={{ 
                        padding: '12px 16px', 
                        borderBottom: '1px solid var(--border-color)',
                        backgroundColor: notif.isUnread ? '#f8fafc' : 'white',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '4px',
                        cursor: 'pointer'
                      }} onClick={() => {
                        if (notif.isUnread) {
                          setNotifications(prev => prev.map(n => n.id === notif.id ? { ...n, isUnread: false } : n));
                        }
                        if (notif.taskId) {
                          setActiveBug(notif.taskId);
                          setViewMode('detail');
                          setShowNotifications(false);
                        }
                      }}>
                        <div style={{ fontSize: '13px', fontWeight: notif.isUnread ? '600' : '500', color: 'var(--text-primary)' }}>{notif.title}</div>
                        <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{notif.message}</div>
                        <div style={{ fontSize: '11px', color: '#ef4444', marginTop: '2px', fontWeight: '500' }}>{getRelativeTime(notif.timestamp)}</div>
                      </div>
                    ))}
                  </div>
                  <div style={{ padding: '12px 16px', textAlign: 'center', borderTop: '1px solid var(--border-color)', fontSize: '13px', color: '#3b82f6', cursor: 'pointer', fontWeight: '500' }} onClick={() => setNotifications(prev => prev.map(n => ({ ...n, isUnread: false })))}>Mark all as read</div>
                </div>
              )}
            </div>
            
            <div style={{ width: '1px', height: '24px', backgroundColor: 'var(--border-color)' }}></div>
            
            <div ref={profileMenuRef} style={{ position: 'relative' }}>
              <div style={{display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', padding: '4px 8px'}} onClick={() => setShowProfileMenu(!showProfileMenu)}>
                <img src="https://i.pravatar.cc/100?img=5" alt="User" className="avatar" style={{margin: 0, width: '36px', height: '36px'}} />
                <div style={{display: 'flex', flexDirection: 'column', alignItems: 'flex-start'}}>
                  <div style={{fontSize: '14px', fontWeight: '700', color: 'var(--text-primary)', lineHeight: '1.2'}}>Alina Savchenko</div>
                  <div style={{fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px', lineHeight: '1.2'}}>Super Admin</div>
                </div>
                <ChevronsUpDown size={16} color="var(--text-secondary)" style={{marginLeft: '4px'}} />
              </div>
              {showProfileMenu && (
                <div style={{
                  position: 'absolute',
                  top: '100%',
                  right: 0,
                  marginTop: '8px',
                  width: '200px',
                  background: 'var(--bg-panel-solid)',
                  borderRadius: '12px',
                  boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
                  zIndex: 100,
                  border: '1px solid var(--border-color)',
                  overflow: 'hidden'
                }}>
                  <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-color)' }}>
                    <div style={{ fontSize: '14px', fontWeight: '500', color: 'var(--text-primary)' }}>Noorman</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Admin</div>
                  </div>
                  <div style={{ padding: '8px' }}>
                    <div className="nav-item" onClick={() => navigate('/admin')} style={{ padding: '8px 12px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px' }}>
                      <LayoutDashboard size={16} /> Back to Admin
                    </div>
                    <div className="nav-item" onClick={() => navigate('/login')} style={{ padding: '8px 12px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#ef4444' }}>
                      <LogOut size={16} /> Sign Out
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {viewMode === 'list' ? (
          <div className="scrollable-content" ref={listContainerRef} onWheel={onListWheel} onTouchStart={onListTouchStart} onTouchEnd={onListTouchEnd} style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', paddingBottom: '0' }}>
            <div style={{ flexShrink: 0, zIndex: 10, background: 'var(--bg-panel-solid)' }}>
              <div className="flex-between" style={{marginBottom: '24px'}}>
              <div style={{display: 'flex', gap: '12px', alignItems: 'center'}}>
                <div className="search-box" style={{background: 'white', margin: 0, width: '280px'}}>
                  <Search size={18} color="var(--text-secondary)" />
                  <input type="text" placeholder="Search tickets, logs..." value={searchTerm} onChange={(e) => {setSearchTerm(e.target.value); setCurrentPage(1);}} />
                </div>
              </div>

              <div style={{display: 'flex', gap: '16px', alignItems: 'center'}}>
                {selectedTasks.length > 0 && (
                  <button className="btn-secondary" onClick={handleDeleteSelected} style={{padding: '0 16px', height: '38px', boxSizing: 'border-box', borderRadius: '12px', fontSize: '13px', display: 'flex', alignItems: 'center', background: '#fee2e2', color: '#ef4444', border: '1px solid #fca5a5'}}>
                    Delete Selected ({selectedTasks.length})
                  </button>
                )}
                <button className="btn-primary" onClick={() => setShowNewTaskModal(true)} style={{padding: '0 16px', height: '38px', boxSizing: 'border-box', borderRadius: '12px', fontSize: '13px', display: 'flex', alignItems: 'center'}}><Plus size={16} /> New Task</button>
                <div ref={filterMenuRef} style={{ position: 'relative' }}>
                  <button className="input-group" onClick={() => setShowFilterMenu(!showFilterMenu)} style={{padding: '0', width: '38px', height: '38px', boxSizing: 'border-box', background: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--border-color)', borderRadius: '12px', color: 'var(--text-secondary)'}} title="Filters">
                    <Filter size={18} />
                  </button>
                  {showFilterMenu && (
                    <div style={{
                      position: 'absolute',
                      top: '100%',
                      right: 0,
                      marginTop: '8px',
                      width: '240px',
                      background: 'white',
                      borderRadius: '12px',
                      boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
                      zIndex: 100,
                      border: '1px solid var(--border-color)',
                      padding: '16px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '12px'
                    }}>
                      <div style={{fontSize: '13px', fontWeight: '500', color: 'var(--text-primary)', marginBottom: '4px'}}>Filter By</div>
                      <div className="input-group" style={{padding: '8px 12px', background: 'var(--bg-body)'}}>
                        <select value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)} style={{fontSize: '13px', paddingRight: '24px'}}>
                          <option value="All">All Priorities</option>
                          <option value="P1">High</option>
                          <option value="P2">Medium</option>
                          <option value="P3">Low</option>
                        </select>
                      </div>
                      <div className="input-group" style={{padding: '8px 12px', background: 'var(--bg-body)'}}>
                        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} style={{fontSize: '13px', paddingRight: '24px'}}>
                          <option value="All">All Statuses</option>
                          <option value="Pending">Pending</option>
                          <option value="In Progress">In Progress</option>
                          <option value="In Review">In Review</option>
                          <option value="Unresolved">Unresolved</option>
                          <option value="Completed">Completed</option>
                        </select>
                      </div>
                      <div className="input-group" style={{padding: '8px 12px', background: 'var(--bg-body)'}}>
                        <select value={filterAssignee} onChange={(e) => setFilterAssignee(e.target.value)} style={{fontSize: '13px', paddingRight: '24px'}}>
                          <option value="All">All Assignees</option>
                          <option value="John Admin">John Admin</option>
                          <option value="Sarah Connor">Sarah Connor</option>
                          <option value="Mike Ross">Mike Ross</option>
                        </select>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '24px', padding: '12px 8px', borderBottom: '2px solid var(--border-color)', color: 'var(--text-secondary)', fontSize: '12px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              <div style={{width: '24px'}}>
                <input type="checkbox" 
                  checked={paginatedTasks.length > 0 && paginatedTasks.every(t => selectedTasks.includes(t.id))}
                  onChange={(e) => handleSelectAll(e, paginatedTasks)}
                  ref={input => { if (input) input.indeterminate = selectedTasks.length > 0 && !paginatedTasks.every(t => selectedTasks.includes(t.id)); }}
                  style={{cursor: 'pointer', accentColor: 'var(--accent-blue)'}}
                />
              </div>
              <div style={{minWidth: '80px'}}>Ticket ID</div>
              <div style={{flex: 1}}>Title</div>
              <div style={{display: 'flex', alignItems: 'center', gap: '16px', flexShrink: 0}}>
                <div style={{width: '90px'}}>Priority</div>
                <div style={{width: '115px', textAlign: 'left'}}>Status</div>
                <div style={{width: '150px'}}>Assignee</div>
                <div style={{width: '100px', textAlign: 'left'}}>Date</div>
              </div>
            </div>
          </div>

          <div ref={tableScrollRef} className="hover-scrollbar" style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0', paddingBottom: '16px', marginRight: '-16px', paddingRight: '16px' }}>
              {paginatedTasks.map((task, idx) => (
                <div key={idx} onClick={() => { setActiveBug(task.id); setViewMode('detail'); setFilterPriority('All'); setFilterStatus('All'); setFilterAssignee('All'); setSearchTerm(''); }} className="table-row-hover" style={{
                  padding: '20px 8px', 
                  borderBottom: idx === paginatedTasks.length - 1 ? 'none' : '1px dashed rgba(226, 232, 240, 0.8)', 
                  cursor: 'pointer', 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '24px', 
                  transition: 'background 0.2s'
                }}>
                  <div style={{width: '24px'}}>
                    <input type="checkbox" 
                      checked={selectedTasks.includes(task.id)} 
                      onChange={(e) => handleSelectTask(e, task.id)} 
                      onClick={(e) => e.stopPropagation()} 
                      style={{cursor: 'pointer', accentColor: 'var(--accent-blue)'}} 
                    />
                  </div>
                  <div style={{minWidth: '80px', fontWeight: '600', color: 'var(--text-secondary)', fontSize: '14px'}}>{task.id}</div>
                  <div style={{flex: 1}}>
                    <div title={task.title} style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', textOverflow: 'ellipsis', fontWeight: '600', color: 'var(--text-primary)', fontSize: '15px', lineHeight: '1.4' }}>
                      {task.title}
                    </div>
                  </div>
                  <div style={{display: 'flex', alignItems: 'center', gap: '16px', flexShrink: 0}}>
                    <div style={{width: '90px'}}>
                      <span className="badge" style={{
                        background: task.priority === 'P1' ? '#fef2f2' : task.priority === 'P2' ? '#fff7ed' : '#ecfdf5',
                        color: task.priority === 'P1' ? '#ef4444' : task.priority === 'P2' ? '#f97316' : '#059669'
                      }}>
                        {task.priority === 'P1' ? 'High' : task.priority === 'P2' ? 'Medium' : 'Low'}
                      </span>
                    </div>
                    <div style={{width: '115px'}}>
                      <span className="badge" style={{
                        background: task.status === 'Completed' ? '#ecfdf5' : task.status === 'In Review' ? '#eff6ff' : task.status === 'Unresolved' ? '#fef2f2' : task.status === 'In Progress' ? '#fff7ed' : '#f8fafc',
                        color: task.status === 'Completed' ? '#059669' : task.status === 'In Review' ? '#2563eb' : task.status === 'Unresolved' ? '#dc2626' : task.status === 'In Progress' ? '#ea580c' : '#475569',
                        alignItems: 'center',
                        padding: '4px 10px',
                        whiteSpace: 'nowrap'
                      }}>
                        <div style={{ 
                          width: '8px', height: '8px', borderRadius: '50%', marginRight: '2px',
                          backgroundColor: task.status === 'Completed' ? '#10b981' : task.status === 'In Review' ? '#3b82f6' : task.status === 'Unresolved' ? '#ef4444' : task.status === 'In Progress' ? '#f97316' : '#94a3b8' 
                        }}></div>{task.status}
                      </span>
                    </div>
                    <div style={{width: '150px', color: 'var(--text-primary)', fontSize: '14px', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '8px'}}>
                      <div style={{width: '26px', height: '26px', borderRadius: '50%', background: 'var(--accent-dark)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: 'bold', flexShrink: 0}}>{task.assignee.split(' ').map(n=>n[0]).join('')}</div>
                      <span title={task.assignee} style={{whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{task.assignee}</span>
                    </div>
                    <div style={{width: '100px', color: 'var(--text-secondary)', fontSize: '13px', textAlign: 'left'}}>{task.date}</div>
                  </div>
                </div>
              ))}
              {filteredTasks.length === 0 && (
                <div style={{padding: '48px', textAlign: 'center', color: 'var(--text-secondary)', background: 'var(--bg-panel-solid)', borderRadius: '16px', border: '1px solid var(--border-color)'}}>
                  No tasks match the selected filters.
                </div>
              )}
            </div>

            {totalPages > 1 && (
              <div style={{ flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 8px', paddingBottom: '24px', borderTop: '1px solid var(--border-color)', background: 'var(--bg-panel-solid)', marginRight: '-40px', paddingRight: '48px', marginLeft: '-40px', paddingLeft: '40px' }}>
                <div style={{display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--text-secondary)'}}>
                  <span>Showing</span>
                  <div style={{height: '38px', boxSizing: 'border-box', background: 'white', borderRadius: '12px', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', padding: '0 12px', position: 'relative'}}>
                    <select value={itemsPerPage} onChange={(e) => {setItemsPerPage(Number(e.target.value)); setCurrentPage(1);}} style={{fontSize: '13px', background: 'transparent', border: 'none', outline: 'none', cursor: 'pointer', color: 'var(--text-primary)', fontWeight: '600', paddingRight: '16px', appearance: 'none', WebkitAppearance: 'none', boxShadow: 'none', position: 'relative', zIndex: 1}}>
                      <option value={10}>10</option>
                      <option value={25}>25</option>
                      <option value={50}>50</option>
                      <option value={100}>100</option>
                    </select>
                    <ChevronDown size={14} color="var(--text-primary)" style={{position: 'absolute', right: '12px', zIndex: 0, pointerEvents: 'none'}} />
                  </div>
                  <span>of {filteredTasks.length} results</span>
                </div>
                <div style={{display: 'flex', gap: '8px'}}>
                    <button className="btn-icon" onClick={() => setCurrentPage(Math.max(1, currentPage - 1))} disabled={currentPage === 1} style={{opacity: currentPage === 1 ? 0.5 : 1, width: '32px', height: '32px'}}>
                      <ChevronLeft size={16} />
                    </button>
                    <div style={{display: 'flex', alignItems: 'center', gap: '4px'}}>
                      {getPageNumbers().map((page, idx) => (
                        page === '...' ? (
                          <div key={`ellipsis-${idx}`} style={{color: 'var(--text-secondary)', padding: '0 4px', display: 'flex', alignItems: 'center'}}>...</div>
                        ) : (
                          <button key={page} onClick={() => setCurrentPage(page)} style={{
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
                    <button className="btn-icon" onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))} disabled={currentPage === totalPages} style={{opacity: currentPage === totalPages ? 0.5 : 1, width: '32px', height: '32px'}}>
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </div>
              )}
          </div>
        ) : (
        <div className="scrollable-content" style={{ display: 'flex', flexDirection: 'column', height: '100%', paddingTop: '32px', paddingBottom: '24px' }}>
          <div className="ticket-header">
            <div className="grid-layout" style={{ alignItems: 'center', marginBottom: '12px' }}>
              <h1 className="ticket-title" style={{marginBottom: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>
                {currentBugData?.title} <span style={{ color: 'var(--text-secondary)' }}>/ {activeBug}</span>
              </h1>
              <div className="flex-between" style={{ gap: '12px', width: '100%' }}>
                <div style={{ display: 'flex', gap: '8px', flex: 1 }}>
                  {currentBugData?.status === 'Pending' && (
                    <button className="btn-primary" style={{background: '#f59e0b', flex: 1}} onClick={() => handleStatusChange('In Progress')}>Start Progress</button>
                  )}
                  {(currentBugData?.status === 'In Progress' || currentBugData?.status === 'Unresolved') && (
                    <button className="btn-primary" style={{background: '#3b82f6', flex: 1}} onClick={() => handleStatusChange('In Review')}>Submit for Review</button>
                  )}
                  {currentBugData?.status === 'In Review' && (
                    <>
                      <button className="btn-primary" style={{background: '#ef4444', border: 'none', flex: 1}} onClick={() => handleStatusChange('Unresolved')}>Unresolved</button>
                      <button className="btn-primary" style={{background: '#10b981', border: 'none', flex: 1}} onClick={() => handleStatusChange('Completed')}>Complete</button>
                    </>
                  )}
                  {currentBugData?.status === 'Completed' && (
                    <span style={{color: 'var(--text-secondary)', background: 'var(--bg-dark)', fontWeight: 600, padding: '10px 20px', borderRadius: '10px', fontSize: '14px', flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap'}}>Ticket Closed</span>
                  )}
                </div>
                
                <div className="flex-center" style={{ gap: '8px' }}>
                  <button className="btn-icon" onClick={() => alert('Refreshed!')}><RefreshCcw size={18}/></button>
                  <div style={{ position: 'relative' }} onMouseLeave={() => setShowTicketOptions(false)}>
                    <button className="btn-icon" onClick={() => setShowTicketOptions(!showTicketOptions)}>
                      <MoreHorizontal size={18}/>
                    </button>
                    {showTicketOptions && (
                      <div className="chat-dropdown-menu" style={{ top: '100%', right: 0, bottom: 'auto', marginTop: '8px' }}>
                        <button className="chat-dropdown-item" onClick={() => { alert('Link Copied!'); setShowTicketOptions(false); }}>
                          <Link size={14} /> Copy Link
                        </button>
                        <button className="chat-dropdown-item" onClick={() => { alert('Ticket Deleted!'); setShowTicketOptions(false); }}>
                          <Trash2 size={14} /> Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid-layout" style={{ marginBottom: 32, gridTemplateColumns: '1fr 340px', alignItems: 'start' }}>
            <div className="main-column">
              <div className="section-card" style={{ marginBottom: 0, height: '324px', padding: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                <h3 className="section-title flex-between" style={{ padding: '24px 24px 15px 24px', margin: 0, background: 'var(--bg-panel-solid)' }}>
                  <div style={{display: 'flex', alignItems: 'center', gap: '12px'}}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      Details
                      <Pencil size={16} style={{ cursor: 'pointer', color: 'var(--text-secondary)' }} onClick={() => setIsEditingDetails(!isEditingDetails)} />
                    </span>
                  </div>

                </h3>
                <div style={{ flex: 1, overflowY: 'auto', padding: '10px 24px 24px 24px', overscrollBehavior: 'none' }}>
                  <div className="description-text">
                    {isEditingDetails ? (
                      <div style={{display: 'flex', flexDirection: 'column', gap: '8px'}}>
                        <textarea
                          value={detailsText}
                          onChange={(e) => setDetailsText(e.target.value)}
                          style={{width: '100%', minHeight: '180px', padding: '12px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-body)', color: 'var(--text-primary)', fontSize: '13px', resize: 'vertical', outline: 'none', fontFamily: 'inherit'}}
                        />
                        <button className="btn-primary" style={{alignSelf: 'flex-end', padding: '6px 12px', fontSize: '12px'}} onClick={() => { setIsEditingDetails(false); showToast('Details updated successfully', 'success'); }}>Save Changes</button>
                      </div>
                    ) : (
                      <div style={{whiteSpace: 'pre-wrap', fontSize: '13px', lineHeight: '1.6'}} dangerouslySetInnerHTML={{ __html: detailsText.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
                    )}
            </div>
          </div>
        </div>
        
            </div>
        <div className="sidebar-column">
          <div className="section-card" style={{ height: '324px', marginBottom: 0, padding: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <div style={{ background: 'var(--bg-panel-solid)', padding: '24px 24px 15px 24px', zIndex: 2 }}>
              <h3 className="section-title" style={{ margin: 0, padding: 0 }}>Status Timeline</h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '8px' }}>
                <span style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>Priority :</span>
                <strong style={{ padding: '2px 8px', borderRadius: '12px', fontSize: '11px', backgroundColor: currentBugData?.priority === 'P1' ? '#fef2f2' : currentBugData?.priority === 'P2' ? '#fff7ed' : '#ecfdf5', color: currentBugData?.priority === 'P1' ? '#ef4444' : currentBugData?.priority === 'P2' ? '#f97316' : '#059669' }}>
                  {currentBugData?.priority === 'P1' ? 'High' : currentBugData?.priority === 'P2' ? 'Medium' : 'Low'}
                </strong>
              </div>
            </div>
            <div style={{ flex: 1, overflowY: 'auto', padding: '10px 24px 24px 24px', overscrollBehavior: 'none' }}>
              <div className="timeline" style={{marginTop: 0}}>
                  {(() => {
                    const statusColors = { 'Pending': '#94a3b8', 'In Progress': '#f59e0b', 'In Review': '#3b82f6', 'Unresolved': '#ef4444', 'Completed': '#10b981' };
                    const bgColors = { 'Pending': '#f1f5f9', 'In Progress': '#ffedd5', 'In Review': '#eff6ff', 'Unresolved': '#fee2e2', 'Completed': '#dcfce7' };
                    
                    const mockDates = {
                      'Pending': 'Wednesday, 24 Oct 23 10:15',
                      'In Progress': 'Thursday, 25 Oct 23 09:30',
                      'In Review': 'Friday, 26 Oct 23 14:00',
                      'Unresolved': 'Friday, 26 Oct 23 16:45',
                      'Completed': 'Monday, 29 Oct 23 11:00'
                    };
                    
                    const mockUsers = {
                      'Pending': 'Noorman',
                      'In Progress': 'David K.',
                      'In Review': 'Noorman',
                      'Unresolved': 'Noorman',
                      'Completed': 'David K.'
                    };

                    let timelineData = currentBugData?.history;
                    if (!timelineData) {
                      timelineData = [];
                      const baseOrder = ['Pending', 'In Progress', 'In Review', 'Unresolved', 'Completed'];
                      const currentStatus = currentBugData?.status || 'Pending';
                      const currentIdx = baseOrder.indexOf(currentStatus);
                      for (let i = 0; i <= currentIdx; i++) {
                        if (baseOrder[i] === 'Unresolved' && currentStatus !== 'Unresolved') continue;
                        timelineData.push({ status: baseOrder[i], date: mockDates[baseOrder[i]], user: mockUsers[baseOrder[i]] });
                      }
                    }

                    const reversedTimeline = [...timelineData].reverse();
                    return reversedTimeline.map((event, idx) => {
                      const step = event.status;
                      const isFirst = idx === 0;
                      const isCompletedState = !isFirst;
                      const isActiveState = isFirst;
                      const updateBy = event.user || mockUsers[step];
                      
                      return (
                        <div key={idx} className={`timeline-item ${isCompletedState ? 'completed' : isActiveState ? 'active' : ''}`}>
                          <div 
                            className="timeline-dot" 
                            style={{
                              background: isCompletedState || isActiveState ? statusColors[step] : 'white',
                              borderColor: isCompletedState || isActiveState ? statusColors[step] : '#cbd5e1',
                              '--pulse-color': statusColors[step],
                              animation: isActiveState ? 'pulse 1.5s infinite' : 'none'
                            }}
                          />
                          <div className="timeline-content">
                            <h4 style={{color: (isCompletedState || isActiveState) ? 'var(--text-primary)' : 'var(--text-secondary)', marginBottom: '4px'}}>{step}</h4>
                            {(isCompletedState || isActiveState) && (
                              <div style={{display: 'flex', flexDirection: 'column', gap: '2px'}}>
                                {updateBy && (
                                  <p style={{fontSize: '13px', color: 'var(--text-primary)', margin: 0, fontWeight: '500'}}>
                                    <span style={{color: 'var(--text-secondary)', fontWeight: '400'}}>{step === 'Pending' ? 'Created by : ' : 'Submit by : '}</span>
                                    {updateBy}
                                  </p>
                                )}
                                <p style={{fontSize: '12px', color: 'var(--text-secondary)', margin: 0}}>{event.date}</p>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    });
                  })()}
              </div>
            </div>
          </div>
        </div>
        </div>

          <div className="section-card" style={{ marginTop: 0, marginBottom: 0, flex: 1, minHeight: '230px', overflowY: 'hidden', display: 'flex', flexDirection: 'column' }}>
                <h3 className="section-title flex-between">Visual Evidence
                  <label className="badge blue" style={{cursor: 'pointer'}}>
                    + Tambah Gambar / Video
                    <input type="file" multiple accept="image/*,video/*" style={{display: 'none'}} onChange={handleMediaUpload} />
                  </label>
                </h3>
                <div style={{position: 'relative', display: 'flex', alignItems: 'center'}}>
                  {canScrollLeft && (
                    <button onClick={() => scrollEvidence('left')} style={{position: 'absolute', left: '-24px', zIndex: 10, background: 'transparent', border: 'none', width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--text-secondary)', flexShrink: 0}}>
                      <ChevronLeft size={20} />
                    </button>
                  )}
                  <div ref={evidenceScrollRef} className="evidence-scroll" style={{display: 'flex', flexWrap: 'nowrap', gap: '10px', overflowX: 'auto', flex: 1}}>
                    {(() => {
                      const allEvidence = [...uploadedMedia, ...mockEvidence];
                      return allEvidence.map((media, index) => (
                        <div key={media.id} className={media.type === 'video' ? 'video-container' : ''} style={{cursor: 'pointer', width: media.width || '200px', height: media.height || '135px', borderRadius: '8px', overflow: 'hidden', flexShrink: 0, position: 'relative'}} onClick={() => setActiveMediaIndex(index)}>
                          {media.type === 'video' ? (
                            <>
                              <video src={media.thumb || media.url} style={{width: '100%', height: '100%', objectFit: 'contain', backgroundColor: '#000'}} />
                              <button className="play-button" style={{padding: '4px', position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)'}}><Play fill="currentColor" size={16} /></button>
                            </>
                          ) : (
                            <img src={media.thumb || media.url} alt={media.desc || media.description} style={{width: '100%', height: '100%', objectFit: 'contain', backgroundColor: '#000'}} />
                          )}
                        </div>
                      ));
                    })()}
                  </div>
                  {canScrollRight && (
                    <button onClick={() => scrollEvidence('right')} style={{position: 'absolute', right: '-24px', zIndex: 10, background: 'transparent', border: 'none', width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--text-secondary)', flexShrink: 0}}>
                      <ChevronRight size={20} />
                    </button>
                  )}
                </div>
          </div>
        </div>
        )}
      </main>

      {/* Media Modal */}
      {activeMediaIndex !== null && (() => {
        const allEvidence = [...uploadedMedia, ...mockEvidence];
        const activeMediaModal = allEvidence[activeMediaIndex];
        if (!activeMediaModal) return null;
        
        const goToNext = (e) => {
          e.stopPropagation();
          if (activeMediaIndex < allEvidence.length - 1) setActiveMediaIndex(activeMediaIndex + 1);
        };
        const goToPrev = (e) => {
          e.stopPropagation();
          if (activeMediaIndex > 0) setActiveMediaIndex(activeMediaIndex - 1);
        };

        return (
          <div style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', zIndex: 100,
            display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(5px)'
          }} 
          onClick={() => setActiveMediaIndex(null)}
          onWheel={(e) => {
            if (window.wheelSwipeTimeout) return;
            if (Math.abs(e.deltaX) > 30 && Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
              if (e.deltaX > 0 && activeMediaIndex < allEvidence.length - 1) {
                setActiveMediaIndex(activeMediaIndex + 1);
              } else if (e.deltaX < 0 && activeMediaIndex > 0) {
                setActiveMediaIndex(activeMediaIndex - 1);
              }
              window.wheelSwipeTimeout = setTimeout(() => { window.wheelSwipeTimeout = null; }, 600);
            }
          }}>
            
            {/* Close Button */}
            <button style={{position: 'absolute', top: 24, right: 24, color: 'white', background: 'rgba(255,255,255,0.1)', borderRadius: '50%', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', cursor: 'pointer', zIndex: 101, transition: 'background 0.2s'}} onClick={(e) => { e.stopPropagation(); setActiveMediaIndex(null); }} onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.2)'} onMouseOut={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}>
              <X size={24}/>
            </button>

            {/* Prev Button */}
            {activeMediaIndex > 0 && (
              <button style={{position: 'absolute', left: 24, color: 'white', background: 'rgba(255,255,255,0.1)', borderRadius: '50%', width: '50px', height: '50px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', cursor: 'pointer', zIndex: 101, transition: 'background 0.2s'}} onClick={goToPrev} onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.2)'} onMouseOut={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}>
                <ChevronLeft size={32}/>
              </button>
            )}

            {/* Next Button */}
            {activeMediaIndex < allEvidence.length - 1 && (
              <button style={{position: 'absolute', right: 24, color: 'white', background: 'rgba(255,255,255,0.1)', borderRadius: '50%', width: '50px', height: '50px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', cursor: 'pointer', zIndex: 101, transition: 'background 0.2s'}} onClick={goToNext} onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.2)'} onMouseOut={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}>
                <ChevronRight size={32}/>
              </button>
            )}
            
            {/* Media Content */}
            <div style={{maxWidth: '90vw', maxHeight: '90vh', display: 'flex', justifyContent: 'center', alignItems: 'center'}} onClick={(e) => e.stopPropagation()}>
              {activeMediaModal.type === 'video' ? (
                <video key={activeMediaModal.url} src={activeMediaModal.url} controls autoPlay style={{maxWidth: '100%', maxHeight: '90vh', objectFit: 'contain', borderRadius: '8px', boxShadow: '0 10px 50px rgba(0,0,0,0.5)'}} />
              ) : (
                <img key={activeMediaModal.url} src={activeMediaModal.url} alt="Media content" style={{maxWidth: '100%', maxHeight: '90vh', objectFit: 'contain', borderRadius: '8px', boxShadow: '0 10px 50px rgba(0,0,0,0.5)'}} />
              )}
            </div>
          </div>
        );
      })()}

      {/* New Task Modal */}
      {showNewTaskModal && (
        <div style={{
          position: 'fixed', inset: 0, background: 'var(--modal-overlay)', zIndex: 100,
          display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(4px)'
        }}>
          <div className="glass-panel" style={{width: '600px', padding: '32px', maxHeight: '90vh', overflowY: 'auto', background: 'white'}}>
            <h2 style={{marginBottom: '24px'}}>Create New Task</h2>
            <form onSubmit={(e) => { e.preventDefault(); setShowNewTaskModal(false); }}>
              <div className="input-group" style={{marginBottom: '16px'}}>
                <input type="text" placeholder="Task Title" required />
              </div>
              <div className="input-group" style={{marginBottom: '16px', alignItems: 'flex-start'}}>
                <textarea placeholder="Description & Repro Steps" rows="4" style={{
                  background: 'transparent', border: 'none', outline: 'none', color: 'var(--text-primary)', width: '100%', resize: 'none'
                }} required></textarea>
              </div>
              <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px'}}>
                <div className="input-group">
                  <select style={{background: 'transparent', color: 'var(--text-primary)', border: 'none', outline: 'none', width: '100%'}}>
                    <option value="bug">Bug</option>
                    <option value="feature">New Feature</option>
                  </select>
                </div>
                <div className="input-group">
                  <select style={{background: 'transparent', color: 'var(--text-primary)', border: 'none', outline: 'none', width: '100%'}}>
                    <option value="p1">Priority: High (P1)</option>
                    <option value="p2">Priority: Medium (P2)</option>
                    <option value="p3">Priority: Low (P3)</option>
                  </select>
                </div>
              </div>
              <div className="glass-panel" style={{padding: '24px', textAlign: 'center', borderStyle: 'dashed', marginBottom: '24px', cursor: 'pointer', boxShadow: 'none', background: 'var(--bg-dark)'}}>
                <ImageIcon size={32} color="var(--text-secondary)" style={{marginBottom: '8px'}} />
                <div style={{fontSize: '14px'}}>Drag & Drop Video or Images here</div>
                <div style={{fontSize: '12px', color: 'var(--text-secondary)'}}>Unlimited file size supported</div>
              </div>
              <div className="flex-between">
                <button type="button" onClick={() => setShowNewTaskModal(false)} style={{color: 'var(--text-secondary)'}}>Cancel</button>
                <button type="submit" className="btn-primary">Submit Task</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
