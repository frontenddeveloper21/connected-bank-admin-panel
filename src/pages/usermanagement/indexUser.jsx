import React, { useEffect,useRef, useState } from 'react'
import Department from './department'
import Role from './role'
import UserList from './user'
import Modules from './modules'
import { useSelector } from 'react-redux'
import { FaChevronRight } from 'react-icons/fa'

const IndexUser = () => {

    const login = useSelector((state) => state.login?.login);
    const modules = login?.tree || [];

    const userManagementModule = modules.find((mod) => mod.module === "UserManagemant");
    const childModules = userManagementModule?.children || [];

    const childModuleNames = childModules.map((child) => child.module);

    const [activeTab, setActiveTab] = useState(localStorage.getItem("userManageTab") || "Department");
    const [isOverflow, setIsOverflow] = useState(false);
    const scrollRef = useRef(null);

    const handleActiveTab = (tab) => {
        setActiveTab(tab);
        localStorage.setItem("userManageTab", tab);
    };

    useEffect(() => {
        if (!localStorage.getItem("userManageTab")) {
            localStorage.setItem("userManageTab", "Department");
            setActiveTab("Department");
        }
    }, []);

    const handleScrollRight = () => {
        if (scrollRef.current) {
          scrollRef.current.scrollBy({ left: 150, behavior: 'smooth' });
        }
      };
    
    useEffect(() => {
        const checkOverflow = () => {
          if (scrollRef.current) {
            const { scrollWidth, clientWidth } = scrollRef.current;
            setIsOverflow(scrollWidth > clientWidth);
          }
        };
    
        checkOverflow();
        window.addEventListener('resize', checkOverflow);
    
        return () => {
          window.removeEventListener('resize', checkOverflow);
        };
      }, [childModuleNames]);



    return (
        <div>
            <div className='flex items-center'>
            <div className='flex overflow-auto no-scrollbar items-center gap-x-5'
            >
                {childModuleNames.includes("Department") && (
                    <span 
                        className={`${activeTab === "Department" ? "tab__name" : "tab__nameAct"} block px-6 py-2 cursor-pointer`} 
                        onClick={() => handleActiveTab("Department")}
                    >
                        Department
                    </span>
                )}

                {childModuleNames.includes("Role") && (
                    <span 
                        className={`${activeTab === "role" ? "tab__name" : "tab__nameAct"} block px-6 py-2 cursor-pointer`} 
                        onClick={() => handleActiveTab("role")}
                    >
                        Role
                    </span>
                )}

                {childModuleNames.includes("User Module") && (
                    <span 
                        className={`${activeTab === "UserList" ? "tab__name" : "tab__nameAct"} block px-6 py-2 cursor-pointer`} 
                        onClick={() => handleActiveTab("UserList")}
                    >
                        Users
                    </span>
                )}

                {childModuleNames.includes("Module") && (
                    <span 
                        className={`${activeTab === "Module" ? "tab__name" : "tab__nameAct"} block px-6 py-2 cursor-pointer`} 
                        onClick={() => handleActiveTab("Module")}
                    >
                        Module
                    </span>
                )}
                 {isOverflow && (
          <button
            className="absolute right-0 top210 h-5 text-[#FF6700] flex items-center px-2"
            onClick={handleScrollRight}
          >
            <FaChevronRight className="text-[#FF6700]" />
          </button>
        )}
            </div>

            </div>
            <div className='mt-10'>
                {activeTab === "Department" && <Department />}
                {activeTab === "role" && <Role />}
                {activeTab === "UserList" && <UserList />}
                {activeTab === "Module" && <Modules />}
            </div>
        </div>
    );
};


export default IndexUser