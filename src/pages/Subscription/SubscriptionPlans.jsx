// import React, { useState } from "react";
// import Select from "react-dropdown-select";
// import { IoCloseSharp } from "react-icons/io5";
// import { MdCancel } from "react-icons/md";

// const plans = [
//   {
//     name: "Basic",
//     price: 50,
//     features: [
//       { name: "10 Contacts", included: true },
//       { name: "10 Leads", included: true },
//       { name: "20 Companies", included: true },
//       { name: "50 Compaigns", included: true },
//       { name: "100 Projects", included: true },
//       { name: "Deals", included: false },
//       { name: "Tasks", included: false },
//       { name: "Pipelines", included: false },
//     ],
//   },
//   {
//     name: "Business",
//     price: 200,
//     features: [
//       { name: "20 Contacts", included: true },
//       { name: "20 Leads", included: true },
//       { name: "50 Companies", included: true },
//       { name: "Unlimited Compaigns", included: true },
//       { name: "Unlimited Projects", included: true },
//       { name: "Deals", included: false },
//       { name: "Tasks", included: false },
//       { name: "Pipelines", included: false },
//     ],
//   },
//   {
//     name: "Enterprise",
//     price: 400,
//     features: [
//       { name: "Unlimited Contacts", included: true },
//       { name: "Unlimited Leads", included: true },
//       { name: "Unlimited Companies", included: true },
//       { name: "Unlimited Compaigns", included: true },
//       { name: "Unlimited Projects", included: true },
//       { name: "Deals", included: true },
//       { name: "Tasks", included: true },
//       { name: "Pipelines", included: true },
//     ],
//   },
// ];

// const currencyOptions = [
//   { label: "USD ($)", value: "$" },
//   { label: "EUR (€)", value: "€" },
//   { label: "GBP (£)", value: "£" },
//   { label: "INR (₹)", value: "₹" },
//   { label: "JPY (¥)", value: "¥" },
//   { label: "AUD (A$)", value: "A$" },
//   { label: "CAD (C$)", value: "C$" },
//   { label: "CHF (Fr)", value: "Fr" },
//   { label: "CNY (¥)", value: "¥" },
//   { label: "KRW (₩)", value: "₩" },
//   { label: "SGD (S$)", value: "S$" },
//   { label: "ZAR (R)", value: "R" },
// ];

// const SubscriptionPlans = () => {
//   const [billingCycle, setBillingCycle] = useState("monthly");
//   const [popup, setPopup] = useState(false);
//   const [showPopup, setShowPopup] = useState(false);
//   const [animatePopup, setAnimatePopup] = useState(false);
//   const [currencySymbol, setCurrencySymbol] = useState("$");
//   const [customFields, setCustomFields] = useState(["contacts", "leads"]);
//   const [addingField, setAddingField] = useState(false);
//   const [newFieldName, setNewFieldName] = useState("");
//   const [formData, setFormData] = useState({
//     name: "",
//     type: "",
//     price: "",
//     features: {},
//     unlimited: {},
//   });

//   const handleChange = (field, value, isFeature = true) => {
//     if (isFeature) {
//       setFormData((prev) => ({
//         ...prev,
//         features: {
//           ...prev.features,
//           [field]: value,
//         },
//       }));
//     } else {
//       setFormData((prev) => ({
//         ...prev,
//         unlimited: {
//           ...prev.unlimited,
//           [field]: value,
//         },
//       }));
//     }
//   };

//   const handleSubmit = (e) => {
//     e.preventDefault();
//     console.log("Form Submitted:", formData);
//     setShowPopup(false);
//   };

//   const openPopup = () => {
//     setShowPopup(true);
//     setTimeout(() => setAnimatePopup(true), 10);
//   };

//   const closePopup = () => {
//     setAnimatePopup(false);
//     setTimeout(() => setShowPopup(false), 300);
//   };

//   return (
//     <div className="p-6 bg-gray-50 min-h-screen">
//       <div className="mx-auto">
//         <h1 className="text-2xl font-semibold text-gray-800 mb-4">
//           Subscription Plans
//         </h1>

//         <div className="mb-6 flex justify-between items-center">
//           <input
//             type="text"
//             placeholder="Search Membership"
//             className="w-full max-w-md px-4 py-2 border border-[#0A84FF] rounded shadow-sm"
//           />
//           <button
//             onClick={openPopup}
//             className="bg-[#0A84FF] cursor-pointer font-semibold text-white px-4 py-2 ml-4 rounded"
//           >
//             + Add Subscription
//           </button>
//         </div>

