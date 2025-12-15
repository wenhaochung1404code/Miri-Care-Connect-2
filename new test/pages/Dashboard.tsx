import React, { useState, useEffect, useMemo } from 'react';
import { User, HelpRequest, RequestCategory, RequestStatus } from '../types';
import { dataService, authService } from '../services/mockBackend';
import { geminiService } from '../services/geminiService';
import Button from '../components/Button';
import { Plus, Gift, AlertCircle, CheckCircle, MapPin, Loader2, Sparkles, Search, Filter, X, Phone, User as UserIcon, Trophy } from 'lucide-react';

interface DashboardProps {
  user: User;
}

const Dashboard: React.FC<DashboardProps> = ({ user }) => {
  const [activeTab, setActiveTab] = useState<'request' | 'donate'>('donate');
  const [requests, setRequests] = useState<HelpRequest[]>([]);
  const [topDonors, setTopDonors] = useState<User[]>([]);
  
  // Filtering & Search
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<RequestCategory | 'ALL'>('ALL');
  
  // Modal State
  const [selectedRequest, setSelectedRequest] = useState<HelpRequest | null>(null);
  const [requestOwner, setRequestOwner] = useState<User | undefined>(undefined);
  
  // Actions
  const [loading, setLoading] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [rewardMsg, setRewardMsg] = useState('');

  // Request Form State
  const [itemNeeded, setItemNeeded] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<RequestCategory>(RequestCategory.FOOD);
  const [aiError, setAiError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setRequests(dataService.getRequests());
    setTopDonors(authService.getTopUsers());
  };

  const handleCreateRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setAiError('');
    setIsSubmitting(true);

    try {
      // AI Validation
      const check = await geminiService.validateAndEnhanceRequest(itemNeeded, description);
      
      if (check.isMonetary) {
        setAiError("Money requests are strictly not allowed. Please request specific items only.");
        setIsSubmitting(false);
        return;
      }

      // Create Request
      dataService.createRequest({
        requesterId: user.id,
        requesterName: user.name,
        category: category,
        itemNeeded: itemNeeded,
        description: check.refinedDescription || description,
        aiAnalysis: check.categorySuggestion
      });

      // Reset Form
      setItemNeeded('');
      setDescription('');
      setActiveTab('donate');
      loadData();
    } catch (err) {
      console.error(err);
      setAiError("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const openDonationModal = (req: HelpRequest) => {
    const owner = dataService.getUserById(req.requesterId);
    setRequestOwner(owner);
    setSelectedRequest(req);
  };

  const confirmDelivery = async () => {
    if (!selectedRequest) return;
    
    setLoading(true);
    const success = dataService.fulfillRequest(selectedRequest.id, user.id);
    if (success) {
      const msg = await geminiService.getRewardMessage(50);
      setRewardMsg(msg);
      setSelectedRequest(null); // Close modal
      setShowConfetti(true);
      loadData();
      setTimeout(() => setShowConfetti(false), 5000);
    }
    setLoading(false);
  };

  const filteredRequests = useMemo(() => {
    return requests.filter(req => {
      const matchesSearch = req.itemNeeded.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            req.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'ALL' || req.category === selectedCategory;
      const isOpen = req.status === RequestStatus.OPEN;
      return matchesSearch && matchesCategory && isOpen;
    });
  }, [requests, searchTerm, selectedCategory]);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 pb-20">
      
      {/* Confetti / Success Modal */}
      {showConfetti && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-300">
          <div className="bg-white rounded-2xl p-8 max-w-sm w-full text-center relative overflow-hidden shadow-2xl">
             <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-yellow-400 via-red-500 to-pink-500"></div>
             <div className="mx-auto w-20 h-20 bg-yellow-50 rounded-full flex items-center justify-center mb-6">
                <Sparkles className="w-10 h-10 text-yellow-500" />
             </div>
             <h3 className="text-2xl font-bold text-gray-900 mb-2">Impact Made!</h3>
             <p className="text-gray-600 mb-6 leading-relaxed">{rewardMsg}</p>
             <div className="inline-flex items-center gap-2 px-5 py-2 bg-green-50 text-green-700 rounded-full font-bold text-sm border border-green-100">
               <Trophy className="w-4 h-4" />
               +50 Points
             </div>
             <Button fullWidth onClick={() => setShowConfetti(false)} className="mt-8">Awesome</Button>
          </div>
        </div>
      )}

      {/* Donation Details Modal */}
      {selectedRequest && (
         <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
           <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
              {/* Header */}
              <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                <h3 className="font-bold text-lg text-gray-900">Request Details</h3>
                <button onClick={() => setSelectedRequest(null)} className="p-2 hover:bg-gray-200 rounded-full transition-colors">
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              {/* Body */}
              <div className="p-6 overflow-y-auto">
                 <div className="mb-6">
                    <span className="inline-block px-2.5 py-1 bg-primary-50 text-primary-700 text-xs font-semibold rounded-full mb-2 border border-primary-100">
                      {selectedRequest.category}
                    </span>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">{selectedRequest.itemNeeded}</h2>
                    <p className="text-gray-600 leading-relaxed">{selectedRequest.description}</p>
                    {selectedRequest.aiAnalysis && (
                       <p className="mt-2 text-xs text-primary-600 italic flex items-center gap-1">
                         <Sparkles className="w-3 h-3" />
                         AI Categorization: {selectedRequest.aiAnalysis}
                       </p>
                    )}
                 </div>

                 <div className="bg-gray-50 rounded-xl p-5 space-y-4 border border-gray-100">
                    <h4 className="font-semibold text-gray-900 text-sm uppercase tracking-wide">Requester Info</h4>
                    
                    <div className="flex items-center gap-3">
                       <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-gray-400 border border-gray-200">
                          <UserIcon className="w-5 h-5" />
                       </div>
                       <div>
                          <p className="font-medium text-gray-900">{requestOwner?.name || selectedRequest.requesterName}</p>
                          <p className="text-xs text-gray-500">Miri Citizen</p>
                       </div>
                    </div>

                    <div className="flex items-start gap-3">
                       <MapPin className="w-5 h-5 text-gray-400 mt-0.5 shrink-0" />
                       <p className="text-sm text-gray-600">{requestOwner?.address || "Address hidden for privacy"}</p>
                    </div>
                    
                    <a 
                      href={`https://wa.me/60${requestOwner?.phone.replace(/^0+/, '').replace(/-/g, '')}`} 
                      target="_blank" 
                      rel="noreferrer"
                      className="flex items-center justify-center gap-2 w-full bg-green-500 hover:bg-green-600 text-white py-2.5 rounded-lg font-medium transition-colors shadow-sm shadow-green-500/20"
                    >
                      <Phone className="w-4 h-4" />
                      Contact via WhatsApp
                    </a>
                    <p className="text-xs text-center text-gray-400">Coordinate delivery details directly.</p>
                 </div>
              </div>

              {/* Footer */}
              <div className="p-6 border-t border-gray-100 bg-gray-50/50">
                 <Button 
                   fullWidth 
                   onClick={confirmDelivery} 
                   disabled={loading}
                 >
                   {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "I have delivered this"}
                 </Button>
                 <p className="text-xs text-center text-gray-400 mt-3">
                   Only click this after you have successfully handed over the item.
                 </p>
              </div>
           </div>
         </div>
      )}

      {/* Main Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left/Top Content (Tabs & Feed) */}
        <div className="lg:col-span-8">
            {/* Tabs */}
            <div className="flex bg-white p-1 rounded-xl shadow-sm border border-gray-200 mb-6">
              <button
                onClick={() => setActiveTab('donate')}
                className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-medium transition-all ${
                  activeTab === 'donate' 
                    ? 'bg-primary-50 text-primary-700 shadow-sm ring-1 ring-black/5' 
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                }`}
              >
                Community Requests
              </button>
              <button
                onClick={() => setActiveTab('request')}
                className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-medium transition-all ${
                  activeTab === 'request' 
                    ? 'bg-primary-50 text-primary-700 shadow-sm ring-1 ring-black/5' 
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                }`}
              >
                Ask for Help
              </button>
            </div>

            {activeTab === 'request' ? (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 md:p-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
                <div className="flex items-center gap-4 mb-8">
                  <div className="bg-blue-50 p-3 rounded-full">
                    <Plus className="w-8 h-8 text-blue-600" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">Create a Request</h2>
                    <p className="text-gray-500">Strictly no money requests allowed.</p>
                  </div>
                </div>
                
                <form onSubmit={handleCreateRequest} className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Item Needed</label>
                      <input
                        type="text"
                        value={itemNeeded}
                        onChange={(e) => setItemNeeded(e.target.value)}
                        placeholder="e.g., 5kg Rice"
                        className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:outline-none focus:bg-white transition-all"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Category</label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value as RequestCategory)}
                        className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:outline-none focus:bg-white transition-all"
                      >
                        {Object.values(RequestCategory).map((cat) => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
                    <textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Briefly explain your situation..."
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:outline-none focus:bg-white transition-all min-h-[120px]"
                      required
                    />
                  </div>

                  {aiError && (
                    <div className="p-4 bg-red-50 text-red-700 text-sm rounded-xl flex items-start gap-3 border border-red-100">
                      <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                      {aiError}
                    </div>
                  )}

                  <div className="pt-2">
                    <Button type="submit" size="lg" fullWidth disabled={isSubmitting}>
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          Analyzing & Submitting...
                        </>
                      ) : "Submit Request"}
                    </Button>
                  </div>
                </form>
              </div>
            ) : (
              <>
                {/* Search & Filters */}
                <div className="mb-6 space-y-4">
                   <div className="relative">
                     <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                     <input 
                        type="text"
                        placeholder="Search for items..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 shadow-sm"
                     />
                   </div>
                   
                   <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                      <button 
                        onClick={() => setSelectedCategory('ALL')}
                        className={`whitespace-nowrap px-4 py-1.5 rounded-full text-sm font-medium border transition-all ${
                          selectedCategory === 'ALL' 
                            ? 'bg-gray-800 text-white border-gray-800' 
                            : 'bg-white text-gray-600 border-gray-200 hover:border-gray-400'
                        }`}
                      >
                        All
                      </button>
                      {Object.values(RequestCategory).map(cat => (
                        <button 
                          key={cat}
                          onClick={() => setSelectedCategory(cat)}
                          className={`whitespace-nowrap px-4 py-1.5 rounded-full text-sm font-medium border transition-all ${
                            selectedCategory === cat 
                              ? 'bg-primary-600 text-white border-primary-600 shadow-sm' 
                              : 'bg-white text-gray-600 border-gray-200 hover:border-gray-400'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                   </div>
                </div>

                <div className="grid gap-5">
                  {filteredRequests.map((req) => (
                    <div key={req.id} className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 flex flex-col md:flex-row gap-6 transition-all hover:shadow-md hover:border-primary-200 group">
                      <div className="flex-grow">
                         <div className="flex justify-between items-start mb-2">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                              {req.category}
                            </span>
                            <span className="text-xs text-gray-400 font-medium">
                              {new Date(req.createdAt).toLocaleDateString()}
                            </span>
                         </div>
                         <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-primary-600 transition-colors">{req.itemNeeded}</h3>
                         <p className="text-gray-600 text-sm leading-relaxed mb-4">{req.description}</p>
                         
                         <div className="flex items-center gap-2 text-sm text-gray-500">
                            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center text-xs font-bold text-gray-600">
                              {req.requesterName.charAt(0)}
                            </div>
                            <span className="font-medium">{req.requesterName}</span>
                         </div>
                      </div>

                      <div className="flex flex-col justify-center min-w-[140px]">
                         {req.requesterId !== user.id && (
                             <Button 
                              onClick={() => openDonationModal(req)}
                              className="w-full shadow-sm"
                             >
                               <Gift className="w-4 h-4" />
                               Help Out
                             </Button>
                         )}
                         {req.requesterId === user.id && (
                            <div className="text-center p-2 bg-gray-50 rounded-lg text-xs font-medium text-gray-500">
                               Your Request
                            </div>
                         )}
                      </div>
                    </div>
                  ))}
                  
                  {filteredRequests.length === 0 && (
                    <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-gray-200">
                      <div className="bg-gray-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Search className="w-8 h-8 text-gray-300" />
                      </div>
                      <h3 className="text-lg font-medium text-gray-900">No requests found</h3>
                      <p className="text-gray-500 text-sm mt-1">Try adjusting your filters or search terms.</p>
                      {activeTab === 'donate' && (
                          <button 
                             onClick={() => {setSearchTerm(''); setSelectedCategory('ALL');}}
                             className="mt-4 text-primary-600 font-medium text-sm hover:underline"
                          >
                             Clear filters
                          </button>
                      )}
                    </div>
                  )}
                </div>
              </>
            )}
        </div>

        {/* Right Sidebar (Leaderboard) - Hidden on mobile, visible on lg */}
        <div className="lg:col-span-4 space-y-6">
           {/* Mobile Leaderboard (Only visible on small screens at bottom usually, but here stacked) */}
           
           <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 sticky top-24">
              <div className="flex items-center gap-2 mb-6 pb-4 border-b border-gray-100">
                 <div className="bg-yellow-100 p-2 rounded-lg">
                    <Trophy className="w-5 h-5 text-yellow-600" />
                 </div>
                 <h2 className="font-bold text-gray-900">Top Community Heroes</h2>
              </div>
              
              <div className="space-y-4">
                 {topDonors.length === 0 ? (
                    <p className="text-sm text-gray-500 italic">No donations yet. Be the first!</p>
                 ) : (
                    topDonors.map((donor, index) => (
                       <div key={donor.id} className="flex items-center gap-3 group">
                          <div className={`
                             w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm
                             ${index === 0 ? 'bg-yellow-100 text-yellow-700' : 
                               index === 1 ? 'bg-gray-100 text-gray-700' :
                               index === 2 ? 'bg-orange-100 text-orange-700' : 'bg-gray-50 text-gray-500'}
                          `}>
                             {index + 1}
                          </div>
                          <div className="flex-grow">
                             <p className="font-medium text-sm text-gray-900">{donor.name}</p>
                             <p className="text-xs text-gray-500">{donor.points} points</p>
                          </div>
                          {index === 0 && <span className="text-lg">👑</span>}
                       </div>
                    ))
                 )}
              </div>

              <div className="mt-6 pt-4 border-t border-gray-100">
                 <div className="bg-gradient-to-r from-primary-50 to-blue-50 p-4 rounded-xl text-center">
                    <p className="text-xs font-semibold text-primary-700 uppercase tracking-wide mb-1">Your Contribution</p>
                    <p className="text-2xl font-black text-gray-900">{user.points}</p>
                    <p className="text-xs text-gray-500">Community Points</p>
                 </div>
              </div>
           </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;