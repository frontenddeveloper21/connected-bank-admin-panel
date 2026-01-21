// import React from "react";
// import { Link } from "react-router-dom";
// import { FaSortAmountUp } from "react-icons/fa";
// import { TbCalendarMonth } from "react-icons/tb";
// import { CgCalendarToday } from "react-icons/cg";
// import { FaArrowUpRightDots } from "react-icons/fa6";

// const CanaraOverview = ({ dashboardList }) => {
//   const cards = [
//     {
//       title: "Last Month Lead",
//       icon: <FaSortAmountUp />,
//       to: "#",
//       total: dashboardList?.total_leads,
//       converted: dashboardList?.converted_leads,
//     },
//     {
//       title: "This Month Lead",
//       icon: <TbCalendarMonth />,
//       to: "#",
//       total: dashboardList?.month_total_leads,
//       converted: dashboardList?.month_converted_leads,
//     },
//     {
//       title: "Today Lead",
//       icon: <CgCalendarToday />,
//       to: "#",
//       total: dashboardList?.today_total_leads,
//       converted: dashboardList?.today_converted_leads,
//     },
//     {
//       title: "Today Followup",
//       icon: <FaArrowUpRightDots />,
//       to: "#",
//       total: dashboardList?.today_followup_leads,
//       converted: dashboardList?.today_followup_converted_leads,
//     },
//   ];

//   return (
//        <div className="mt-10">
//       <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
//         {cards.map((card, i) => {
//           const percent =
//             card.total > 0
//               ? Math.round((card.converted / card.total) * 100)
//               : 0;

//           return (
//             <Link to={card.to} key={i}>
//               <div
//                 className="relative rounded-2xl bg-white p-6
//                 border border-gray-200 shadow-sm
//                 hover:shadow-md hover:-translate-y-1
//                 transition-all duration-300"
//               >
//                 {/* Accent bar */}
//                 <div className="absolute top-0 inset-x-0 h-[3px]
//                   bg-gradient-to-r from-[#0A84FF] to-[#5AC8FA] rounded-t-2xl" />

//                 {/* Header */}
//                 <div className="flex items-center justify-between">
//                   <h4 className="text-sm font-semibold text-gray-700">
//                     {card.title}
//                   </h4>

//                   <div className="w-10 h-10 flex items-center justify-center
//                     rounded-full bg-[#0A84FF]/10 text-[#0A84FF] text-xl">
//                     {card.icon}
//                   </div>
//                 </div>

//                 {/* Stats */}
//                 <div className="mt-6 space-y-3">
//                   <div className="flex justify-between text-sm">
//                     <span className="text-gray-500">Total Leads</span>
//                     <span className="text-gray-900 font-semibold">
//                       {card.total ?? 0}
//                     </span>
//                   </div>

//                   <div className="flex justify-between text-sm">
//                     <span className="text-gray-500">Converted</span>
//                     <span className="text-gray-900 font-semibold">
//                       {card.converted ?? 0}
//                     </span>
//                   </div>
//                 </div>

//                 {/* Progress */}
//                 <div className="mt-5">
//                   <div className="flex justify-between text-xs text-gray-500 mb-1">
//                     <span>Conversion</span>
//                     <span>{percent}%</span>
//                   </div>
//                   <div className="h-2 w-full rounded-full bg-gray-200">
//                     <div
//                       className="h-2 rounded-full bg-gradient-to-r
//                       from-[#0A84FF] to-[#5AC8FA]"
//                       style={{ width: `${percent}%` }}
//                     />
//                   </div>
//                 </div>

//               </div>
//             </Link>
//           );
//         })}
//       </div>
//     </div>
//   );
// };

// export default CanaraOverview;



// import React from "react";
// import { CgCalendarToday } from "react-icons/cg";
// import { FaSortAmountUp } from "react-icons/fa";
// import { FaArrowUpRightDots } from "react-icons/fa6";
// import { TbCalendarMonth } from "react-icons/tb";
// import { Link } from "react-router-dom";

// const CanaraOverview = ({ dashboardList }) => {
//   const cards = [
//     {
//       title: "Last Month Lead",
//       icon: <FaSortAmountUp />,
//       to: "/sales/last-month-lead",
//       total: dashboardList?.total_leads,
//       converted: dashboardList?.converted_leads,
//       color: "#0A84FF",
//     },
//     {
//       title: "This Month Lead",
//       icon: <TbCalendarMonth />,
//       to: "/sales/this-month-lead",
//       total: dashboardList?.month_total_leads,
//       converted: dashboardList?.month_converted_leads,
//       color: "#34C759",
//     },
//     {
//       title: "Today Lead",
//       icon: <CgCalendarToday />,
//       to: "/sales/today-lead",
//       total: dashboardList?.today_total_leads,
//       converted: dashboardList?.today_converted_leads,
//       color: "#FF9F0A",
//     },
//     {
//       title: "Today Followup",
//       icon: <FaArrowUpRightDots />,
//       to: "/sales/total-followup",
//       total: dashboardList?.today_followup_leads,
//       converted: dashboardList?.today_followup_converted_leads,
//       color: "#AF52DE",
//     },
//   ];

