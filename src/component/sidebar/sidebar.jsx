
import React, { useEffect, useState } from 'react';
import "../../style/sidebar.css";
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { toggleHeader } from '../../features/Layout';
import { AxiosPost, SidebarPermissions } from '../../utilities/axios';
import { AppKeys } from '../../utilities/AppKeys';

// Assets
import logo from "../../assets/haodaLogo.png";

// React Icons
import {
  MdOutlineDashboard, MdOutlinePayments, MdOutlineBrowserUpdated,
  MdOutlineAccountBalanceWallet
} from "react-icons/md";
import { LuUsersRound } from "react-icons/lu";
import {
  IoIosArrowForward, IoMdLogOut
} from "react-icons/io";
import {
  HiOutlineClipboardDocumentCheck, HiOutlineTrophy,
  HiOutlineDocumentCurrencyRupee, HiOutlineUserGroup
} from "react-icons/hi2";
import { PiBuildingApartmentBold } from "react-icons/pi";
import { LiaFileInvoiceSolid } from "react-icons/lia";
import { RiSecurePaymentLine } from "react-icons/ri";
import { FaTicket, FaTrophy } from 'react-icons/fa6';
import { GoFileDirectoryFill } from 'react-icons/go';
import { BadgeDollarSign, Ban, BarChart3, Book, Boxes, Building2, BuildingIcon, ChevronDown, ChevronRight, ClipboardPlus, CreditCard, FileMinus, FileText, GaugeCircle, Gift, Globe, Handshake, Headphones, KeyRound, Mail, MapPin, MessageCircle, Monitor, Network, PhoneCall, PieChartIcon, Presentation, Settings, Share2, Shield, Smartphone, Store, Ticket, TrendingUp, UserCheck, UserCircle, UserCog, UserPlus, Users, Wallet, } from 'lucide-react';
import { IoSettingsOutline } from 'react-icons/io5';
import { TbDeviceAnalytics } from 'react-icons/tb';
import { FiSmartphone } from 'react-icons/fi';
import { BsBuildingsFill, BsBuildingX, BsDiscord, BsFacebook, BsInstagram, BsMailbox2, BsTwitch, BsTwitter, BsTwitterX, BsWhatsapp } from 'react-icons/bs';
import { FaMoneyBillWave } from 'react-icons/fa';
import { PieChart } from 'recharts';
import { CgMediaLive } from 'react-icons/cg';
import { TiMediaPlay, TiMediaRewindOutline } from 'react-icons/ti';
import { ToastSuccess } from '../../utilities/toast';
import { permissionData } from '../../features/LoginSlice';
import { decryptLocal, encryptLocal } from '../../utilities/crypto';

