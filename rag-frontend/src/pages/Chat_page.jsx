import React, { useState, useEffect } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { 
  Menu, X, Send, Flag, Copy, History, 
  Bookmark, MessageSquare, AlertCircle, PlusCircle, User, Lock, ArrowLeft
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../lib/supabase";

function Chat() {
   const { user } = useAuth();
   const navigate = useNavigate();

   const [query, setQuery] = useState("");
   const [messages, setMessages] = useState([]);
   const [loading, setLoading] = useState(false);
   
   const [sidebarOpen, setSidebarOpen] = useState(false);
   const [showReportModal, setShowReportModal] = useState(false);
   const [reportReason, setReportReason] = useState("");
   const [reportDetails, setReportDetails] = useState("");
   const [selectedMessageIndex, setSelectedMessageIndex] = useState(null);

   // Auth & Storage state
   const [sessionExpired, setSessionExpired] = useState(false);
   const [chatHistory, setChatHistory] = useState([]);
   const [activeChatId, setActiveChatId] = useState(null);

   // Timer for unauthenticated users
   const [guestPromptsLeft, setGuestPromptsLeft] = useState(5);

   useEffect(() => {
     if (!user) {
       let promptsCount = parseInt(sessionStorage.getItem('guest_prompt_count') || '0', 10);
       setGuestPromptsLeft(Math.max(0, 5 - promptsCount));
       if (promptsCount >= 5) {
         setSessionExpired(true);
       }
     } else {
       // If authenticated, remove any trial restrictions
       setSessionExpired(false);
       sessionStorage.removeItem('guest_prompt_count');
       fetchHistory();
     }
   }, [user]);

   const fetchHistory = async () => {
     try {
       const { data, error } = await supabase
          .from('chats')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });
       
       if (data && !error) {
         setChatHistory(data);
       }
     } catch (err) {
       console.error("Error fetching history:", err);
     }
   };

   const createNewChat = () => {
     setActiveChatId(null);
     setMessages([]);
     if (window.innerWidth < 768) setSidebarOpen(false);
   };

   const loadChat = (chat) => {
     setActiveChatId(chat.id);
     setMessages(chat.messages || []);
     if (window.innerWidth < 768) setSidebarOpen(false);
   };

   const handleAsk = async () => {
      if (!query.trim() || sessionExpired) return;
      const userMessage = { sender: "user", text: query };
      const currentQuery = query;
      
      const newMessages = [...messages, userMessage];
      setMessages(newMessages);
      setQuery("");
      setLoading(true);

      // Enforce guest limit before proceeding
      if (!user) {
         let promptsCount = parseInt(sessionStorage.getItem('guest_prompt_count') || '0', 10);
         promptsCount += 1;
         sessionStorage.setItem('guest_prompt_count', promptsCount.toString());
         setGuestPromptsLeft(Math.max(0, 5 - promptsCount));
         
         if (promptsCount >= 5) {
            setSessionExpired(true);
         }
      }

      try {
         const res = await axios.post("http://127.0.0.1:8000/ask", { query: currentQuery });
         const botMessage = { sender: "bot", text: res.data.summary };
         const updatedMessages = [...newMessages, botMessage];
         
         setMessages(updatedMessages);

         // Background Save to Supabase if Authenticated
         if (user) {
            if (!activeChatId) {
               // Create a new record
               const title = currentQuery.length > 30 ? currentQuery.substring(0, 30) + '...' : currentQuery;
               const { data, error } = await supabase.from('chats').insert({
                  user_id: user.id,
                  title: title,
                  messages: updatedMessages
               }).select();
               
               if (data && data.length > 0) {
                  setActiveChatId(data[0].id);
                  fetchHistory();
               }
            } else {
               // Update existing record
               await supabase.from('chats').update({ messages: updatedMessages }).eq('id', activeChatId);
               fetchHistory(); // Refresh history invisibly
            }
         }
      } catch (e) {
         setMessages([...newMessages, { sender: "bot", text: "⚠️ Error fetching response." }]);
      } finally {
         setLoading(false);
      }
   };

   const submitReport = async () => {
      try {
         const messageContent = selectedMessageIndex !== null && messages[selectedMessageIndex] ? messages[selectedMessageIndex].text : "";
         await axios.post("http://localhost:8000/api/reports", {
            user_id: user ? user.id : "guest",
            reason: reportReason,
            details: reportDetails,
            message: messageContent
         });
         alert("Thank you! Your report has been submitted and sent to the admin.");
      } catch (err) {
         console.error(err);
         alert("Failed to send report. Please try again later.");
      }
      setShowReportModal(false);
      setReportReason("");
      setReportDetails("");
      setSelectedMessageIndex(null);
   };

   return (
      <div className="d-flex vh-100 position-relative overflow-hidden text-white">
         {/* BACKGROUNDS */}
         <div className="position-fixed top-0 start-0 w-100 h-100" style={{ backgroundImage: `url("${user?.user_metadata?.background_url || '/assets/sunset.jpg'}")`, backgroundSize: 'cover', backgroundPosition: 'center', zIndex: -2 }} />
         <div className="position-fixed top-0 start-0 w-100 h-100" style={{ backgroundColor: 'rgba(0,0,0,0.6)', zIndex: -1 }} />

         {/* SIDEBAR TOGGLE / BACK */}
         {!sidebarOpen && (
            <div className="position-absolute d-flex gap-2" style={{ top: '20px', left: '20px', zIndex: 1100 }}>
              <button 
                 className=" border-0 shadow-lg d-flex align-items-center justify-content-center"
                 style={{ width: '45px', height: '45px', borderRadius: '12px', background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(10px)', color: 'white' }}
                 onClick={() => setSidebarOpen(true)}
              >
                 <Menu size={24} />
              </button>
            </div>
         )}
         
         <div className="position-absolute" style={{ top: '20px', right: '20px', zIndex: 1100 }}>
           {!user ? (
             <button onClick={() => navigate(-1)} className="btn btn-outline-light rounded-pill px-4 backdrop-blur shadow-sm d-flex align-items-center gap-2" style={{ background: 'rgba(0,0,0,0.3)' }}>
               <ArrowLeft size={16} /> Back
             </button>
           ) : (
             <Link to="/dashboard" className="btn btn-outline-light rounded-pill px-4 backdrop-blur shadow-sm d-flex align-items-center gap-2" style={{ background: 'rgba(0,0,0,0.3)' }}>
               <User size={16} /> Dashboard
             </Link>
           )}
         </div>

         {/* SIDEBAR */}
         <div 
            style={{
               width: sidebarOpen ? '300px' : '0px',
               transition: '0.3s ease',
               background: 'rgba(0, 0, 0, 0.4)',
               backdropFilter: 'blur(20px)',
               borderRight: sidebarOpen ? '1px solid rgba(255,255,255,0.1)' : 'none',
               zIndex: 1050,
               overflowY: 'hidden',
               display: 'flex',
               flexDirection: 'column'
            }}
         >
            <div className="p-4" style={{ width: '300px' }}>
               <div className="d-flex justify-content-between align-items-center mb-4">
                  <h5 className="mb-0 fw-bold">Culture AI</h5>
                  <button className="btn btn-link text-white p-0" onClick={() => setSidebarOpen(false)}>
                     <X size={24} />
                  </button>
               </div>
               
               {user ? (
                 <button className="btn w-100 text-start mb-4 text-white d-flex align-items-center gap-2 shadow-sm rounded-pill" onClick={createNewChat} style={{ background: 'linear-gradient(135deg, #f97316, #dc2626)', border: 'none' }}>
                    <PlusCircle size={18} /> New Conversation
                 </button>
               ) : (
                 <div className="alert alert-warning border-0 rounded-4 p-3 small text-white" style={{ background: 'rgba(249, 115, 22, 0.2)', backdropFilter: 'blur(5px)' }}>
                   <Lock size={16} className="mb-2" />
                   <br />Sign in to save your chat history and start new conversations.
                 </div>
               )}
            </div>

            <div className="flex-grow-1 overflow-auto px-4 pb-4" style={{ width: '300px' }}>
               <p className="small text-uppercase opacity-50 fw-bold mb-3">Recent Chats</p>
               {!user ? (
                 <p className="small text-white-50 fst-italic">History unavailable.</p>
               ) : chatHistory.length === 0 ? (
                 <p className="small text-white-50 fst-italic">No past conversations.</p>
               ) : (
                 chatHistory.map((chat) => (
                   <button 
                     key={chat.id} 
                     onClick={() => loadChat(chat)}
                     className={`btn btn-link text-decoration-none w-100 text-start mb-2 px-3 py-2 rounded-3 text-truncate d-block ${activeChatId === chat.id ? 'text-white' : 'text-white-50'}`}
                     style={{ 
                       background: activeChatId === chat.id ? 'rgba(255,255,255,0.15)' : 'none',
                       fontSize: '0.9rem'
                      }}
                   >
                     <MessageSquare size={14} className="me-2" />
                     {chat.title}
                   </button>
                 ))
               )}
            </div>
         </div>

         {/* MAIN CHAT */}
         <div className="flex-grow-1 d-flex flex-column position-relative">
            <div className="flex-grow-1 overflow-auto p-4">
               <div className="container" style={{ maxWidth: '800px', marginTop: '60px' }}>
                  
                  {messages.length === 0 && (
                     <div className="text-center mt-5 opacity-75">
                        <MessageSquare size={64} className="mb-4 text-warning" />
                        <h2 className="fw-bold">Welcome to Culture AI</h2>
                        <p className="lead opacity-75">Ask about tribal traditions, folklore, or history.</p>
                        {!user && <p className="badge bg-danger rounded-pill px-3 py-2">Guest Trial: {guestPromptsLeft} Prompts Remaining</p>}
                     </div>
                  )}

                  {messages.map((msg, i) => (
                     <div key={i} className={`d-flex mb-4 ${msg.sender === "user" ? "justify-content-end" : "justify-content-start"}`}>
                        <div style={{ maxWidth: '80%' }}>
                           <div className={`p-3 shadow-sm rounded-4 ${msg.sender === "user" ? "text-white" : "text-white"}`} 
                                style={{ 
                                  backdropFilter: 'blur(10px)',
                                  background: msg.sender === "user" ? 'linear-gradient(135deg, #f97316, #dc2626)' : 'rgba(255,255,255,0.1)',
                                  border: msg.sender === "bot" ? '1px solid rgba(255,255,255,0.2)' : 'none'
                                }}>
                              {msg.text}
                           </div>
                           {msg.sender === "bot" && (
                              <div className="mt-2 d-flex gap-3 opacity-50 px-2">
                                 <button className="btn btn-link btn-sm text-white text-decoration-none p-0 d-flex align-items-center gap-1" onClick={() => { setSelectedMessageIndex(i); setShowReportModal(true); }}>
                                    <Flag size={12} /> Report
                                 </button>
                              </div>
                           )}
                        </div>
                     </div>
                  ))}
                  {loading && <div className="text-white-50 small fst-italic mt-2">AI is consulting the ancestors...</div>}
               </div>
            </div>

            {/* INPUT / OVERLAYS */}
            {sessionExpired ? (
              <div className="p-4 w-100" style={{ background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(15px)' }}>
                <div className="container text-center" style={{ maxWidth: '800px' }}>
                  <h4 className="fw-bold text-danger mb-2"><Lock size={20} className="me-2 mb-1"/>Trial Expired</h4>
                  <p className="text-white-50 mb-3">You have reached your 5-prompt guest limit. To continue exploring and save your history, please sign up or log in.</p>
                  <div className="d-flex gap-2 justify-content-center">
                    <Link to="/signup" className="btn btn-danger rounded-pill px-4 fw-bold">Sign Up Free</Link>
                    <Link to="/login" className="btn btn-outline-light rounded-pill px-4">Log In</Link>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-4" style={{ background: 'rgba(255,255,255,0.05)', backdropFilter: 'blur(15px)' }}>
                 <div className="container" style={{ maxWidth: '800px' }}>
                    <div className="input-group p-1 shadow-lg" style={{ background: 'rgba(30, 30, 30, 0.6)', borderRadius: '2rem', border: '1px solid rgba(255,255,255,0.1)' }}>
                       <input 
                          type="text" 
                          className="form-control border-0 px-4 bg-transparent text-white shadow-none" 
                          placeholder={user ? "Ask anything..." : "Ask anything (Guest limited)..."}
                          value={query}
                          onChange={(e) => setQuery(e.target.value)}
                          onKeyDown={(e) => e.key === "Enter" && handleAsk()}
                          disabled={sessionExpired}
                          style={{ color: 'white' }}
                       />
                       <button className="btn rounded-pill px-4 d-flex align-items-center justify-content-center text-white m-1" 
                               style={{ background: 'linear-gradient(135deg, #f97316, #dc2626)', border: 'none' }} 
                               onClick={handleAsk}
                               disabled={!query.trim() || sessionExpired || loading}>
                          <Send size={18} />
                       </button>
                    </div>
                 </div>
              </div>
            )}
         </div>

         {/* REPORT MODAL */}
         {showReportModal && (
            <div className="modal show d-block" tabIndex="-1" style={{ background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(5px)', zIndex: 9999 }}>
               <div className="modal-dialog modal-dialog-centered">
                  <div className="modal-content border-0 shadow-lg text-white" style={{ background: '#1e1e1e', border: '1px solid rgba(255,255,255,0.1)' }}>
                     <div className="modal-header border-0">
                        <h5 className="modal-title fw-bold d-flex align-items-center gap-2">
                           <Flag size={20} className="text-warning" /> Report this response
                        </h5>
                        <button type="button" className="btn-close btn-close-white" onClick={() => setShowReportModal(false)}></button>
                     </div>
                     <div className="modal-body border-0">
                        <label className="form-label small fw-bold">REASON</label>
                        <select className="form-select mb-3 bg-dark text-white border-secondary" value={reportReason} onChange={(e) => setReportReason(e.target.value)}>
                           <option value="">Select a reason...</option>
                           <option value="inaccurate">Inaccurate Information</option>
                           <option value="offensive">Offensive Content</option>
                           <option value="inappropriate">Culturally Inappropriate</option>
                        </select>
                        <label className="form-label small fw-bold">DETAILS</label>
                        <textarea className="form-control bg-dark text-white border-secondary" rows="3" value={reportDetails} onChange={(e) => setReportDetails(e.target.value)} placeholder="Tell us more..."></textarea>
                     </div>
                     <div className="modal-footer border-0">
                        <button className="btn btn-outline-light" onClick={() => setShowReportModal(false)}>Cancel</button>
                        <button className="btn btn-warning px-4 fw-bold text-dark" onClick={submitReport} disabled={!reportReason}>Submit Report</button>
                     </div>
                  </div>
               </div>
            </div>
         )}
      </div>
   );
}

export default Chat;