// sidebarConfig.js

import {
  MdOutlineDashboard, MdOutlineAccountBalanceWallet,
} from "react-icons/md";
import { LuUsersRound } from "react-icons/lu";
import { HiOutlineDocumentCurrencyRupee, HiOutlineUserGroup } from "react-icons/hi2";
import { PiBuildingApartmentBold } from "react-icons/pi";
import { RiSecurePaymentLine } from "react-icons/ri";
import { BsMailbox2, BsBuildingsFill, BsTwitterX } from "react-icons/bs";
import { Gift, FileText, Book, BadgeDollarSign, FileMinus, Store, Mail, MessageCircle, Settings, MapPin, Users, KeyRound, Building2, Boxes } from 'lucide-react';

export const sidebarItems = [
  {
    label: "Dashboard",
    icon: <MdOutlineDashboard className='text-xl' />,
    path: "/",
  },
  {
    label: "User Management",
    icon: <LuUsersRound className='text-xl' />,
    children: [
      { label: "Department", path: "/user/department", icon: <Building2 size={18} /> },
      { label: "Role", path: "/user/role", icon: <KeyRound size={18} /> },
      { label: "Users", path: "/user/user-list", icon: <Users size={18} /> },
      { label: "Module", path: "/user/modules", icon: <Boxes size={18} /> },
    ],
  },
  {
    label: "Company",
    icon: <PiBuildingApartmentBold className='text-xl' />,
    children: [
      { label: "7Stone", path: "/company/seven-stone", icon: <Building2 size={18} /> },
      { label: "HRMS", path: "/company/hrms", icon: <KeyRound size={18} /> },
      { label: "Haodapay", path: "/company/haodapay", icon: <Users size={18} /> },
    ],
  },
  {
    label: "Sales",
    icon: <HiOutlineUserGroup className='text-xl' />,
    children: [
      { label: "Executive", path: "/sales/executive", icon: <Building2 size={18} /> },
      { label: "Team Lead", path: "/sales/team-lead", icon: <KeyRound size={18} /> },
      { label: "Manager", path: "/sales/manager", icon: <Users size={18} /> },
      { label: "Geo Location", path: "/sales/geo-location", icon: <MapPin size={18} /> },
    ],
  },
  {
    label: "Account",
    icon: <HiOutlineDocumentCurrencyRupee className='text-xl' />,
    children: [
      { label: "Bonus", path: "/account/bonus", icon: <Gift size={18} /> },
      { label: "Invoice", path: "/account/invoice", icon: <FileText size={18} /> },
      { label: "Leger", path: "/account/leger", icon: <Book size={18} /> },
      { label: "GST", path: "/account/gst", icon: <BadgeDollarSign size={18} /> },
      { label: "TDS", path: "/account/tds", icon: <FileMinus size={18} /> },
      { label: "Vendor", path: "/account/vendor", icon: <Store size={18} /> },
      { label: "Email", path: "/account/email", icon: <Mail size={18} /> },
      { label: "Chat", path: "/account/chat", icon: <MessageCircle size={18} /> },
      { label: "Withdraw", path: "/account/Withdraw", icon: <MdOutlineAccountBalanceWallet size={18} /> },
      {
        label: "Settings",
        icon: <Settings size={18} />,
        children: [
          { label: "Email", path: "/account/settings/email", icon: <BsMailbox2 /> },
          { label: "Company", path: "/account/settings/company", icon: <BsBuildingsFill /> },
          { label: "Social Media", path: "/account/settings/social-media", icon: <BsTwitterX /> },
        ],
      },
    ],
  },
  {
    label: "Support",
    path: "/payment-mode",
    icon: <RiSecurePaymentLine className='text-xl' />,
  },
  {
    label: "Leads",
    path: "/payment-mode",
    icon: <RiSecurePaymentLine className='text-xl' />,
  },
];