const Sidebar = ({ sidebarToggle }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const token = useSelector((state) => state.login?.login?.token);
  const permissionId = useSelector((state) => state.login?.permissionList?.[0]?.module_permissions);
  console.log("permissionId ✅", permissionId);
  const val = permissionId?.some((mod) => mod.module_id === 24)
  console.log("value", val);

  const userId = useSelector((state) => state.login?.login?.UserDetails?.user_id);

  const [isSupportOpen, setIsSupportOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState(null);
  const [subOpenMenu, setSubOpenMenu] = useState(null);

  const allowedIds = [1, 2, 9, 13, 14, 18, 31, 42, 43, 44, 45, 46];

  const logout = async () => {
    try {
      const res = await AxiosPost(AppKeys.LOGOUT, {});
      if (res?.data?.statuscode === 200) {
        navigate("/auth/sign-in");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleHeader = () => {
    dispatch(toggleHeader());
  };

  const toggleMenu = (menuName) => {
    setOpenMenu((prev) => (prev === menuName ? null : menuName));
  };

  const toggleSubMenu = (subMenuName) => {
    setSubOpenMenu((prev) => (prev === subMenuName ? null : subMenuName));
  };
  const [isHovered, setIsHovered] = useState(false);

  const [hoveredItem, setHoveredItem] = useState("");

  const isActive = (path) => location.pathname === path;

  const fetchPermissionList = async () => {
    const data = {
      user_id: userId,
    };

    console.log(data)

    try {
      const payload = { data: encryptLocal(JSON.stringify(data)) };
      const res = await SidebarPermissions(payload, token, navigate);
      console.log("login response", res)
      const userData = JSON.parse(decryptLocal(res?.data?.data));
      console.log("login userdata", userData)
      if (userData?.status === "200") {
        ToastSuccess(userData?.Msg);
        dispatch(permissionData(userData?.data))
      } else {
        ToastError(userData?.data?.Err);
      }
    } catch (err) {
      ToastError("Something went wrong");
    }
  };

  useEffect(() => {
    fetchPermissionList()
  }, [])


  return (
    <div className='sideBar__container cursor-pointer z-[100] fixed h-full'>
      {/* <div className={`lg:h-[calc(100vh-60px)] h-screen ${sidebarToggle ? "flex" : "hidden"} lg:block sideBar_container  w-64 overflow-y-auto mb-5`}> */}
      <div
        className={`
  fixed lg:static top-0 left-0 
  w-64 h-screen lg:h-[calc(100vh-40px)] 
  bg-white border-r border-[#E1E7EC]
  overflow-y-auto transition-transform duration-300 ease-in-out
  transform ${sidebarToggle ? "translate-x-0" : "-translate-x-full"} 
  lg:translate-x-0 lg:block 
  sidebar_z_index
`}
      >
        <div><div className='w-full sticky top-0 bg-[#fff] justify-center flex py-5 items-center'>
          <img src={logo} alt='logo__img' className='sideBar__logo bg-white' />
          {/* <span className="text-black text-xl font-semibold">ADMIN</span> */}
        </div>

          <div className='w-full flex flex-col justify-start pt-5'>
            <div className='px-4 flex h-full flex-col gap-5 overflow-y-auto'>
              <div className='flex flex-col h-full gap-4.5'>

                {permissionId?.some((mod) => mod.module_id === 1) && (
                  <Link to="/">
                    <div
                      onMouseEnter={() => setHoveredItem("dashboard")}
                      onMouseLeave={() => setHoveredItem("")}
                      className={`${isActive("/") || hoveredItem === "dashboard"
                        ? "sideBar__navLinkAct"
                        : "sideBar__navLink"
                        } flex items-center gap-3`}
                    >
                      <MdOutlineDashboard className="text-xl font-bold cursor-pointer" />
                      <span>Dashboard</span>
                    </div>
                  </Link>
                )}

                {/* <Link to="/master-usermanagement">
                          <div
                              onMouseEnter={() => setHoveredItem("master-usermanagement")}
                              onMouseLeave={() => setHoveredItem("")}
                              className={`${isActive("/master-usermanagement") || hoveredItem === "master-usermanagement" ? "sideBar__navLinkAct" : "sideBar__navLink" } flex items-center gap-3`}
                          >
                             <MdOutlineDashboard className="text-xl font-bold" />
                             <span>User Management</span>
                          </div>
                      </Link> */}

                {/* User Management */}

                {permissionId?.some((mod) => mod.module_id === 2) && (
                 <div>
                  {permissionId?.some((mod) => mod.module_id === 2) && (
                    <button
                      onMouseEnter={() => setHoveredItem("userManagement")}
                      onMouseLeave={() => setHoveredItem("")}
                      onClick={() => toggleMenu("userManagement")}
                      className={`flex items-center font-medium justify-between transition-all duration-400 ease-in-out w-full p-2 ${openMenu === "userManagement" || hoveredItem === "userManagement"
                        ? "sideBar__navLinkAct"
                        : "sideBar__navLink text-gray-700"
                        }`}
                    >
                      <div className='flex items-center gap-2'>
                           <LuUsersRound className="text-xl" />
                           <span>User Management</span>
                      </div>
                      {openMenu === "userManagement" ? (
                        <ChevronDown size={18} />
                      ) : (
                        <ChevronRight size={18} />
                      )}
                    </button>
                   )} 

                  <div
                    className={`transition-all duration-300 ease-in-out overflow-hidden ${openMenu === "userManagement"
                      ? "max-h-[500px] opacity-100 pointer-events-auto"
                      : "max-h-0 opacity-0 pointer-events-none"
                      }`}
                  >
                    {(() => {
                      const userManagementLinks = [];

                      if (permissionId?.some((mod) => mod.module_id === 6)) {
                        userManagementLinks.push({
                          to: "/user/department",
                          icon: <Building2 size={18} />,
                          label: "Department",
                        });
                      }
                      if (permissionId?.some((mod) => mod.module_id === 5)) {
                        userManagementLinks.push({
                          to: "/user/role",
                          icon: <KeyRound size={18} />,
                          label: "Role",
                        });
                      }
                      if (permissionId?.some((mod) => mod.module_id === 3)) {
                        userManagementLinks.push({
                          to: "/user/user-list",
                          icon: <Users size={18} />,
                          label: "Users",
                        });
                      }
                      if (permissionId?.some((mod) => mod.module_id === 4)) {
                        userManagementLinks.push({
                          to: "/user/modules",
                          icon: <Boxes size={18} />,
                          label: "Module",
                        });
                      }

                      return (
                        <div className="ml-6 mt-4 mb-3 space-y-3 text-sm">
                          {userManagementLinks.map(({ to, icon, label }) => (
                            <Link
                              key={to}
                              to={to}
                              className={`relative group flex items-center gap-2 py-1 w-full text-sm ${isActive(to) ? "text-blue-600 font-semibold" : "text-gray-700 hover:text-blue-600"
                                }`}
                            >
                              {icon}
                              {label}
                              <span
                                className={`absolute left-0 -bottom-0.5 h-[2px] bg-blue-600 rounded-full transition-all duration-300 ease-in-out
                ${isActive(to) ? "w-full opacity-100" : "w-0 opacity-0 group-hover:w-full group-hover:opacity-100"}`}
                              ></span>
                            </Link>
                          ))}
                        </div>
                      );
                    })()}
                  </div>
                </div> 
               )} 


               {permissionId?.some((mod) => mod.module_id === 12) && (
                 <div>
                  {/* {permissionId?.some((mod) => mod.module_id === 12) && (
                    <button
                      onMouseEnter={() => setHoveredItem("complaince")}
                      onMouseLeave={() => setHoveredItem("")}
                      onClick={() => toggleMenu("complaince")}
                      className={`flex items-center font-medium justify-between transition-all duration-400 ease-in-out w-full p-2 ${openMenu === "complaince" || hoveredItem === "complaince"
                        ? "sideBar__navLinkAct"
                        : "sideBar__navLink text-gray-700"
                        }`}
                    >
                      <div className='flex items-center gap-2'>
                           <LuUsersRound className="text-xl" />
                           <span>Compliance</span>
                      </div>
                      {openMenu === "complaince" ? (
                        <ChevronDown size={18} />
                      ) : (
                        <ChevronRight size={18} />
                      )}
                    </button>
                   )}  */}

                  <div
                    className={`transition-all duration-300 ease-in-out overflow-hidden ${openMenu === "complaince"
                      ? "max-h-[500px] opacity-100 pointer-events-auto"
                      : "max-h-0 opacity-0 pointer-events-none"
                      }`}
                  >
                    {(() => {
                      const userManagementLinks = [];

                      if (permissionId?.some((mod) => mod.module_id === 13)) {
                        userManagementLinks.push({
                          to: "/merchant-list",
                          icon: <Building2 size={18} />,
                          label: "Merchant List",
                        });
                      }
                     
                    

                      return (
                        <div className="ml-6 mt-4 mb-3 space-y-3 text-sm">
                          {userManagementLinks.map(({ to, icon, label }) => (
                            <Link
                              key={to}
                              to={to}
                              className={`relative group flex items-center gap-2 py-1 w-full text-sm ${isActive(to) ? "text-blue-600 font-semibold" : "text-gray-700 hover:text-blue-600"
                                }`}
                            >
                              {icon}
                              {label}
                              <span
                                className={`absolute left-0 -bottom-0.5 h-[2px] bg-blue-600 rounded-full transition-all duration-300 ease-in-out
                ${isActive(to) ? "w-full opacity-100" : "w-0 opacity-0 group-hover:w-full group-hover:opacity-100"}`}
                              ></span>
                            </Link>
                          ))}
                        </div>
                      );
                    })()}
                  </div>
                </div> 
               )} 

               {permissionId?.some((mod) => mod.module_id === 21) && (
                 <div>
                  {/* {permissionId?.some((mod) => mod.module_id === 21) && (
                    <button
                      onMouseEnter={() => setHoveredItem("support")}
                      onMouseLeave={() => setHoveredItem("")}
                      onClick={() => toggleMenu("support")}
                      className={`flex items-center font-medium justify-between transition-all duration-400 ease-in-out w-full p-2 ${openMenu === "support" || hoveredItem === "support"
                        ? "sideBar__navLinkAct"
                        : "sideBar__navLink text-gray-700"
                        }`}
                    >
                      <div className='flex items-center gap-2'>
                           <LuUsersRound className="text-xl" />
                           <span>Support</span>
                      </div>
                      {openMenu === "support" ? (
                        <ChevronDown size={18} />
                      ) : (
                        <ChevronRight size={18} />
                      )}
                    </button>
                   )}  */}

                  <div
                    className={`transition-all duration-300 ease-in-out overflow-hidden ${openMenu === "support"
                      ? "max-h-[500px] opacity-100 pointer-events-auto"
                      : "max-h-0 opacity-0 pointer-events-none"
                      }`}
                  >
                    {(() => {
                      const userManagementLinks = [];

                      if (permissionId?.some((mod) => mod.module_id === 22)) {
                        userManagementLinks.push({
                          to: "/merchant-list",
                          icon: <Building2 size={18} />,
                          label: "Merchant List",
                        });
                      }
                     
                    

                      return (
                        <div className="ml-6 mt-4 mb-3 space-y-3 text-sm">
                          {userManagementLinks.map(({ to, icon, label }) => (
                            <Link
                              key={to}
                              to={to}
                              className={`relative group flex items-center gap-2 py-1 w-full text-sm ${isActive(to) ? "text-blue-600 font-semibold" : "text-gray-700 hover:text-blue-600"
                                }`}
                            >
                              {icon}
                              {label}
                              <span
                                className={`absolute left-0 -bottom-0.5 h-[2px] bg-blue-600 rounded-full transition-all duration-300 ease-in-out
                ${isActive(to) ? "w-full opacity-100" : "w-0 opacity-0 group-hover:w-full group-hover:opacity-100"}`}
                              ></span>
                            </Link>
                          ))}
                        </div>
                      );
                    })()}
                  </div>
                </div> 
               )} 


               {/* <div>
                  {permissionId?.some((mod) => mod.module_id === 24) && (
                    <button
                      onMouseEnter={() => setHoveredItem("canara")}
                      onMouseLeave={() => setHoveredItem("")}
                      onClick={() => toggleMenu("canara")}
                      className={`flex items-center justify-between transition-all duration-400 ease-in-out w-full p-2 ${openMenu === "canara" || hoveredItem === "canara"
                        ? "sideBar__navLinkAct"
                        : "sideBar__navLink"
                        }`}
                    >
                      <div className='flex items-center gap-2 font-medium'>
                        <LuUsersRound className="text-xl" />
                        <span>Canara Bank</span>
                      </div>
                      {openMenu === "canara" ? (
                        <ChevronDown size={18} />
                      ) : (
                        <ChevronRight size={18} />
                      )}
                    </button>
                  )}

                  <div
                    className={`transition-all duration-300 ease-in-out overflow-hidden ${openMenu === "canara"
                      ? "max-h-[500px] opacity-100 pointer-events-auto"
                      : "max-h-0 opacity-0 pointer-events-none"
                      }`}
                  >
                    {(() => {
                      const userManagementLinks = [];

                      if (permissionId?.some((mod) => mod.module_id === 25)) {
                        userManagementLinks.push({
                          to: "/canara/merchants",
                          icon: <Building2 size={18} />,
                          label: "Merchants",
                        });
                      }
                      if (permissionId?.some((mod) => mod.module_id === 26)) {
                        userManagementLinks.push({
                          to: "/canara/beneficiary",
                          icon: <KeyRound size={18} />,
                          label: "Beneficiary",
                        });
                      }
                      if (permissionId?.some((mod) => mod.module_id === 27)) {
                        userManagementLinks.push({
                          to: "/canara/ip-whitelist",
                          icon: <Users size={18} />,
                          label: "IP Whitelist",
                        });
                      }
                      if (permissionId?.some((mod) => mod.module_id === 28)) {
                        userManagementLinks.push({
                          to: "/canara/overview",
                          icon: <Boxes size={18} />,
                          label: "Overview",
                        });
                      }

                      return (
                        <div className="ml-6 mt-4 mb-3 space-y-3 text-sm">
                          {userManagementLinks.map(({ to, icon, label }) => (
                            <Link
                              key={to}
                              to={to}
                              className={`relative group flex items-center gap-2 py-1 w-full text-sm ${isActive(to) ? "text-blue-600 font-semibold" : "text-gray-700 hover:text-blue-600"
                                }`}
                            >
                              {icon}
                              {label}
                              <span
                                className={`absolute left-0 -bottom-0.5 h-[2px] bg-blue-600 rounded-full transition-all duration-300 ease-in-out
                ${isActive(to) ? "w-full opacity-100" : "w-0 opacity-0 group-hover:w-full group-hover:opacity-100"}`}
                              ></span>
                            </Link>
                          ))}
                        </div>
                      );
                    })()}
                  </div>
                </div> 
             */}

                {/* {permissionId?.some((mod) => mod.module_id === 29) && (
                  <div>
                    <button
                      onMouseEnter={() => setHoveredItem("sales")}
                      onMouseLeave={() => setHoveredItem("")}
                      onClick={() => toggleMenu("sales")}
                      className={`flex items-center justify-between w-full p-2 transition-all duration-400 ease-in-out ${openMenu === "sales" || hoveredItem === "sales"
                        ? "sideBar__navLinkAct"
                        : "sideBar__navLink"
                        }`}
                    >
                      <div className="flex gap-2 items-center">
                        <HiOutlineUserGroup className="text-xl" />
                        <span>Sales</span>
                      </div>
                      {openMenu === "sales" ? (
                        <ChevronDown size={18} />
                      ) : (
                        <ChevronRight size={18} />
                      )}
                    </button>

                    <div
                      className={`transition-all duration-300 ease-in-out overflow-hidden ${openMenu === "sales"
                        ? "max-h-[500px] opacity-100 pointer-events-auto"
                        : "max-h-0 opacity-0 pointer-events-none"
                        }`}
                    >
                      <div className="ml-7 mt-2 space-y-3 text-[13px]">
                        {permissionId?.some((mod) => mod.module_id === 30) && (
                          <Link
                            to="/executive"
                            className={`group relative inline-flex w-full items-center gap-2 py-1 text-[13px] ${location.pathname === "/executive"
                              ? "text-blue-600 font-semibold"
                              : "text-gray-700 hover:text-blue-600"
                              }`}
                          >
                            <Building2 size={18} /> Executive
                            <span
                              className={`absolute bottom-0 left-0 mt-[3px] h-[2px] bg-blue-600 rounded-full transition-all duration-300 ease-in-out ${location.pathname === "/executive"
                                ? "w-full opacity-100"
                                : "w-0 opacity-0 group-hover:w-full group-hover:opacity-100"
                                }`}
                            />
                          </Link>
                        )}

                        {permissionId?.some((mod) => mod.module_id === 31) && (
                          <Link
                            to="/team-lead"
                            className={`group relative inline-flex w-full items-center gap-2 py-1 text-[13px] ${location.pathname === "/team-lead"
                              ? "text-blue-600 font-semibold"
                              : "text-gray-700 hover:text-blue-600"
                              }`}
                          >
                            <KeyRound size={18} /> Team Lead
                            <span
                              className={`absolute bottom-0 left-0 mt-[3px] h-[2px] bg-blue-600 rounded-full transition-all duration-300 ease-in-out ${location.pathname === "/team-lead"
                                ? "w-full opacity-100"
                                : "w-0 opacity-0 group-hover:w-full group-hover:opacity-100"
                                }`}
                            />
                          </Link>
                        )}

                        {permissionId?.some((mod) => mod.module_id === 32) && (
                          <Link
                            to="/manager"
                            className={`group relative inline-flex w-full items-center gap-2 py-1 text-[13px] ${location.pathname === "/manager"
                              ? "text-blue-600 font-semibold"
                              : "text-gray-700 hover:text-blue-600"
                              }`}
                          >
                            <Users size={18} /> Manager
                            <span
                              className={`absolute bottom-0 left-0 mt-[3px] h-[2px] bg-blue-600 rounded-full transition-all duration-300 ease-in-out ${location.pathname === "/manager"
                                ? "w-full opacity-100"
                                : "w-0 opacity-0 group-hover:w-full group-hover:opacity-100"
                                }`}
                            />
                          </Link>
                        )}

                        {permissionId?.some((mod) => mod.module_id === 35) && (
                          <Link
                            to="/task-creation"
                            className={`group relative inline-flex w-full items-center gap-2 py-1 text-[13px] ${location.pathname === "/task-creation"
                              ? "text-blue-600 font-semibold"
                              : "text-gray-700 hover:text-blue-600"
                              }`}
                          >
                            <Users size={18} /> Task Creation
                            <span
                              className={`absolute bottom-0 left-0 mt-[3px] h-[2px] bg-blue-600 rounded-full transition-all duration-300 ease-in-out ${location.pathname === "/task-creation"
                                ? "w-full opacity-100"
                                : "w-0 opacity-0 group-hover:w-full group-hover:opacity-100"
                                }`}
                            />
                          </Link>
                        )}

                        <Link
                          to="/call-logs"
                          className={`group relative inline-flex w-full items-center gap-2 py-1 text-[13px] ${location.pathname === "/call-logs"
                            ? "text-blue-600 font-semibold"
                            : "text-gray-700 hover:text-blue-600"
                            }`}
                        >
                          <Users size={18} /> Call Log
                          <span
                            className={`absolute bottom-0 left-0 mt-[3px] h-[2px] bg-blue-600 rounded-full transition-all duration-300 ease-in-out ${location.pathname === "/call-logs"
                              ? "w-full opacity-100"
                              : "w-0 opacity-0 group-hover:w-full group-hover:opacity-100"
                              }`}
                          />
                        </Link>

                      </div>
                    </div>
                  </div>
                )} */}

                {/* {permissionId?.some((mod) => mod.module_id === 43) && (
                  <div>
                    <button
                      onMouseEnter={() => setHoveredItem("support")}
                      onMouseLeave={() => setHoveredItem("")}
                      onClick={() => toggleMenu("support")}
                      className={`flex items-center justify-between w-full p-2 transition-all duration-400 ease-in-out ${openMenu === "support" || hoveredItem === "support"
                        ? "sideBar__navLinkAct"
                        : "sideBar__navLink"
                        }`}
                    >
                      <div className="flex gap-2 items-center">
                        <HiOutlineUserGroup className="text-xl" />
                        <span>Support</span>
                      </div>
                      {openMenu === "support" ? (
                        <ChevronDown size={18} />
                      ) : (
                        <ChevronRight size={18} />
                      )}
                    </button>

                    <div
                      className={`transition-all duration-300 ease-in-out overflow-hidden ${openMenu === "support"
                        ? "max-h-[500px] opacity-100 pointer-events-auto"
                        : "max-h-0 opacity-0 pointer-events-none"
                        }`}
                    >
                      <div className="ml-7 mt-2 space-y-3 text-[13px]">
                        {permissionId?.some((mod) => mod.module_id === 30) && (
                          <Link
                            to="/executive"
                            className={`group relative inline-flex w-full items-center gap-2 py-1 text-[13px] ${location.pathname === "/executive"
                              ? "text-blue-600 font-semibold"
                              : "text-gray-700 hover:text-blue-600"
                              }`}
                          >
                            <Building2 size={18} /> Executive
                            <span
                              className={`absolute bottom-0 left-0 mt-[3px] h-[2px] bg-blue-600 rounded-full transition-all duration-300 ease-in-out ${location.pathname === "/executive"
                                ? "w-full opacity-100"
                                : "w-0 opacity-0 group-hover:w-full group-hover:opacity-100"
                                }`}
                            />
                          </Link>
                        )}

                        {permissionId?.some((mod) => mod.module_id === 31) && (
                          <Link
                            to="/team-lead"
                            className={`group relative inline-flex w-full items-center gap-2 py-1 text-[13px] ${location.pathname === "/team-lead"
                              ? "text-blue-600 font-semibold"
                              : "text-gray-700 hover:text-blue-600"
                              }`}
                          >
                            <KeyRound size={18} /> Team Lead
                            <span
                              className={`absolute bottom-0 left-0 mt-[3px] h-[2px] bg-blue-600 rounded-full transition-all duration-300 ease-in-out ${location.pathname === "/team-lead"
                                ? "w-full opacity-100"
                                : "w-0 opacity-0 group-hover:w-full group-hover:opacity-100"
                                }`}
                            />
                          </Link>
                        )}

                        {permissionId?.some((mod) => mod.module_id === 32) && (
                          <Link
                            to="/manager"
                            className={`group relative inline-flex w-full items-center gap-2 py-1 text-[13px] ${location.pathname === "/manager"
                              ? "text-blue-600 font-semibold"
                              : "text-gray-700 hover:text-blue-600"
                              }`}
                          >
                            <Users size={18} /> Manager
                            <span
                              className={`absolute bottom-0 left-0 mt-[3px] h-[2px] bg-blue-600 rounded-full transition-all duration-300 ease-in-out ${location.pathname === "/manager"
                                ? "w-full opacity-100"
                                : "w-0 opacity-0 group-hover:w-full group-hover:opacity-100"
                                }`}
                            />
                          </Link>
                        )}



                        {permissionId?.some((mod) => mod.module_id === 35) && (
                          <Link
                            to="/task-creation"
                            className={`group relative inline-flex w-full items-center gap-2 py-1 text-[13px] ${location.pathname === "/task-creation"
                              ? "text-blue-600 font-semibold"
                              : "text-gray-700 hover:text-blue-600"
                              }`}
                          >
                            <Users size={18} /> Task Creation
                            <span
                              className={`absolute bottom-0 left-0 mt-[3px] h-[2px] bg-blue-600 rounded-full transition-all duration-300 ease-in-out ${location.pathname === "/task-creation"
                                ? "w-full opacity-100"
                                : "w-0 opacity-0 group-hover:w-full group-hover:opacity-100"
                                }`}
                            />
                          </Link>
                        )}

                        <Link
                          to="/ticket"
                          className={`group relative inline-flex w-full items-center gap-2 py-1 text-[13px] ${location.pathname === "/ticket"
                            ? "text-blue-600 font-semibold"
                            : "text-gray-700 hover:text-blue-600"
                            }`}
                        >
                          <Users size={18} /> Ticket
                          <span
                            className={`absolute bottom-0 left-0 mt-[3px] h-[2px] bg-blue-600 rounded-full transition-all duration-300 ease-in-out ${location.pathname === "/ticket"
                              ? "w-full opacity-100"
                              : "w-0 opacity-0 group-hover:w-full group-hover:opacity-100"
                              }`}
                          />
                        </Link>
                      </div>
                    </div>
                  </div>)} */}

                {permissionId?.some((mod) => mod.module_id === 8) && (
                  <div>
                    <button
                      onMouseEnter={() => setHoveredItem("account")}
                      onMouseLeave={() => setHoveredItem("")}
                      onClick={() => toggleMenu("account")}
                      className={`flex items-center justify-between w-full p-2 transition-all duration-400 ease-in-out ${openMenu === "account" || hoveredItem === "account"
                        ? "sideBar__navLinkAct"
                        : "sideBar__navLink"
                        }`}
                    >
                      <div className="flex gap-2 items-center">
                        <HiOutlineDocumentCurrencyRupee className="text-xl" />
                        <span>Account</span>
                      </div>
                      {openMenu === "account" ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                    </button>

                    <div className={`transition-all duration-300 ease-in-out overflow-hidden ${openMenu === "account" ? "max-h-[500px] opacity-100 pointer-events-auto" : "max-h-0 opacity-0 pointer-events-none"
                      }`}>
                      <div className="ml-7 mt-2 space-y-3 text-[13px]">
                        {permissionId?.some((mod) => mod.module_id === 38) && (
                          <Link to="/account/invoice"
                            className={`group relative inline-flex w-full items-center gap-2 py-1 ${location.pathname === "/account/invoice"
                              ? "text-blue-600 font-semibold"
                              : "text-gray-700 hover:text-blue-600"
                              }`}
                          >
                            <FileText size={18} /> Invoice
                            <span className={`absolute bottom-0 left-0 mt-[3px] h-[2px] bg-[#0A84FF] rounded-full transition-all duration-300 ease-in-out ${location.pathname === "/account/invoice"
                              ? "w-full opacity-100"
                              : "w-0 opacity-0 group-hover:w-full group-hover:opacity-100"
                              }`} />
                          </Link>
                        )}
                        {permissionId?.some((mod) => mod.module_id === 11) && (
                          <Link to="/account/leger"
                            className={`group relative inline-flex w-full items-center gap-2 py-1 ${location.pathname === "/account/leger"
                              ? "text-blue-600 font-semibold"
                              : "text-gray-700 hover:text-blue-600"
                              }`}
                          >
                            <Book size={18} /> Ledger
                            <span className={`absolute bottom-0 left-0 mt-[3px] h-[2px] bg-[#0A84FF] rounded-full transition-all duration-300 ease-in-out ${location.pathname === "/account/leger"
                              ? "w-full opacity-100"
                              : "w-0 opacity-0 group-hover:w-full group-hover:opacity-100"
                              }`} />
                          </Link>
                        )}

                        {permissionId?.some((mod) => mod.module_id === 40) && (
                          <Link to="/account/gst"
                            className={`group relative inline-flex w-full items-center gap-2 py-1 ${location.pathname === "/account/gst"
                              ? "text-blue-600 font-semibold"
                              : "text-gray-700 hover:text-blue-600"
                              }`}
                          >
                            <BadgeDollarSign size={18} /> GST
                            <span className={`absolute bottom-0 left-0 mt-[3px] h-[2px] bg-[#0A84FF] rounded-full transition-all duration-300 ease-in-out ${location.pathname === "/account/gst"
                              ? "w-full opacity-100"
                              : "w-0 opacity-0 group-hover:w-full group-hover:opacity-100"
                              }`} />
                          </Link>
                        )}
                        {permissionId?.some((mod) => mod.module_id === 41) && (
                          <Link to="/account/tds"
                            className={`group relative inline-flex w-full items-center gap-2 py-1 ${location.pathname === "/account/tds"
                              ? "text-blue-600 font-semibold"
                              : "text-gray-700 hover:text-blue-600"
                              }`}
                          >
                            <FileMinus size={18} /> TDS
                            <span className={`absolute bottom-0 left-0 mt-[3px] h-[2px] bg-[#0A84FF] rounded-full transition-all duration-300 ease-in-out ${location.pathname === "/account/tds"
                              ? "w-full opacity-100"
                              : "w-0 opacity-0 group-hover:w-full group-hover:opacity-100"
                              }`} />
                          </Link>
                        )}
                        {permissionId?.some((mod) => mod.module_id === 42) && (
                          <Link to="/account/vendor"
                            className={`group relative inline-flex w-full items-center gap-2 py-1 ${location.pathname === "/account/vendor"
                              ? "text-blue-600 font-semibold"
                              : "text-gray-700 hover:text-blue-600"
                              }`}
                          >
                            <Store size={18} /> Vendor
                            <span className={`absolute bottom-0 left-0 mt-[3px] h-[2px] bg-[#0A84FF] rounded-full transition-all duration-300 ease-in-out ${location.pathname === "/account/vendor"
                              ? "w-full opacity-100"
                              : "w-0 opacity-0 group-hover:w-full group-hover:opacity-100"
                              }`} />
                          </Link>
                        )}
                      {permissionId?.some((mod) => mod.module_id === 9) && (
                        <Link to="/account/utr-update"
                            className={`group relative inline-flex w-full items-center gap-2 py-1 ${location.pathname === "/account/utr-update"
                              ? "text-blue-600 font-semibold"
                              : "text-gray-700 hover:text-blue-600"
                              }`}
                          >
                            <Store size={18} /> UTR List
                            <span className={`absolute bottom-0 left-0 mt-[3px] h-[2px] bg-[#0A84FF] rounded-full transition-all duration-300 ease-in-out ${location.pathname === "/account/utr-update"
                              ? "w-full opacity-100"
                              : "w-0 opacity-0 group-hover:w-full group-hover:opacity-100"
                              }`} />
                          </Link>
                      )}
                      {permissionId?.some((mod) => mod.module_id === 10) && (
                          <Link to="/merchant-list"
                            className={`group relative inline-flex w-full items-center gap-2 py-1 ${location.pathname === "/merchant-list"
                              ? "text-blue-600 font-semibold"
                              : "text-gray-700 hover:text-blue-600"
                              }`}
                          >
                            <Store size={18} /> Merchant List
                            <span className={`absolute bottom-0 left-0 mt-[3px] h-[2px] bg-[#0A84FF] rounded-full transition-all duration-300 ease-in-out ${location.pathname === "/merchant-list"
                              ? "w-full opacity-100"
                              : "w-0 opacity-0 group-hover:w-full group-hover:opacity-100"
                              }`} />
                          </Link>
                      )}
                      </div>
                    </div>
                  </div>
                 )} 


                {/* {permissionId?.some((mod) => mod.module_id === 48) && (
                  <div className=''>
                    <button
                      onMouseEnter={() => setHoveredItem("marketing")}
                      onMouseLeave={() => setHoveredItem("")}
                      onClick={() => toggleMenu("marketing")}
                      className={`flex items-center justify-between w-full p-2 transition-all duration-400 ease-in-out ${openMenu === "marketing" || hoveredItem === "marketing" ? "sideBar__navLinkAct" : "sideBar__navLink"}`}
                    >
                      <div className='flex items-center gap-2'>
                        <TrendingUp size={18} />
                        <span>  Marketing</span>
                      </div>
                      {openMenu === "marketing" ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                    </button>
                    {openMenu === "marketing" && (
                      <div className="ml-7 mt-2 space-y-3 text-[13px]">
                        {permissionId?.some((mod) => mod.module_id === 49) && (
                          <Link to="/lead-list" className="group relative inline-flex w-full items-center gap-2 py-1 text-[13px]">
                            <Users size={18} /> Lead List
                            <span className={`absolute bottom-0 left-0 mt-[3px] h-[3px] bg-[#0A84FF] rounded-full transition-all duration-300
                           ${location.pathname === "/lead-list" ? "w-full opacity-100" : "w-0 opacity-0 group-hover:w-full group-hover:opacity-100"}`}
                            />
                          </Link>)}
                        {permissionId?.some((mod) => mod.module_id === 50) && (
                          <Link to="/call-logs" className="group relative inline-flex w-full items-center gap-2 py-1 text-[13px]">
                            <PhoneCall size={18} /> Call Logs
                            <span className={`absolute bottom-0 left-0 mt-[3px] h-[3px] bg-[#0A84FF] rounded-full transition-all duration-300
                           ${location.pathname === "/call-logs" ? "w-full opacity-100" : "w-0 opacity-0 group-hover:w-full group-hover:opacity-100"}`}
                            />
                          </Link>)}
                        {permissionId?.some((mod) => mod.module_id === 51) && (
                          <Link to="/converted-leads" className="group relative inline-flex w-full items-center gap-2 py-1 text-[13px]">
                            <UserCheck size={18} /> Converted Leads
                            <span className={`absolute bottom-0 left-0 mt-[3px] h-[3px] bg-[#0A84FF] rounded-full transition-all duration-300
                           ${location.pathname === "/converted-leads" ? "w-full opacity-100" : "w-0 opacity-0 group-hover:w-full group-hover:opacity-100"}`}
                            />
                          </Link>)}
                        {permissionId?.some((mod) => mod.module_id === 52) && (
                          <Link to="/marketing/budget" className="group relative inline-flex w-full items-center gap-2 py-1 text-[13px]">
                            <Wallet size={18} /> Budget
                            <span className={`absolute bottom-0 left-0 mt-[3px] h-[3px] bg-[#0A84FF] rounded-full transition-all duration-300
                           ${location.pathname === "/marketing/budget" ? "w-full opacity-100" : "w-0 opacity-0 group-hover:w-full group-hover:opacity-100"}`}
                            />
                          </Link>)}
                      
                        {permissionId?.some((mod) => mod.module_id === 54) && (
                          <Link to="/task-creation" className="group relative inline-flex w-full items-center gap-2 py-1 text-[13px]">
                            <ClipboardPlus size={18} /> Task Creation
                            <span className={`absolute bottom-0 left-0 mt-[3px] h-[3px] bg-[#0A84FF] rounded-full transition-all duration-300
                           ${location.pathname === "/task-creation" ? "w-full opacity-100" : "w-0 opacity-0 group-hover:w-full group-hover:opacity-100"}`}
                            />
                          </Link>)}
                      </div>
                    )}
                  </div>)} */}

                {/* <div>
                  <button
                    onMouseEnter={() => setHoveredItem("subscription")}
                    onMouseLeave={() => setHoveredItem("")}
                    onClick={() => toggleMenu("subscription")}
                    className={`flex items-center justify-between w-full p-2 transition-all duration-400 ease-in-out ${openMenu === "subscription" || hoveredItem === "subscription"
                      ? "sideBar__navLinkAct"
                      : "sideBar__navLink"
                      }`}
                  >
                    <div className="flex gap-2 items-center">
                      <HiOutlineUserGroup className="text-xl" />
                      <span>Subscription</span>
                    </div>
                    {openMenu === "subscription" ? (
                      <ChevronDown size={18} />
                    ) : (
                      <ChevronRight size={18} />
                    )}
                  </button>

                  <div
                    className={`transition-all duration-300 ease-in-out overflow-hidden ${openMenu === "subscription"
                      ? "max-h-[500px] opacity-100 pointer-events-auto"
                      : "max-h-0 opacity-0 pointer-events-none"
                      }`}
                  >
                    <div className="ml-7 mt-2 space-y-3 text-[13px]"> */}

                      {/* <Link
                        to="/subscription/subscription-plans"
                        className={`group relative inline-flex w-full items-center gap-2 py-1 text-[13px] ${location.pathname === "/subscription/subscription-plans"
                          ? "text-blue-600 font-semibold"
                          : "text-gray-700 hover:text-blue-600"
                          }`}
                      >
                        <Building2 size={18} /> Subscription Plans
                        <span
                          className={`absolute bottom-0 left-0 mt-[3px] h-[2px] bg-blue-600 rounded-full transition-all duration-300 ease-in-out ${location.pathname === "/axis-connected/merchant"
                            ? "w-full opacity-100"
                            : "w-0 opacity-0 group-hover:w-full group-hover:opacity-100"
                            }`}
                        />
                      </Link> */}

                      {/* {permissionId?.some((mod) => mod.module_id === 57) && (
                         
                       <Link
                        to="/subscription/transactions"
                        className={`group relative inline-flex w-full items-center gap-2 py-1 text-[13px] ${location.pathname === "/subscription/transactions"
                          ? "text-blue-600 font-semibold"
                          : "text-gray-700 hover:text-blue-600"
                          }`}
                      >
                        <Users size={18} /> Transactions
                        <span
                          className={`absolute bottom-0 left-0 mt-[3px] h-[2px] bg-blue-600 rounded-full transition-all duration-300 ease-in-out ${location.pathname === "/subscription/transactions"
                            ? "w-full opacity-100"
                            : "w-0 opacity-0 group-hover:w-full group-hover:opacity-100"
                            }`}
                        />
                      </Link>
                    )} */}


                      {/* {permissionId?.some((mod) => mod.module_id === 58) && (
                          

                          <Link
                        to="/subscription/add-subscriptions"
                        className={`group relative inline-flex w-full items-center gap-2 py-1 text-[13px] ${location.pathname === "/subscription/add-subscriptions"
                          ? "text-blue-600 font-semibold"
                          : "text-gray-700 hover:text-blue-600"
                          }`}
                      >
                        <Users size={18} /> Add Subscriptions
                        <span
                          className={`absolute bottom-0 left-0 mt-[3px] h-[2px] bg-blue-600 rounded-full transition-all duration-300 ease-in-out ${location.pathname === "/subscription/add-subscriptions"
                            ? "w-full opacity-100"
                            : "w-0 opacity-0 group-hover:w-full group-hover:opacity-100"
                            }`}
                        />
                      </Link>

                      )} */}

                      {/* {permissionId?.some((mod) => mod.module_id === 58) && (
                     
                           <Link
                        to="/subscription/add-subscriptions-plans"
                        className={`group relative inline-flex w-full items-center gap-2 py-1 text-[13px] ${location.pathname === "/subscription/add-subscriptions-plans"
                          ? "text-blue-600 font-semibold"
                          : "text-gray-700 hover:text-blue-600"
                          }`}
                      >
                        <Users size={18} />  Add subscription Plans
                        <span
                          className={`absolute bottom-0 left-0 mt-[3px] h-[2px] bg-blue-600 rounded-full transition-all duration-300 ease-in-out ${location.pathname === "/subscription/add-subscriptions-plans"
                            ? "w-full opacity-100"
                            : "w-0 opacity-0 group-hover:w-full group-hover:opacity-100"
                            }`}
                        />
                      </Link>
                        
                        )} */}
                      {/* {permissionId?.some((mod) => mod.module_id === 75) && ( */}
                      
{/* 
                    </div>
                  </div>
                </div> */}




                {/* {permissionId?.some((mod) => mod.module_id === 62) && (
                  <Link to="/merchant">
                    <div
                      onMouseEnter={() => setHoveredItem("merchant")}
                      onMouseLeave={() => setHoveredItem("")}
                      className={`${isActive("/merchant") || hoveredItem === "merchant" ? "sideBar__navLinkAct" : "sideBar__navLink"} flex items-center gap-3`}
                    >
                      <MdOutlineDashboard className="text-xl font-bold" />
                      <span>Merchant</span>
                    </div>
                  </Link>)} */}

                {/* {permissionId?.some((mod) => mod.module_id === 22) && (
                  <Link to="/sbi-merchant">
                    <div
                      onMouseEnter={() => setHoveredItem("sbi-merchant")}
                      onMouseLeave={() => setHoveredItem("")}
                      className={`${isActive("/sbi-merchant") || hoveredItem === "sbi-merchant" ? "sideBar__navLinkAct" : "sideBar__navLink"} flex items-center gap-3`}
                    >
                      <MdOutlineDashboard className="text-xl font-bold" />
                      <span>SBI</span>
                    </div>
                  </Link>)} */}
                {/* {permissionId?.some((mod) => mod.module_id === 7) && (
                  <Link to="/ip-security">
                    <div
                      onMouseEnter={() => setHoveredItem("ip-security")}
                      onMouseLeave={() => setHoveredItem("")}
                      className={`${isActive("/ip-security") || hoveredItem === "ip-security" ? "sideBar__navLinkAct" : "sideBar__navLink"} flex items-center gap-3`}
                    >
                      <MdOutlineDashboard className="text-xl font-bold" />
                      <span>IP Security</span>
                    </div>
                  </Link>)} */}




                {permissionId?.some((mod) => mod.module_id === 14) && (
                  <div>
                    <button
                      onMouseEnter={() => setHoveredItem("axis")}
                      onMouseLeave={() => setHoveredItem("")}
                      onClick={() => toggleMenu("axis")}
                      className={`flex items-center justify-between w-full p-2 transition-all duration-400 ease-in-out ${openMenu === "axis" || hoveredItem === "axis"
                        ? "sideBar__navLinkAct"
                        : "sideBar__navLink"
                        }`}
                    >
                      <div className="flex gap-2 items-center">
                        <HiOutlineUserGroup className="text-xl" />
                        <span>Axis Connected</span>
                      </div>
                      {openMenu === "axis" ? (
                        <ChevronDown size={18} />
                      ) : (
                        <ChevronRight size={18} />
                      )}
                    </button>

                    <div
                      className={`transition-all duration-300 ease-in-out overflow-hidden ${openMenu === "axis"
                        ? "max-h-[500px] opacity-100 pointer-events-auto"
                        : "max-h-0 opacity-0 pointer-events-none"
                        }`}
                    >
                      <div className="ml-7 mt-2 space-y-3 text-[13px]">
                        {permissionId?.some((mod) => mod.module_id === 15) && (
                          <Link
                            to="/axis-connected/merchant"
                            className={`group relative inline-flex w-full items-center gap-2 py-1 text-[13px] ${location.pathname === "/axis-connected/merchant"
                              ? "text-blue-600 font-semibold"
                              : "text-gray-700 hover:text-blue-600"
                              }`}
                          >
                            <Building2 size={18} /> Merchant
                            <span
                              className={`absolute bottom-0 left-0 mt-[3px] h-[2px] bg-blue-600 rounded-full transition-all duration-300 ease-in-out ${location.pathname === "/axis-connected/merchant"
                                ? "w-full opacity-100"
                                : "w-0 opacity-0 group-hover:w-full group-hover:opacity-100"
                                }`}
                            />
                          </Link>
                        )}
                        {permissionId?.some((mod) => mod.module_id === 16) && (
                          <Link
                            to="/axis-connected/users"
                            className={`group relative inline-flex w-full items-center gap-2 py-1 text-[13px] ${location.pathname === "/axis-connected/users"
                              ? "text-blue-600 font-semibold"
                              : "text-gray-700 hover:text-blue-600"
                              }`}
                          >
                            <Users size={18} /> Users
                            <span
                              className={`absolute bottom-0 left-0 mt-[3px] h-[2px] bg-blue-600 rounded-full transition-all duration-300 ease-in-out ${location.pathname === "/axis-connected/users"
                                ? "w-full opacity-100"
                                : "w-0 opacity-0 group-hover:w-full group-hover:opacity-100"
                                }`}
                            />
                          </Link>
                        )}
                        {permissionId?.some((mod) => mod.module_id === 17) && (
                          <Link
                            to="/axis-connected/beneficiary"
                            className={`group relative inline-flex w-full items-center gap-2 py-1 text-[13px] ${location.pathname === "/axis-connected/beneficiary"
                              ? "text-blue-600 font-semibold"
                              : "text-gray-700 hover:text-blue-600"
                              }`}
                          >
                            <Users size={18} /> Beneficiary
                            <span
                              className={`absolute bottom-0 left-0 mt-[3px] h-[2px] bg-blue-600 rounded-full transition-all duration-300 ease-in-out ${location.pathname === "/axis-connected/beneficiary"
                                ? "w-full opacity-100"
                                : "w-0 opacity-0 group-hover:w-full group-hover:opacity-100"
                                }`}
                            />
                          </Link>
                        )}
                        {permissionId?.some((mod) => mod.module_id === 18) && (
                          <Link
                            to="/axis-connected/transaction"
                            className={`group relative inline-flex w-full items-center gap-2 py-1 text-[13px] ${location.pathname === "/axis-connected/transaction"
                              ? "text-blue-600 font-semibold"
                              : "text-gray-700 hover:text-blue-600"
                              }`}
                          >
                            <Users size={18} /> Transaction
                            <span
                              className={`absolute bottom-0 left-0 mt-[3px] h-[2px] bg-blue-600 rounded-full transition-all duration-300 ease-in-out ${location.pathname === "/axis-connected/transaction"
                                ? "w-full opacity-100"
                                : "w-0 opacity-0 group-hover:w-full group-hover:opacity-100"
                                }`}
                            />
                          </Link>
                        )}
                        {permissionId?.some((mod) => mod.module_id === 19) && (
                          <Link
                            to="/axis-connected/ip-whitelist"
                            className={`group relative inline-flex w-full items-center gap-2 py-1 text-[13px] ${location.pathname === "/axis-connected/ip-whitelist"
                              ? "text-blue-600 font-semibold"
                              : "text-gray-700 hover:text-blue-600"
                              }`}
                          >
                            <Users size={18} /> IP Whitelist
                            <span
                              className={`absolute bottom-0 left-0 mt-[3px] h-[2px] bg-blue-600 rounded-full transition-all duration-300 ease-in-out ${location.pathname === "/axis-connected/ip-whitelist"
                                ? "w-full opacity-100"
                                : "w-0 opacity-0 group-hover:w-full group-hover:opacity-100"
                                }`}
                            />
                          </Link>
                        )}
                        {permissionId?.some((mod) => mod.module_id === 20) && (

                          <Link
                            to="/axis-connected/merchant-modules"
                            className={`group relative inline-flex w-full items-center gap-2 py-1 text-[13px] ${location.pathname === "/axis-connected/merchant-modules"
                              ? "text-blue-600 font-semibold"
                              : "text-gray-700 hover:text-blue-600"
                              }`}
                          >
                            <Users size={18} /> Merchant Modules
                            <span
                              className={`absolute bottom-0 left-0 mt-[3px] h-[2px] bg-blue-600 rounded-full transition-all duration-300 ease-in-out ${location.pathname === "/axis-connected/merchant-modules"
                                ? "w-full opacity-100"
                                : "w-0 opacity-0 group-hover:w-full group-hover:opacity-100"
                                }`}
                            />
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* <Link to="/axis-connected">
                  <div
                    onMouseEnter={() => setHoveredItem("axis-connected")}
                    onMouseLeave={() => setHoveredItem("")}
                    className={`${isActive("/axis-connected") || hoveredItem === "axis-connected" ? "sideBar__navLinkAct" : "sideBar__navLink"} flex items-center gap-3`}
                  >
                    <MdOutlineDashboard className="text-xl font-bold" />
                    <span>Axis Connected</span>
                  </div>
                </Link> */}

                {/* {permissionId?.some((mod) => mod.module_id === 59) && (
                  <Link to="/audit-log">
                    <div
                      onMouseEnter={() => setHoveredItem("audit")}
                      onMouseLeave={() => setHoveredItem("")}
                      className={`${isActive("/audit-log") || hoveredItem === "audit" ? "sideBar__navLinkAct" : "sideBar__navLink"} flex items-center gap-3`}>
                      <CreditCard size={18} />
                      <span>Audit Log</span>
                    </div>
                  </Link>)}
                {permissionId?.some((mod) => mod.module_id === 60) && (
                  <Link to="/payment-mode">
                    <div
                      onMouseEnter={() => setHoveredItem("payment")}
                      onMouseLeave={() => setHoveredItem("")}
                      className={`${isActive("/payment-mode") || hoveredItem === "payment" ? "sideBar__navLinkAct" : "sideBar__navLink"} flex items-center gap-3 mb-8`}>
                      <CreditCard size={18} />
                      <span>Payment</span>
                    </div>
                  </Link>)} */}

                {/* <div className={`${location.pathname === "/payment-mode" ? "sideBar__navLinkAct" : "sideBar__navLink"} flex items-center gap-3`}>
                  <RiSecurePaymentLine className='text-xl font-bold' />
                  <span>Leads</span>
                </div> */}

              </div>
            </div>
          </div></div>
        {/* <div className="flex-col main__logout__container font-semibold bg-white min-w-full flex list-none mb-auto absolute bottom-0">
        <button onClick={logout} className="flex items-center text-white bg-[#0A84FF] py-2 mb-5 justify-center gap-2 mx-4 mb-1 rounded-lg cursor-pointer">
          <IoMdLogOut className='text-xl font-bold' /> <span className='text-[13px]'>Logout </span>
        </button>
     </div> */}
      </div>
    </div>
  );
};

export default Sidebar;