//         <div className="flex justify-center mb-6 gap-4">
//           <span className="text-gray-700 font-medium">Monthly</span>
//           <label className="relative inline-flex items-center cursor-pointer">
//             <input
//               type="checkbox"
//               className="sr-only peer"
//               onChange={() =>
//                 setBillingCycle((prev) =>
//                   prev === "monthly" ? "annually" : "monthly"
//                 )
//               }
//             />
//             <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#0A84FF]" />
//           </label>
//           <span className="text-gray-700 font-medium">Annually</span>
//         </div>

//         <div className="grid md:grid-cols-3 gap-6">
//           {plans.map((plan, idx) => (
//             <div
//               key={idx}
//               className="bg-white border border-[#0A84FF] rounded-lg shadow p-6 flex flex-col justify-between"
//             >
//               <div>
//                 <h2 className="text-xl font-semibold text-center text-gray-800">
//                   {plan.name}
//                 </h2>
//                 <p className="text-3xl font-bold text-center my-4 text-[#0A84FF]">
//                   ${plan.price}
//                   <span className="text-base font-medium text-gray-600">
//                     / month
//                   </span>
//                 </p>
//                 <ul className="space-y-2">
//                   {plan.features.map((feature, index) => (
//                     <li key={index} className="flex items-center gap-2 text-sm">
//                       {feature.included ? (
//                         <span className="text-green-600">✔️</span>
//                       ) : (
//                         <span className="text-red-600">❌</span>
//                       )}
//                       {feature.name}
//                     </li>
//                   ))}
//                 </ul>
//               </div>
//               <button className="mt-6 bg-[#0A84FF] cursor-pointer font-semibold text-white py-2 rounded">
//                 Choose
//               </button>
//             </div>
//           ))}
//         </div>
//       </div>

//       {showPopup && (
//         <div className="fixed text-sm inset-0 backdrop-blur-sm backdrop-brightness-75 z-[2000] flex justify-end">
//           <div
//             className={`w-full max-w-3xl h-full bg-white p-6 overflow-auto shadow-lg transform transition-transform duration-500 ${
//               animatePopup ? "translate-x-0" : "translate-x-full"
//             }`}
//           >
//             <div className="flex justify-between items-center mb-10">
//               <h2 className="text-xl font-semibold">Add Features Details</h2>
//               <button className="text-[#0A84FF] cursor-pointer" onClick={closePopup}><MdCancel size={22} /></button>
//             </div>

//             <form onSubmit={handleSubmit} className="space-y-4">
//               <div className="grid grid-cols-2 gap-4">
//                 <div>
//                   <label className="block mb-1 text-sm font-medium">Plan Name *</label>
//                   <input
//                     type="text"
//                     className="w-full border border-[#0A84FF] outline-none rounded px-3 py-2"
//                     value={formData.name}
//                     maxLength={15}
//                     onChange={(e) =>
//                       setFormData({ ...formData, name: e.target.value })
//                     }
//                     required
//                   />
//                   {formData.name.length === 15 && (
//                     <p className="text-xs text-red-500 mt-1">Max 15 characters allowed</p>
//                   )}
//                 </div>

//                 <div>
//                   <label className="block mb-1 text-sm font-medium">
//                     Plan Price * <span className="text-xs text-[#0A84FF] outline-none">(Set 0 for free)</span>
//                   </label>
//                   <div className="flex gap-2 items-center">
//                     <div className="w-1/3">
//                       <Select
//                         options={currencyOptions}
//                         values={[currencyOptions.find(opt => opt.value === currencySymbol)]}
//                         onChange={(selected) =>
//                           setCurrencySymbol(selected[0]?.value || "$")
//                         }
//                         className="text-sm"
//                         classNamePrefix="react-select"
//                       />
//                     </div>
//                     <input
//                       type="number"
//                       placeholder="Type Value"
//                       className="flex-1 border border-[#0A84FF] outline-none rounded px-3 py-2"
//                       value={formData.price}
//                       onChange={(e) =>
//                         setFormData({ ...formData, price: e.target.value })
//                       }
//                       required
//                     />
//                   </div>
//                 </div>

//                 <div>
//                   <label className="block mb-1 text-sm font-medium">Plan Type *</label>
//                   <select
//                     className="w-full border outline-none border-[#0A84FF] rounded px-3 py-2"
//                     value={formData.type}
//                     onChange={(e) =>
//                       setFormData({ ...formData, type: e.target.value })
//                     }
//                     required
//                   >
//                     <option value="">Choose</option>
//                     <option value="Monthly">Monthly</option>
//                     <option value="Annually">Annually</option>
//                   </select>
//                 </div>
//               </div>

