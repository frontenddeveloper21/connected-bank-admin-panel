import { DatePicker } from "antd";
import dayjs from "dayjs";
import React, { useState, useRef, useEffect } from "react";
import { IoCloseSharp } from "react-icons/io5";
import { MdKeyboardArrowDown } from "react-icons/md";
import "../../style/style.css"

const statusOptions = [
  { value: "1", label: "Completed" },
  { value: "2", label: "Inprogress" },
  { value: "3", label: "Rejected" },
];

const SubscriptionTransaction = () => {
  const [statusOpen, setStatusOpen] = useState(false); // dropdown open/close
  const [selectedStatus, setSelectedStatus] = useState("Select Status");

  const dropdownRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setStatusOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);

    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

//   const handleSelect = (option) => {
//     setSelectedStatus(option.label);
//     setStatusOpen(false);
//   };

  const [popupOpen, setPopupOpen] = useState(false);

    const handleSelect = (option) => {
    setSelectedStatus(option.label);
    setStatusOpen(false);

    if (option.label === "Completed") {
      setPopupOpen(true); // <-- OPEN POPUP
    }
  };

  const [dateValue, setDateValue] = useState(null);
  return (
    <div>
      <div className="tableList__container">
        <table>
          <thead>
            <tr>
              <th>S.No</th>
              <th>MID</th>
              <th>Merchant Name</th>
              <th>Amount</th>
              <th>UTR</th>
              <th>Document</th>
              <th>Status</th>
              <th>Trans History</th>
            </tr>
          </thead>

          <tbody>
            <tr>
              <td>1</td>
              <td>0000</td>
              <td>Krish</td>
              <td>500</td>
              <td>JHGDU6776YT76SD5</td>

              <td>
               <div className="flex justify-center">
                 <button className="view_btn">View</button>
               </div>
              </td>

              {/* STATUS DROPDOWN WORKING */}
              <td>
                <div className="flex items-center justify-center">
                  <div ref={dropdownRef} className="relative">

                    {/* DROPDOWN BUTTON */}
                    <div
                      className="cursor-pointer status__sales flex justify-between items-center px-4 py-1 border rounded"
                      onClick={() => setStatusOpen(!statusOpen)}
                    >
                      <span className="text-sm">{selectedStatus}</span>
                      <MdKeyboardArrowDown
                        className={`transition-transform ${
                          statusOpen ? "rotate-180" : ""
                        }`}
                      />
                    </div>

                    {/* DROPDOWN OPTIONS */}
                    {statusOpen && (
                      <div className="absolute status__salesCon top-10 w-full bg-white shadow-md border border-gray-500 rounded z-[9999]">
                        {statusOptions.map((opt, i) => (
                          <div
                            key={i}
                            className="p-2 text-sm cursor-pointer hover:bg-gray-100"
                            onClick={() => handleSelect(opt)}
                          >
                            {opt.label}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </td>

              <td>
               <div className="flex justify-center">
                 <button className="view_btn">View</button>
               </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className={`popup__container ${popupOpen ? "open" : ""} flex justify-center`}>
        <div className="popup__content w-3/5 lg:w-1/3 px-5 py-7">
          <div className="flex items-center">
            <span className="add__departName block">Completed</span>
            <div className="close__container grid place-content-center ml-auto cursor-pointer" onClick={() => setPopupOpen(false)}>
              <span><IoCloseSharp className="close__icon" /></span>
            </div>
          </div>
          <form className='mt-8'>
            <div>
              <span className='input__label mb-2 block'>UTR</span>
              <input
                className='popup__input px-4'
                placeholder='Enter UTR'
              />
              {/* {formErrors.title && <p className="text-red-500 text-sm mt-1">{formErrors.title}</p>} */}
            </div>
             <div className="mt-2">
              <span className='input__label mb-2 block'>Date</span>
              <DatePicker
                className="w-full h-12 border border-gray-300 custom-datee"
                format="YYYY-MM-DD"
                placeholder="Select date"
                value={dateValue}
                onChange={(date) => setDateValue(date)}
              />
              {/* {formErrors.title && <p className="text-red-500 text-sm mt-1">{formErrors.title}</p>} */}
            </div>
            <div className='mt-2'>
              <span className="input__label mb-2 block">Reason</span>
              <textarea
                placeholder="Enter Reason"
                className="w-full h-40 text-sm outline-none border border-gray-300 rounded-md text-[#000] p-4"
                
              />
            </div>
            <button type="submit" onClick={() => setPopupOpen(false)} className='mt-8 assign__btn w-full h-12'>Submit</button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default SubscriptionTransaction;
