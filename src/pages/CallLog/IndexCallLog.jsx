import React, { useEffect, useState } from 'react'
import Missedcall from './MissedCall';
import CallHistory from './CallHistory';
import VoiceEmail from './VoiceEmail';

const IndexCallLog = () => {
   const handleActiveTab = (tab) => {
          setActiveTab(tab);
          localStorage.setItem("marketingTab", tab);
      };
    
      useEffect(() => {
          if (!localStorage.getItem("marketingTab")) {
              localStorage.setItem("marketingTab", "match");
              setActiveTab("match");
          }
      }, []);

      const [activeTab, setActiveTab] = useState(localStorage.getItem("marketingTab") || "match");
  return (
    <div>
            <div className='flex items-center gap-x-5'>
                <span 
                        className={`${activeTab === "match" ? "tab__name" : "tab__nameAct"} block px-6 py-2 cursor-pointer`} 
                        onClick={() => handleActiveTab("match")}
                    >
                       Missed Calls
                </span>
                <span 
                        className={`${activeTab === "group" ? "tab__name" : "tab__nameAct"} block px-6 py-2 cursor-pointer`} 
                        onClick={() => handleActiveTab("group")}
                    >
                       Call History
                </span>
                <span 
                        className={`${activeTab === "voice" ? "tab__name" : "tab__nameAct"} block px-6 py-2 cursor-pointer`} 
                        onClick={() => handleActiveTab("voice")}
                    >
                       Voice Email
                </span>
            </div>

             <div className='mt-5'>
                {/* {activeTab === "LeadDashboard" && <LeadMark />} */}
                {/* {activeTab === "LeadView" && <LeadList />} */}
                {activeTab === "match" && <Missedcall />}
                {activeTab === "group" && <CallHistory />}
                {activeTab === "voice" && <VoiceEmail />}
            </div>
    </div>
  )
}

export default IndexCallLog