//               <h3 className="text-md text-[18px] font-semibold pt-4 flex items-center justify-between">
//                 Plan Settings
//                 <button
//                   type="button"
//                   onClick={() => setAddingField(!addingField)}
//                   className="text-sm bg-[#0A84FF] text-white px-3 py-1.5 rounded"
//                 >
//                   Add Features
//                 </button>
//               </h3>

//               {addingField && (
//                 <div className="flex gap-2 items-center mb-4">
//                   <input
//                     type="text"
//                     placeholder="Enter new field"
//                     className="flex-1 border outline-none border-[#0A84FF] px-3 py-2 rounded"
//                     value={newFieldName}
//                     maxLength={25}
//                     onChange={(e) => setNewFieldName(e.target.value)}
//                   />
//                   <button
//                     type="button"
//                     onClick={() => {
//                       const clean = newFieldName.trim().toLowerCase().replace(/ /g, "_");
//                       if (clean && clean.length <= 25 && !customFields.includes(clean)) {
//                         setCustomFields([...customFields, clean]);
//                         setFormData((prev) => ({
//                           ...prev,
//                           features: { ...prev.features, [clean]: "" },
//                           unlimited: { ...prev.unlimited, [clean]: false },
//                         }));
//                       }
//                       setNewFieldName("");
//                       setAddingField(false);
//                     }}
//                     className="bg-[#0A84FF] text-white px-3 py-2 rounded"
//                   >
//                     Add
//                   </button>
//                 </div>
//               )}
//               {newFieldName.length === 25 && (
//                 <p className="text-xs text-red-500 mb-2">Max 25 characters allowed</p>
//               )}

//               <div className="grid grid-cols-2 gap-4">
//                 {customFields.map((key) => (
//                   <div key={key}>
//                     <label className="block mb-1 capitalize font-medium">
//                       {key.replace(/_/g, " ")} *
//                     </label>
//                     <div className="flex gap-2 items-center">
//                       <input
//                         type="text"
//                         className="flex-1 border border-[#0A84FF] outline-none rounded px-3 py-2"
//                         disabled={formData.unlimited[key]}
//                         placeholder="0-10"
//                         value={formData.features[key] || ""}
//                         onChange={(e) => handleChange(key, e.target.value, true)}
//                       />
//                       <label className="flex text-xs items-center gap-1">
//                         <input
//                           type="checkbox"
//                           checked={formData.unlimited[key] || false}
//                           onChange={(e) => handleChange(key, e.target.checked, false)}
//                         />
//                         Unlimited
//                       </label>
//                     </div>
//                   </div>
//                 ))}
//               </div>

//               <div className="flex justify-end mt-10 gap-2">
//                 <button
//                   type="button"
//                   onClick={() => setShowPopup(false)}
//                   className="px-4 text-sm font-semibold cursor-pointer border-gray-400 bg-gray-100 py-1.5 border rounded"
//                 >
//                   Cancel
//                 </button>
//                 <button
//                   type="submit"
//                   className="px-4 py-1.4 text-sm font-semibold cursor-pointer bg-[#0A84FF] text-white rounded"
//                 >
//                   Create
//                 </button>
//               </div>
//             </form>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default SubscriptionPlans;





import { Ticks } from "chart.js";
import React, { useState } from "react";
import Select from "react-dropdown-select";
import { CgClose } from "react-icons/cg";
import { FiSearch } from "react-icons/fi";
import { IoClose, IoCloseSharp } from "react-icons/io5";
import { MdCancel } from "react-icons/md";
import { TbCancel } from "react-icons/tb";
import { TiCancel, TiCancelOutline, TiLockClosed, TiTick } from "react-icons/ti";

const currencyOptions = [
  { label: "USD ($)", value: "$" },
  { label: "EUR (€)", value: "€" },
  { label: "GBP (£)", value: "£" },
  { label: "INR (₹)", value: "₹" },
  { label: "JPY (¥)", value: "¥" },
  { label: "AUD (A$)", value: "A$" },
  { label: "CAD (C$)", value: "C$" },
  { label: "CHF (Fr)", value: "Fr" },
  { label: "CNY (¥)", value: "¥" },
  { label: "KRW (₩)", value: "₩" },
  { label: "SGD (S$)", value: "S$" },
  { label: "ZAR (R)", value: "R" },
];