//   return (
//     <div className="mt-10">
//       <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
//         {cards.map((card, i) => {
//           const percent =
//             card.total > 0
//               ? Math.round((card.converted / card.total) * 100)
//               : 0;

//           return (
//             <Link to={card.to} key={i}>
//               <div className="group flex items-center gap-4
//                 rounded-xl bg-white border border-gray-200
//                 p-5 hover:border-gray-300 transition">

//                 {/* Accent Strip */}
//                 <div
//                   className="w-1.5 h-16 rounded-full"
//                   style={{ backgroundColor: card.color }}
//                 />

//                 {/* Content */}
//                 <div className="flex-1">
//                   <div className="flex items-center justify-between">
//                     <h4 className="text-sm font-medium text-gray-600">
//                       {card.title}
//                     </h4>
//                     <span
//                       className="text-lg"
//                       style={{ color: card.color }}
//                     >
//                       {card.icon}
//                     </span>
//                   </div>

//                   {/* KPI */}
//                   <div className="mt-2 flex items-end justify-between">
//                     <div>
//                       <p className="text-2xl font-bold text-gray-900">
//                         {card.total ?? 0}
//                       </p>
//                       <p className="text-xs text-gray-500">
//                         Total Leads
//                       </p>
//                     </div>

//                     <div className="text-right">
//                       <p className="text-sm font-semibold text-gray-700">
//                         {percent}%
//                       </p>
//                       <p className="text-xs text-gray-500">
//                         Conversion
//                       </p>
//                     </div>
//                   </div>

//                   {/* Progress */}
//                   <div className="mt-3 h-1.5 w-full bg-gray-200 rounded-full">
//                     <div
//                       className="h-1.5 rounded-full"
//                       style={{
//                         width: `${percent}%`,
//                         backgroundColor: card.color,
//                       }}
//                     />
//                   </div>
//                 </div>

//               </div>
//             </Link>
//           );
//         })}
//       </div>
//     </div>
//   );
// };

// export default CanaraOverview;


import React from "react";
import { CgCalendarToday } from "react-icons/cg";
import { FaSortAmountUp } from "react-icons/fa";
import { FaArrowUpRightDots } from "react-icons/fa6";
import { TbCalendarMonth } from "react-icons/tb";
import { Link } from "react-router-dom";

const CanaraOverview = ({ dashboardList }) => {
  const cards = [
    {
      title: "Last Month Leads",
      icon: <FaSortAmountUp />,
      to: "/sales/last-month-lead",
      total: dashboardList?.total_leads,
      converted: dashboardList?.converted_leads,
      color: "#0A84FF",
    },
    {
      title: "This Month Leads",
      icon: <TbCalendarMonth />,
      to: "/sales/this-month-lead",
      total: dashboardList?.month_total_leads,
      converted: dashboardList?.month_converted_leads,
      color: "#34C759",
    },
    {
      title: "Today Leads",
      icon: <CgCalendarToday />,
      to: "/sales/today-lead",
      total: dashboardList?.today_total_leads,
      converted: dashboardList?.today_converted_leads,
      color: "#FF9F0A",
    },
    {
      title: "Today Follow-ups",
      icon: <FaArrowUpRightDots />,
      to: "/sales/total-followup",
      total: dashboardList?.today_followup_leads,
      converted: dashboardList?.today_followup_converted_leads,
      color: "#AF52DE",
    },
  ];

  return (
    <div className="mt-10">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
        {cards.map((card, i) => {
          const percent =
            card.total > 0
              ? Math.round((card.converted / card.total) * 100)
              : 0;

          return (
            <Link to={card.to} key={i}>
              <div
                className="group rounded-xl bg-white border border-gray-200
                p-5 hover:shadow-sm hover:border-gray-300 transition"
              >
                {/* Header */}
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-medium text-gray-600">
                    {card.title}
                  </h4>
                  <span
                    className="text-lg"
                    style={{ color: card.color }}
                  >
                    {card.icon}
                  </span>
                </div>

                {/* Main Numbers */}
                <div className="mt-4 flex items-end justify-between">
                  <div>
                    <p className="text-3xl font-bold text-gray-900">
                      {card.total ?? 0}
                    </p>
                    <p className="text-xs text-gray-500">
                      Total Leads
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-sm font-semibold text-gray-800">
                      {card.converted ?? 0}
                    </p>
                    <p className="text-xs text-gray-500">
                      Converted
                    </p>
                  </div>
                </div>

                {/* Conversion Info */}
                <div className="mt-3 flex items-center justify-between">
                  <span
                    className="text-xs px-2 py-1 rounded-full font-medium"
                    style={{
                      backgroundColor: `${card.color}15`,
                      color: card.color,
                    }}
                  >
                    {percent}% Conversion
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="mt-3 h-1.5 w-full bg-gray-200 rounded-full">
                  <div
                    className="h-1.5 rounded-full transition-all"
                    style={{
                      width: `${percent}%`,
                      backgroundColor: card.color,
                    }}
                  />
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default CanaraOverview;