const plans = [
  {
    name: "Basic",
    price: 50,
    features: [
      { name: "10 Contacts", included: true },
      { name: "10 Leads", included: true },
      { name: "20 Companies", included: true },
      { name: "50 Compaigns", included: true },
      { name: "100 Projects", included: true },
      { name: "Deals", included: false },
      { name: "Tasks", included: false },
      { name: "Pipelines", included: false },
    ],
  },
  {
    name: "Business",
    price: 200,
    features: [
      { name: "20 Contacts", included: true },
      { name: "20 Leads", included: true },
      { name: "50 Companies", included: true },
      { name: "Unlimited Compaigns", included: true },
      { name: "Unlimited Projects", included: true },
      { name: "Deals", included: false },
      { name: "Tasks", included: false },
      { name: "Pipelines", included: false },
    ],
  },
  {
    name: "Enterprise",
    price: 400,
    features: [
      { name: "Unlimited Contacts", included: true },
      { name: "Unlimited Leads", included: true },
      { name: "Unlimited Companies", included: true },
      { name: "Unlimited Compaigns", included: true },
      { name: "Unlimited Projects", included: true },
      { name: "Deals", included: true },
      { name: "Tasks", included: true },
      { name: "Pipelines", included: true },
    ],
  },
];

const SubscriptionPlans = () => {
  const [billingCycle, setBillingCycle] = useState("monthly");
  const [showPopup, setShowPopup] = useState(false);
  const [animatePopup, setAnimatePopup] = useState(false);
  const [currencySymbol, setCurrencySymbol] = useState(currencyOptions[0]);
  const [customFields, setCustomFields] = useState(["contacts", "leads"]);
  const [addingField, setAddingField] = useState(false);
  const [newFieldName, setNewFieldName] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    type: "",
    price: "",
    features: {},
    unlimited: {},
  });

  const handleChange = (field, value, isFeature = true) => {
    setFormData((prev) => ({
      ...prev,
      [isFeature ? "features" : "unlimited"]: {
        ...prev[isFeature ? "features" : "unlimited"],
        [field]: value,
      },
    }));
  };


  const handleSubmit = (e) => {
    e.preventDefault();
    const finalData = {
      ...formData,
      currency: currencySymbol?.value,
      billingCycle,
    };
    console.log("Submitted:", finalData);
    setShowPopup(false);
  };

  const openPopup = () => {
    setShowPopup(true);
    setTimeout(() => setAnimatePopup(true), 10);
  };

  const closePopup = () => {
    setAnimatePopup(false);
    setTimeout(() => setShowPopup(false), 300);
  };

  return (
    <div className="p-6 border border-[#E1E7EC] min-h-screen">
      <div className="mx-auto">
        <h1 className="text-2xl font-semibold text-gray-800 mb-4">
          Subscription Plans
        </h1>

        <div className="mb-6 mt-10 flex justify-between items-center">
           <div className="flex justify-center gap-4">
          <span className="text-gray-700 font-medium">Monthly</span>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              className="sr-only peer"
              onChange={() => setBillingCycle(billingCycle === "monthly" ? "annually" : "monthly")}
            />
            <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#0A84FF]" />
          </label>
          <span className="text-gray-700 font-medium">Annually</span>
        </div>

           <div className="search__container flex items-center px-4">
                              <input 
                                value={searchQuery} 
                                onChange={(e) => setSearchQuery(e.target.value)} 
                                type="search" 
                                placeholder="Search here..."
                              />
                              {/* {searchQuery && (
                                     <button
                                        onClick={() => {}}
                                        className="text-white hover:text-gray-300 focus:outline-none"
                                     >
                                          <AiOutlineClose color="black" size={20} />
                                     </button>
                              )} */}
                              <button  style={{ color: "#0A84FF" }}>
                                <FiSearch />
                              </button>
              </div>
          {/* <button
            onClick={openPopup}
            className="bg-[#0A84FF] text-white px-4 py-2 ml-4 rounded"
          >
            + Add Subscription
          </button> */}
        </div>

        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
          {plans.map((plan, idx) => (
            <div key={idx} className="bg-gray-50 border border-[#E1E7EC] rounded-sm shadow p-6 flex flex-col justify-between">
              <div>
                <h2 className="text-xl font-semibold text-center text-gray-800">{plan.name}</h2>
                <p className="text-3xl font-bold text-center my-4 text-[#0A84FF]">
                  {currencySymbol.value}{plan.price}
                  <span className="text-base font-medium text-gray-600">/ month</span>
                </p>
                <ul className="space-y-2">
                  {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm">
                      {feature.included ? <span className="text-green-600 text-lg"><TiTick /></span> : <span className="text-red-600 font-semibold text-md"><IoCloseSharp /></span>}
                      {feature.name}
                    </li>
                  ))}
                </ul>
              </div>
              <button className="mt-6 bg-[#0A84FF] text-white py-2 rounded">Choose</button>
            </div>
          ))}
        </div>
      </div>

      {showPopup && (
        <div className="fixed inset-0 backdrop-blur-sm backdrop-brightness-75 z-[2000] flex justify-end">
          <div className={`w-full max-w-3xl h-full bg-white p-6 overflow-auto shadow-lg transform transition-transform duration-500 ${animatePopup ? "translate-x-0" : "translate-x-full"}`}>
            <div className="flex justify-between items-center mb-10">
              <h2 className="text-xl font-semibold">Add Features Details</h2>
              <button className="text-[#0A84FF]" onClick={closePopup}><MdCancel size={22} /></button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block mb-1 font-medium">Plan Name *</label>
                  <input type="text" className="w-full border border-[#0A84FF] rounded px-3 py-2" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
                </div>

                <div>
                  <label className="block mb-1 font-medium">Plan Price *</label>
                  <div className="flex gap-2 items-center">
                    <div className="w-1/3">
                      <Select options={currencyOptions} values={[currencySymbol]} onChange={(val) => setCurrencySymbol(val[0])} className="text-sm" />
                    </div>
                    <input type="number" className="flex-1 border border-[#0A84FF] rounded px-3 py-2" value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })} required />
                  </div>
                </div>

                <div>
                  <label className="block mb-1 font-medium">Plan Type *</label>
                  <select className="w-full border border-[#0A84FF] rounded px-3 py-2" value={formData.type} onChange={(e) => setFormData({ ...formData, type: e.target.value })} required>
                    <option value="">Choose</option>
                    <option value="Monthly">Monthly</option>
                    <option value="Annually">Annually</option>
                  </select>
                </div>
              </div>

              <h3 className="text-md font-semibold pt-4 flex justify-between items-center">
                Plan Settings
                <button type="button" onClick={() => setAddingField(!addingField)} className="text-sm bg-[#0A84FF] text-white px-3 py-1.5 rounded">Add Features</button>
              </h3>

              {addingField && (
                <div className="flex gap-2 items-center mb-4">
                  <input type="text" placeholder="Enter new field" className="flex-1 border border-[#0A84FF] px-3 py-2 rounded" value={newFieldName} onChange={(e) => setNewFieldName(e.target.value)} />
                  <button type="button" onClick={() => {
                    const clean = newFieldName.trim().toLowerCase().replace(/ /g, "_");
                    if (clean && !customFields.includes(clean)) {
                      setCustomFields([...customFields, clean]);
                      setFormData(prev => ({
                        ...prev,
                        features: { ...prev.features, [clean]: "" },
                        unlimited: { ...prev.unlimited, [clean]: false },
                      }));
                    }
                    setNewFieldName("");
                    setAddingField(false);
                  }} className="bg-[#0A84FF] text-white px-3 py-2 rounded">Add</button>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                {customFields.map((key) => (
                  <div key={key}>
                    <label className="block mb-1 capitalize font-medium">{key.replace(/_/g, " ")} *</label>
                    <div className="flex gap-2 items-center">
                      <input type="text" className="flex-1 border border-[#0A84FF] rounded px-3 py-2" disabled={formData.unlimited[key]} placeholder="0-10" value={formData.features[key] || ""} onChange={(e) => handleChange(key, e.target.value, true)} />
                      <label className="flex items-center gap-1 text-sm">
                        <input type="checkbox" checked={formData.unlimited[key] || false} onChange={(e) => handleChange(key, e.target.checked, false)} /> Unlimited
                      </label>
                      <button type="button" className="text-red-600" onClick={() => {
                        const newFields = customFields.filter((f) => f !== key);
                        setCustomFields(newFields);
                        const newFeatures = { ...formData.features };
                        const newUnlimited = { ...formData.unlimited };
                        delete newFeatures[key];
                        delete newUnlimited[key];
                        setFormData({ ...formData, features: newFeatures, unlimited: newUnlimited });
                      }}><IoCloseSharp /></button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-end mt-10 gap-2">
                <button type="button" onClick={closePopup} className="px-4 text-sm border-gray-400 bg-gray-100 py-1.5 border rounded">Cancel</button>
                <button type="submit" className="px-4 py-1.4 text-sm bg-[#0A84FF] text-white rounded">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SubscriptionPlans;
